import {
  ScenarioGenerationRequest,
  ScenarioGenerationResponse,
} from '../core/apiContracts';
import {
  VALID_PATTERNS,
  VALID_SKILLS,
  VALID_WORLDS,
} from '../core/constants';
import {
  AiServiceError,
  NetworkError,
  sanitizeErrorMessage,
  toUserSafeError,
} from '../core/errors';
import {
  BlueprintChoice,
  BlueprintStage2Branch,
  buildScenarioFromBlueprint,
  ScenarioBlueprint,
} from '../data/scenarios/scenarioBuilder';
import { validateScenarioTree } from '../engines/scenarioValidator';
import { resolveApiUrl } from '../platform/platformAdapter';
import {
  CognitiveSkillId,
  DifficultyLevel,
  Scenario,
  ScenarioEnding,
  ThinkingPatternType,
  WorldId,
} from '../types/bousalah';

export type GenerateAdaptiveScenarioParams = ScenarioGenerationRequest;

function sanitizePattern(val: unknown, fallback: ThinkingPatternType): ThinkingPatternType {
  if (typeof val === 'string' && VALID_PATTERNS.includes(val as ThinkingPatternType)) {
    return val as ThinkingPatternType;
  }
  return fallback;
}

function sanitizeWorld(val: unknown, fallback: WorldId): WorldId {
  if (typeof val === 'string' && VALID_WORLDS.includes(val as WorldId)) {
    return val as WorldId;
  }
  return fallback;
}

function sanitizeSkills(val: unknown, fallback: CognitiveSkillId[]): CognitiveSkillId[] {
  if (Array.isArray(val)) {
    const filtered = val.filter(
      (item): item is CognitiveSkillId =>
        typeof item === 'string' && VALID_SKILLS.includes(item as CognitiveSkillId)
    );
    if (filtered.length >= 2) return filtered.slice(0, 3);
  }
  return fallback;
}

function clampScore(num: unknown, fallback: number): number {
  if (typeof num === 'number' && !Number.isNaN(num)) {
    return Math.max(40, Math.min(96, Math.round(num)));
  }
  return fallback;
}

/**
 * Normalizes raw Gemini JSON output into a strictly valid ScenarioBlueprint
 * so that buildScenarioFromBlueprint and validateScenarioTree succeed 100% of the time.
 */
function normalizeBlueprint(
  raw: Record<string, any>,
  params: GenerateAdaptiveScenarioParams
): ScenarioBlueprint {
  const uniqueId = `gen_${params.mode === 'real_life_dilemma' ? 'real' : 'adapt'}_${Date.now()}`;
  const branchKeys: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
  const endingKeys: ('E1' | 'E2' | 'E3')[] = ['E1', 'E2', 'E3'];

  const rawStage1Options: any[] = Array.isArray(raw?.stage1?.options)
    ? raw.stage1.options
    : [];

  const stage1Options: BlueprintChoice[] = branchKeys.map((bKey, idx) => {
    const opt = rawStage1Options[idx] || {};
    return {
      id: `opt_${uniqueId}_s1_${bKey}`,
      label:
        typeof opt.label === 'string' && opt.label.trim()
          ? opt.label.trim()
          : `مسار بديل (${bKey}): التعامل مع الموقف بزاوية مختلفة`,
      philosophy:
        typeof opt.philosophy === 'string' && opt.philosophy.trim()
          ? opt.philosophy.trim()
          : 'موازنة المصالح والبدائل',
      decisionQualityScore: clampScore(opt.decisionQualityScore, idx === 1 ? 86 : idx === 0 ? 58 : 74),
      outcomeQualityScore: clampScore(opt.outcomeQualityScore, idx === 1 ? 82 : idx === 0 ? 64 : 72),
      skillImpacts: opt.skillImpacts || {
        consequence_foresight: idx === 1 ? 84 : 62,
        critical_thinking: idx === 1 ? 86 : 64,
        alternative_generation: idx === 1 ? 82 : 60,
      },
      strengthPoint:
        opt.strengthPoint || 'يركز على معالجة جانب واضح من المعضلة المطروحة.',
      improvementNote:
        opt.improvementNote || 'قد يغفل عن بعض التبعات غير المباشرة على المدى المتوسط.',
      unexaminedAssumption:
        opt.unexaminedAssumption || 'افتراض أن الأطراف الأخرى ستتفاعل بنفس القدر من المرونة.',
      unanticipatedConsequence:
        opt.unanticipatedConsequence || 'ظهور التزامات إضافية في المرحلة التالية تتطلب إعادة تقييم.',
      patternSignal: sanitizePattern(opt.patternSignal, params.dominantPattern),
      leadsToBranch: bKey,
    };
  });

  const rawBranches: any[] = Array.isArray(raw?.stage2Branches) ? raw.stage2Branches : [];

  const stage2Branches: BlueprintStage2Branch[] = branchKeys.map((bKey, bIdx) => {
    const found =
      rawBranches.find((b) => b?.branchKey === bKey) || rawBranches[bIdx] || {};
    const rawOpts: any[] = Array.isArray(found.options) ? found.options : [];

    const normalizedOpts = [0, 1].map((oIdx) => {
      const o = rawOpts[oIdx] || {};
      const targetEnding: 'E1' | 'E2' | 'E3' =
        oIdx === 0
          ? bKey === 'B'
            ? 'E1'
            : 'E2'
          : bKey === 'A'
          ? 'E3'
          : 'E1';

      return {
        id: `opt_${uniqueId}_s2_${bKey}_${oIdx + 1}`,
        label:
          typeof o.label === 'string' && o.label.trim()
            ? o.label.trim()
            : oIdx === 0
            ? 'مراجعة الفرضية الأولى وتعديل المسار في ضوء المعلومة الجديدة'
            : 'المضي قدمًا في المسار الحالي مع تحمّل تكلفة المخاطرة',
        philosophy:
          typeof o.philosophy === 'string' && o.philosophy.trim()
            ? o.philosophy.trim()
            : oIdx === 0
            ? 'مرونة معرفية وتصحيح مسار'
            : 'ثبات على الموقف الأول',
        decisionQualityScore: clampScore(o.decisionQualityScore, oIdx === 0 ? 85 : 62),
        outcomeQualityScore: clampScore(o.outcomeQualityScore, oIdx === 0 ? 81 : 65),
        skillImpacts: o.skillImpacts || {
          cognitive_flexibility: oIdx === 0 ? 86 : 58,
          consequence_foresight: oIdx === 0 ? 84 : 60,
        },
        strengthPoint:
          o.strengthPoint || 'يستجيب للمعطيات المستجدة بوعي.',
        improvementNote:
          o.improvementNote || 'يتطلب جهدًا إضافيًا لإقناع الأطراف المتأثرة.',
        unexaminedAssumption:
          o.unexaminedAssumption || 'افتراض ثبات بقية المتغيرات المحيطة.',
        unanticipatedConsequence:
          o.unanticipatedConsequence || 'تأثير ممتد على الثقة المتبادلة بين الأطراف.',
        patternSignal: sanitizePattern(o.patternSignal, params.dominantPattern),
        endingKey: endingKeys.includes(o.endingKey) ? o.endingKey : targetEnding,
      };
    });

    return {
      branchKey: bKey,
      stageTitle:
        found.stageTitle || `تطورات المسار (${bKey}): ظهور متغير غير متوقع`,
      narrative:
        found.narrative ||
        'بعد تنفيذ خطوتك الأولى، ظهرت معطيات جديدة تكشف جانبًا لم يكن مرئيًا في البداية وتضعك أمام استحقاق جديد.',
      newInfoTitle: found.newInfoTitle || 'معلومة مستجدة تغير الحسابات',
      newInfoDetail:
        found.newInfoDetail ||
        'تبين أن أحد الأطراف الرئيسية يواجه قيدًا زمنيًا أو ماليًا غير معلن يؤثر مباشرة على نجاح القرار.',
      promptQuestion:
        found.promptQuestion || 'كيف ستتعامل مع هذا المتغير الجديد بعد خطوتك الأولى؟',
      options: normalizedOpts,
    };
  });

  // Ensure all E1, E2, E3 are reachable by forcing at least one option to point to each
  if (!stage2Branches.some((b) => b.options.some((o) => o.endingKey === 'E1'))) {
    stage2Branches[0].options[0].endingKey = 'E1';
  }
  if (!stage2Branches.some((b) => b.options.some((o) => o.endingKey === 'E2'))) {
    stage2Branches[1].options[0].endingKey = 'E2';
  }
  if (!stage2Branches.some((b) => b.options.some((o) => o.endingKey === 'E3'))) {
    stage2Branches[2].options[1].endingKey = 'E3';
  }

  const normalizeEnding = (
    eKey: 'E1' | 'E2' | 'E3',
    defaultTitle: string,
    defDec: number,
    defOut: number,
    outcomeType: ScenarioEnding['outcomeType']
  ): ScenarioEnding => {
    const rawE = raw?.endings?.[eKey] || {};
    const longTermList = Array.isArray(rawE.longTermConsequences)
      ? rawE.longTermConsequences.join(' · ')
      : '';
    const reactions =
      Array.isArray(rawE.stakeholderImpacts) && rawE.stakeholderImpacts.length > 0
        ? rawE.stakeholderImpacts.map((s: any) => ({
            stakeholder: s.stakeholderName || 'طرف رئيسي',
            reaction: s.impact || 'تأثر مباشر بنتيجة المسار المختار',
          }))
        : [
            {
              stakeholder: 'الأطراف المعنية',
              reaction: 'تفاوتت درجة الرضا بحسب الأولويات المتعارضة',
            },
          ];

    return {
      id: `ending_${uniqueId}_${eKey}`,
      title: rawE.title || defaultTitle,
      summary:
        rawE.summary ||
        'وصل الموقف إلى محطته النهائية كاشفًا الفارق بين جودة المنهجية التي اتبعتها وبين الظروف الخارجية المحيطة.',
      outcomeType,
      decisionQuality: clampScore(rawE.decisionQuality, defDec),
      outcomeQuality: clampScore(rawE.outcomeQuality, defOut),
      decisionVsOutcomeExplanation:
        rawE.decisionVsOutcomeLesson ||
        'جودة القرار تقاس بسلامة التحليل واستقصاء المعلومات قبل الحسم، لا بمجرد غياب الخسائر الفورية.',
      longTermImpact:
        longTermList ||
        'تأثير تراكمي على جودة الثقة والقدرة على التفاوض وبناء البدائل في المستقبل.',
      stakeholderReactions: reactions,
    };
  };

  return {
    id: uniqueId,
    worldId: sanitizeWorld(raw.worldId, params.worldId),
    title: raw.title || 'موقف محاكاة ذكي مخصص',
    subtitle:
      raw.subtitle ||
      (params.mode === 'real_life_dilemma'
        ? 'محاكاة تحليلية متفرعة لمعضلتك الواقعية'
        : 'تحدٍّ معرفي مولّد ذاتيًا لكسر الأنماط المتكررة'),
    difficulty: (Math.max(1, Math.min(5, Number(raw.difficulty) || params.difficulty)) as DifficultyLevel),
    estimatedMinutes: Math.max(5, Math.min(15, Number(raw.estimatedMinutes) || 8)),
    decisionType: raw.decisionType || 'قرار متعدد الأبعاد في بيئة عدم يقين',
    targetSkills: sanitizeSkills(raw.targetSkills, params.weakestSkills),
    patternBreakerFor: sanitizePattern(raw.patternBreakerFor, params.dominantPattern),
    initialSituation:
      raw.initialSituation ||
      params.dilemmaDescription ||
      'تواجه موقفًا معقدًا تتقاطع فيه التزامات متعارضة، ويتطلب منك اتخاذ قرار متزن دون امتلاك كامل الصورة.',
    knownFacts:
      Array.isArray(raw.knownFacts) && raw.knownFacts.length > 0
        ? raw.knownFacts
        : ['هناك ضغط لاتخاذ قرار واضح خلال فترة وجيزة', 'المصالح بين الأطراف ليست متطابقة بالكامل'],
    missingInformation:
      Array.isArray(raw.missingInformation) && raw.missingInformation.length > 0
        ? raw.missingInformation
        : ['حقيقة القيود غير المعلنة لدى الطرف الآخر', 'الأثر التراكمي للقرار بعد ستة أشهر'],
    hiddenAssumptions:
      Array.isArray(raw.hiddenAssumptions) && raw.hiddenAssumptions.length > 0
        ? raw.hiddenAssumptions
        : ['افتراض أن الخيارات محصورة في ثنائية (إما القبول الكامل أو الرفض الكامل)'],
    stakeholders:
      Array.isArray(raw.stakeholders) && raw.stakeholders.length > 0
        ? raw.stakeholders.map((s: any) => ({
            name: s.name || 'طرف مؤثر',
            role: s.role || 'صاحب مصلحة',
            declaredPosition: s.interest || 'الحفاظ على الاستقرار وتحقيق الهدف الأساسي',
            hiddenInterest: s.hiddenMotive || 'تجنب تحمّل مسؤولية الفشل المحتمل',
          }))
        : [
            {
              name: 'الطرف الأول',
              role: 'صاحب القرار المباشر',
              declaredPosition: 'تحقيق النتيجة بأقل خسارة ممكنة',
              hiddenInterest: 'الحفاظ على السمعة والمصداقية',
            },
          ],
    conflictingGoals:
      Array.isArray(raw.conflictingGoals) && raw.conflictingGoals.length > 0
        ? raw.conflictingGoals
        : ['السرعة في الحسم مقابل عمق التحقق من العواقب بعيدة المدى'],
    stage1: {
      stageTitle: raw?.stage1?.stageTitle || 'المرحلة الأولى: تشخيص الموقف واختيار المقاربة',
      narrative:
        raw?.stage1?.narrative ||
        'أمامك الآن المعطيات الأولية للموقف، وكل طرف ينتظر منك تحديد الاتجاه الذي ستسلكه.',
      promptQuestion:
        raw?.stage1?.promptQuestion || 'أي مسار ستختار لبدء التعامل مع هذه المعضلة؟',
      additionalInfo: {
        buttonLabel:
          raw?.stage1?.additionalInfo?.buttonLabel ||
          'أحتاج إلى معلومات إضافية قبل اتخاذ القرار',
        revealedText:
          raw?.stage1?.additionalInfo?.revealedText ||
          'عند التريث والسؤال عن التفاصيل غير المعلنة، يتضح أن هناك هامشًا زمنيًا وبديلًا تفاوضيًا لم يطرحه أحد على الطاولة بعد.',
        costNote:
          raw?.stage1?.additionalInfo?.costNote ||
          'استغرق التقصي وقتًا إضافيًا قصيرًا لكنه كشف زاوية غائبة.',
        skillBonus: raw?.stage1?.additionalInfo?.skillBonus || {
          critical_thinking: 6,
          consequence_foresight: 5,
        },
      },
      options: stage1Options,
    },
    stage2Branches,
    endings: {
      E1: normalizeEnding(
        'E1',
        'نهاية المسار المتزن: قرار منهجي ونتائج مستدامة',
        88,
        84,
        'good_decision_good_outcome'
      ),
      E2: normalizeEnding(
        'E2',
        'نهاية المسار الوسطي: تسوية جزئية بتكلفة جانبية',
        73,
        70,
        'balanced_tradeoff'
      ),
      E3: normalizeEnding(
        'E3',
        'نهاية المسار المتسرع: حل ظاهري وتبعات مؤجلة',
        56,
        60,
        'weak_decision_bad_outcome'
      ),
    },
    alternativePathSuggestion: {
      title:
        raw?.alternativePathSuggestion?.title ||
        'المسار التكيّفي: الاستقصاء أولًا ثم بناء بديل ثالث',
      explanation:
        raw?.alternativePathSuggestion?.explanation ||
        'كان من الأفضل طلب المعلومات الإضافية لكشف الافتراض الخفي قبل الالتزام بمسار أحادي.',
    },
    coreLesson:
      raw.coreLesson ||
      'القرارات المركبة لا تُحل بالاندفاع نحو أول خيار متاح، بل بتفكيك الافتراضات الخفية وموازنة عواقب الدرجة الثانية.',
    practicalExercise: {
      question:
        raw?.practicalExercise?.question ||
        'لو واجهت هذا الموقف غدًا في الواقع، ما السؤال الواحد الذي ستطرحه قبل التوقيع أو الحسم؟',
      reflectionPrompts:
        Array.isArray(raw?.practicalExercise?.reflectionPrompts) &&
        raw.practicalExercise.reflectionPrompts.length > 0
          ? raw.practicalExercise.reflectionPrompts
          : [
              'ما الافتراض الذي عاملته كحقيقة مؤكدة دون دليل؟',
              'من الطرف الذي لم يكن حاضرًا في الغرفة لكنه سيتأثر بقرارك؟',
            ],
    },
    relatedAcademyLessonIds: ['acad_second_order', 'acad_first_principles'],
  };
}

export async function generateIntelligentScenario(
  params: GenerateAdaptiveScenarioParams
): Promise<{
  scenario: Scenario;
  validationPassed: boolean;
}> {
  const endpoint = resolveApiUrl('/api/scenarios/generate');
  if (!endpoint) {
    throw new NetworkError(
      'خدمة التوليد الذكي عبر الخادم غير مرتبطة بهذه النسخة المحلية بعد (لم يُضبط VITE_API_BASE_URL). يمكنك متابعة استخدام السيناريوهات المضمنة دون إنترنت.'
    );
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
  } catch (err) {
    throw new NetworkError(
      'تعذر الاتصال بمحرك التوليد الذكي. تحقق من الاتصال وحاول مرة أخرى.',
      err
    );
  }

  if (!response.ok) {
    const errData = (await response.json().catch(() => ({}))) as { error?: string };
    const safeMsg = errData.error
      ? sanitizeErrorMessage(errData.error)
      : 'تعذر الاتصال بمحرك التوليد الذكي. يرجى المحاولة مرة أخرى.';
    throw new AiServiceError(safeMsg, response.status);
  }

  let data: ScenarioGenerationResponse;
  try {
    data = (await response.json()) as ScenarioGenerationResponse;
  } catch (err) {
    throw toUserSafeError(err);
  }

  const normalizedBlueprint = normalizeBlueprint(
    (data.blueprint || {}) as Record<string, any>,
    params
  );
  const compiledScenario = buildScenarioFromBlueprint(normalizedBlueprint);

  compiledScenario.generationSource = params.mode;
  compiledScenario.generationContext = {
    createdAt: new Date().toISOString().split('T')[0],
    targetedPattern: params.dominantPattern,
    targetedSkills: params.weakestSkills,
    userDilemmaBrief: params.dilemmaDescription,
    calibrationReason: params.calibrationReason,
  };

  const validation = validateScenarioTree(compiledScenario);

  return {
    scenario: compiledScenario,
    validationPassed: validation.isValid,
  };
}
