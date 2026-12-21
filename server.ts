import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { API_LIMITS } from './src/core/constants';
import { sanitizeErrorMessage } from './src/core/errors';
import {
  createGenerationQuotaGuard,
  logSafeApiEvent,
  resolveApiGuardConfig,
  validateGenerationRequestBody,
  validateReasoningRequestBody,
  withTimeout,
} from './server/apiGuard';
import {
  GeminiSemanticAnalysisProvider,
  SemanticProviderError,
} from './server/reasoningProvider';
import { COGNITIVE_INDICATOR_REGISTRY } from './src/core/cognitiveIndicators';
import { COGNITIVE_RUBRIC_REGISTRY } from './src/core/cognitiveRubrics';
import type { IndicatorOpportunitySlot, ReasoningAnalysisInput } from './src/core/reasoningAnalysisModel';
import {
  DEFAULT_SEMANTIC_ANALYSIS_POLICY,
  createArabicAnalysisCopy,
  validateReasoningProviderOutput,
} from './src/engines/semanticReasoningEngine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SKILL_IMPACTS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    logical_analysis: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
    critical_thinking: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
    alternative_generation: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
    consequence_foresight: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
    stakeholder_empathy: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
    cognitive_flexibility: { type: Type.INTEGER, description: 'Score impact between 45 and 92' },
  },
};

const CHOICE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    label: { type: Type.STRING, description: 'Arabic decision option text (1-2 clear sentences)' },
    philosophy: { type: Type.STRING, description: 'Short Arabic label for the underlying philosophy (3-5 words)' },
    decisionQualityScore: { type: Type.INTEGER, description: 'Methodology & reasoning quality score from 48 to 94' },
    outcomeQualityScore: { type: Type.INTEGER, description: 'External outcome score from 45 to 92 (can differ from decisionQualityScore)' },
    skillImpacts: SKILL_IMPACTS_SCHEMA,
    strengthPoint: { type: Type.STRING, description: 'Arabic explanation of the cognitive strength in this choice' },
    improvementNote: { type: Type.STRING, description: 'Arabic explanation of the blind spot or trade-off in this choice' },
    unexaminedAssumption: { type: Type.STRING, description: 'Hidden assumption behind choosing this option in Arabic' },
    unanticipatedConsequence: { type: Type.STRING, description: 'Second-order consequence that might surprise the user in Arabic' },
    patternSignal: {
      type: Type.STRING,
      description:
        'One of: rushed_closure, risk_aversion, stakeholder_blindness, sunk_cost_rigidity, analysis_paralysis, short_termism',
    },
    leadsToBranch: { type: Type.STRING, description: 'Must be A, B, or C' },
  },
  required: [
    'id',
    'label',
    'philosophy',
    'decisionQualityScore',
    'outcomeQualityScore',
    'skillImpacts',
    'strengthPoint',
    'improvementNote',
    'unexaminedAssumption',
    'unanticipatedConsequence',
    'patternSignal',
    'leadsToBranch',
  ],
};

const STAGE2_CHOICE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    label: { type: Type.STRING },
    philosophy: { type: Type.STRING },
    decisionQualityScore: { type: Type.INTEGER },
    outcomeQualityScore: { type: Type.INTEGER },
    skillImpacts: SKILL_IMPACTS_SCHEMA,
    strengthPoint: { type: Type.STRING },
    improvementNote: { type: Type.STRING },
    unexaminedAssumption: { type: Type.STRING },
    unanticipatedConsequence: { type: Type.STRING },
    patternSignal: {
      type: Type.STRING,
      description:
        'One of: rushed_closure, risk_aversion, stakeholder_blindness, sunk_cost_rigidity, analysis_paralysis, short_termism',
    },
    endingKey: { type: Type.STRING, description: 'Must be E1, E2, or E3' },
  },
  required: [
    'id',
    'label',
    'philosophy',
    'decisionQualityScore',
    'outcomeQualityScore',
    'skillImpacts',
    'strengthPoint',
    'improvementNote',
    'unexaminedAssumption',
    'unanticipatedConsequence',
    'patternSignal',
    'endingKey',
  ],
};

const ENDING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    title: { type: Type.STRING },
    outcomeQuality: { type: Type.INTEGER, description: 'Score 45 to 95' },
    decisionQuality: { type: Type.INTEGER, description: 'Score 45 to 95' },
    summary: { type: Type.STRING },
    shortTermConsequences: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    longTermConsequences: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    stakeholderImpacts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stakeholderName: { type: Type.STRING },
          impact: { type: Type.STRING },
          sentiment: { type: Type.STRING, description: 'positive, neutral, or negative' },
        },
        required: ['stakeholderName', 'impact', 'sentiment'],
      },
    },
    hiddenLossesOrGains: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    decisionVsOutcomeLesson: {
      type: Type.STRING,
      description: 'Deep Arabic lesson distinguishing the quality of the decision process from the luck/outcome',
    },
  },
  required: [
    'id',
    'title',
    'outcomeQuality',
    'decisionQuality',
    'summary',
    'shortTermConsequences',
    'longTermConsequences',
    'stakeholderImpacts',
    'hiddenLossesOrGains',
    'decisionVsOutcomeLesson',
  ],
};

const SCENARIO_BLUEPRINT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Compelling Arabic title for the scenario' },
    subtitle: { type: Type.STRING, description: 'Arabic subtitle highlighting the core cognitive tension' },
    worldId: {
      type: Type.STRING,
      description: 'One of: professional, family, daily, strategic, philosophy',
    },
    difficulty: { type: Type.INTEGER, description: 'Integer 1 to 5' },
    estimatedMinutes: { type: Type.INTEGER, description: 'Integer 6 to 12' },
    decisionType: { type: Type.STRING, description: 'Arabic description of the decision classification' },
    targetSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        '2 or 3 skills from: logical_analysis, critical_thinking, alternative_generation, consequence_foresight, stakeholder_empathy, cognitive_flexibility',
    },
    patternBreakerFor: {
      type: Type.STRING,
      description:
        'One of: rushed_closure, risk_aversion, stakeholder_blindness, sunk_cost_rigidity, analysis_paralysis, short_termism',
    },
    initialSituation: {
      type: Type.STRING,
      description: 'Detailed, realistic Arabic narrative introducing the context and tension (3-5 sentences)',
    },
    knownFacts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 concrete known facts in Arabic',
    },
    missingInformation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 or 3 critical pieces of missing information in Arabic',
    },
    hiddenAssumptions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 or 3 hidden assumptions people commonly fall into in this situation in Arabic',
    },
    stakeholders: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: { type: Type.STRING },
          interest: { type: Type.STRING },
          hiddenMotive: { type: Type.STRING },
        },
        required: ['name', 'role', 'interest'],
      },
      description: '3 distinct stakeholders with conflicting legitimate interests',
    },
    conflictingGoals: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 or 3 conflicting goals in Arabic',
    },
    stage1: {
      type: Type.OBJECT,
      properties: {
        stageTitle: { type: Type.STRING },
        narrative: { type: Type.STRING },
        promptQuestion: { type: Type.STRING },
        additionalInfo: {
          type: Type.OBJECT,
          properties: {
            buttonLabel: { type: Type.STRING },
            revealedText: {
              type: Type.STRING,
              description: 'Crucial hidden insight revealed when the user asks for more info before deciding',
            },
            costNote: { type: Type.STRING, description: 'Realistic cost of pausing to gather this information' },
            skillBonus: SKILL_IMPACTS_SCHEMA,
          },
          required: ['buttonLabel', 'revealedText', 'costNote', 'skillBonus'],
        },
        options: {
          type: Type.ARRAY,
          items: CHOICE_SCHEMA,
          description: 'Exactly 3 distinct options leading to branches A, B, and C respectively',
        },
      },
      required: ['stageTitle', 'narrative', 'promptQuestion', 'additionalInfo', 'options'],
    },
    stage2Branches: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          branchKey: { type: Type.STRING, description: 'A, B, or C' },
          stageTitle: { type: Type.STRING },
          narrative: { type: Type.STRING },
          newInfoTitle: { type: Type.STRING },
          newInfoDetail: { type: Type.STRING },
          promptQuestion: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: STAGE2_CHOICE_SCHEMA,
            description: '2 distinct options leading to E1, E2, or E3',
          },
        },
        required: [
          'branchKey',
          'stageTitle',
          'narrative',
          'newInfoTitle',
          'newInfoDetail',
          'promptQuestion',
          'options',
        ],
      },
      description: 'Exactly 3 branches for A, B, and C',
    },
    endings: {
      type: Type.OBJECT,
      properties: {
        E1: ENDING_SCHEMA,
        E2: ENDING_SCHEMA,
        E3: ENDING_SCHEMA,
      },
      required: ['E1', 'E2', 'E3'],
    },
    alternativePathSuggestion: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        explanation: { type: Type.STRING },
      },
      required: ['title', 'explanation'],
    },
    coreLesson: { type: Type.STRING },
    practicalExercise: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        reflectionPrompts: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['question', 'reflectionPrompts'],
    },
  },
  required: [
    'title',
    'subtitle',
    'worldId',
    'difficulty',
    'estimatedMinutes',
    'decisionType',
    'targetSkills',
    'patternBreakerFor',
    'initialSituation',
    'knownFacts',
    'missingInformation',
    'hiddenAssumptions',
    'stakeholders',
    'conflictingGoals',
    'stage1',
    'stage2Branches',
    'endings',
    'alternativePathSuggestion',
    'coreLesson',
    'practicalExercise',
  ],
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Multi-model cascade with exponential backoff retry across Gemini Flash models
 * so temporary 503 UNAVAILABLE spikes on one model seamlessly route to the next.
 */
async function generateWithModelCascade(
  ai: GoogleGenAI,
  systemInstruction: string,
  userPrompt: string
): Promise<Record<string, any> | null> {
  const CANDIDATE_MODELS = [
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite',
  ];

  for (const modelName of CANDIDATE_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: SCENARIO_BLUEPRINT_SCHEMA,
          },
        });

        const rawText = (response.text ?? '').trim();
        if (rawText) {
          return JSON.parse(rawText);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('high demand') ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('overloaded');

        console.warn(
          `[BOUSALAH AI] Model ${modelName} (attempt ${attempt}) warning: ${sanitizeErrorMessage(msg).slice(0, 140)}`
        );

        if (isTransient && attempt === 1) {
          await sleep(900);
          continue;
        }
        break; // Move to next model in cascade
      }
    }
  }

  return null;
}

/**
 * High-precision Procedural Cognitive Synthesizer fallback when all upstream
 * LLM models experience simultaneous 503 capacity spikes.
 * Dynamically weaves the user's dilemma, stakeholders, fears, world, and cognitive pattern
 * into a complete multi-stage branching ScenarioBlueprint.
 */
function synthesizeProceduralBlueprint(params: {
  mode?: string;
  worldId?: string;
  difficulty?: number;
  weakestSkills?: string[];
  dominantPattern?: string;
  dominantPatternTitle?: string;
  dilemmaDescription?: string;
  stakeholdersInvolved?: string;
  coreFearOrConstraint?: string;
}): Record<string, any> {
  const isRealLife = params.mode === 'real_life_dilemma';
  const worldId = params.worldId || 'professional';
  const difficulty = params.difficulty || 3;
  const pattern = params.dominantPattern || 'rushed_closure';
  const patternTitle = params.dominantPatternTitle || 'التسرع في الحسم قبل اكتمال الصورة';
  const targetSkills =
    Array.isArray(params.weakestSkills) && params.weakestSkills.length >= 2
      ? params.weakestSkills
      : ['consequence_foresight', 'alternative_generation'];

  const stakeholderNames = (params.stakeholdersInvolved || '')
    .split(/[،,-]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const st1 = stakeholderNames[0] || 'الطرف المباشر في القرار';
  const st2 = stakeholderNames[1] || 'الشركاء أو الفريق المتأثر';
  const st3 = stakeholderNames[2] || 'الدائرة الأوسع (الأسرة أو العملاء)';

  const fearText =
    params.coreFearOrConstraint?.trim() ||
    'استنزاف الموارد أو خسارة الثقة والاستقرار على المدى المتوسط';

  const WORLD_ADAPTIVE_TEMPLATES: Record<
    string,
    { title: string; subtitle: string; situation: string; decisionType: string }
  > = {
    professional: {
      title: 'مفترق القيادة: بين ضغط الإنجاز العاجل وسلامة البنية',
      subtitle: `موقف تكيّفي مصمم لاختبار (${patternTitle}) تحت ضغط المساءلة المهنية`,
      situation:
        'تتولى قيادة مبادرة محورية في مؤسستك، وقبل موعد التقييم الربع سنوي بأيام، ظهر تعارض حاد بين طلب الإدارة العليا تسليم نتائج فورية وبين تحذير الفريق التنفيذي من ثغرة هيكلية قد تتفاقم بعد الإطلاق إذا تم تجاهلها الآن.',
      decisionType: 'موازنة بين الأداء الفوري والاستدامة التشغيلية',
    },
    family: {
      title: 'تقاطع الالتزامات: استحقاقات المستقبل والروابط العائلية',
      subtitle: `محاكاة تكيّفية لاختبار مرونتك المعرفية وكسر نمط (${patternTitle})`,
      situation:
        'تواجه قرارًا عائليًا مفصليًا يتعلق بتغيير نمط المعيشة وتوزيع الالتزامات المالية والزمنية بين أفراد الأسرة، حيث يرى كل فرد أن أولويته الحالية لا تحتمل التأجيل، بينما تخشى أن يؤدي القرار الأحادي إلى شرخ صامت في الثقة.',
      decisionType: 'قرار أسري متعدد الأطراف طويل الأمد',
    },
    daily: {
      title: 'استنزاف الأولويات: حين تتزاحم الفرص والالتزامات اليومية',
      subtitle: `تحدٍّ تكيّفي لفحص الافتراضات الخفية في إدارة الوقت والقرار اليومي`,
      situation:
        'تراكمت أمامك ثلاثة التزامات متزامنة: فرصة تطوير مهني مشروطة بوقت ضيق، والتزام اجتماعي قطعت فيه وعدًا سابقًا، وحاجتك الماسة لإعادة ترتيب أولوياتك الصحية والذهنية قبل الوقوع في الاحتراق.',
      decisionType: 'إدارة الموارد المحدودة وترتيب الأولويات',
    },
    strategic: {
      title: 'معضلة التوسع أو التحوّط: قراءة المتغيرات قبل الرهان الكبير',
      subtitle: `موقف استراتيجي مولّد لكسر نمط (${patternTitle}) واستشراف عواقب الدرجة الثانية`,
      situation:
        'أمام مشروعك فرصة للاستحواذ على حصة سوقية جديدة عبر التزام مالي وتشغيلي كبير، لكن المؤشرات الأولية تكشف تذبذبًا في التزام الشريك الرئيسي وتغيرًا في سلوك المستفيدين قد يحول التوسع السريع إلى عبء سيولة.',
      decisionType: 'قرار استراتيجي في ظل عدم اليقين وتضارب المصالح',
    },
    philosophy: {
      title: 'العدل الإجرائي أم المصلحة العاجلة: امتحان المبادئ تحت الضغط',
      subtitle: `معضلة فكرية وأخلاقية تختبر اتساق المعايير في مواجهة الاستثناءات`,
      situation:
        'تملك صلاحية اتخاذ قرار استثنائي ينقذ مجموعة كبيرة من خسارة محققة، لكن تمرير هذا الاستثناء يتطلب تجاوز قاعدة عدالة صريحة والقبول بضرر غير معلن يقع على طرف أقل صوتًا لا يعلم ما يدور في الكواليس.',
      decisionType: 'موازنة قيمية بين المنفعة العامة والعدالة الإجرائية',
    },
  };

  const baseTemplate =
    WORLD_ADAPTIVE_TEMPLATES[worldId] || WORLD_ADAPTIVE_TEMPLATES.professional;

  const title = isRealLife
    ? `محاكاة قرارك الواقعي: ${
        (params.dilemmaDescription || '').slice(0, 48).trim() || 'مفترق البدائل المتعارضة'
      }...`
    : baseTemplate.title;

  const subtitle = isRealLife
    ? `تفكيك تحليلي لمعضلتك الحقيقية مع فحص أثر نمط (${patternTitle})`
    : baseTemplate.subtitle;

  const initialSituation = isRealLife
    ? `تضعك هذه المحاكاة داخل معضلتك الواقعية بصورة موضوعية: "${params.dilemmaDescription}". وفي قلب هذا الموقف تتقاطع مصالح (${st1}، و${st2}، و${st3})، بينما يبرز هاجسك الأكبر المتمثل في: (${fearText}). الهدف هنا ليس إعطاءك نصيحة جاهزة، بل تمكينك من اختبار مسارات القرار الثلاثة ورؤية عواقب الدرجة الثانية لكل منها قبل التنفيذ الفعلي.`
    : baseTemplate.situation;

  return {
    title,
    subtitle,
    worldId,
    difficulty,
    estimatedMinutes: 8,
    decisionType: isRealLife
      ? 'محاكاة معضلة واقعية متعددة الأطراف والعواقب'
      : baseTemplate.decisionType,
    targetSkills,
    patternBreakerFor: pattern,
    initialSituation,
    knownFacts: [
      isRealLife
        ? `الهاجس المحوري الذي يضغط على القرار هو: ${fearText}`
        : 'هناك قيد زمني وموارد محدودة لا تسمح بإرضاء جميع التوقعات دفعة واحدة.',
      `الأطراف المتأثرة مباشرة بالقرار تشمل: ${st1} و${st2} و${st3}.`,
      'كل بديل متاح يحمل تكلفة ظاهرة وتكلفة أخرى غير مرئية على المدى المتوسط.',
    ],
    missingInformation: [
      `مدى استعداد (${st2}) للقبول بحل مرحلي مشروط بدل الحسم الصفري.`,
      'التكلفة الحقيقية للتأجيل المؤقت مقارنة بتكلفة التسرع في التنفيذ الكامل.',
      'ما الذي سيحدث بعد 6 أشهر إذا تغيرت المعطيات التي بنيت عليها تفاؤلك أو تخوفك؟',
    ],
    hiddenAssumptions: [
      'افتراض أن الخيارات المتاحة محصورة في ثنائية حادة: إما التضحية الكاملة أو الصدام المباشر.',
      `افتراض أن ردود فعل (${st1}) و(${st2}) ثابتة ولا يمكن إعادة تفاوضها عبر تغيير شروط القرار.`,
    ],
    stakeholders: [
      {
        name: st1,
        role: 'طرف مباشر في المعادلة',
        interest: 'الوصول إلى حسم واضح يحمي الاستقرار الأساسي ويقلل الخسائر المباشرة.',
        hiddenMotive: `تجنب تحمّل تبعات (${fearText}) بمفرده.`,
      },
      {
        name: st2,
        role: 'طرف شريك / متأثر رئيسي',
        interest: 'الحفاظ على مكتسباته الحالية وعدم تحميله عبء التغيير المفاجئ.',
        hiddenMotive: 'البحث عن ضمانات تحميه في حال فشل المسار الجديد.',
      },
      {
        name: st3,
        role: 'الدائرة المتأثرة على المدى المتوسط',
        interest: 'استدامة الثقة والوضوح وعدم تضرر جودة العلاقة أو المخرجات.',
        hiddenMotive: 'خشية التهميش أثناء اتخاذ القرار خلف الأبواب المغلقة.',
      },
    ],
    conflictingGoals: [
      'الحسم السريع لإنهاء التوتر مقابل التمهل لبناء بديل أكثر أمانًا واستدامة.',
      `حماية مصلحة (${st1}) العاجلة مقابل الحفاظ على التوازن والثقة مع (${st2} و${st3}).`,
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: تفكيك المعضلة واختيار المقاربة الأولى',
      narrative: isRealLife
        ? `أنت الآن أمام لحظة الاختيار الأولى في معضلتك الواقعية. الضغوط تدفعك نحو اتخاذ موقف فوري تجاه (${st1} و${st2})، لكنك تدرك أن الهاجس المتعلق بـ (${fearText}) قد يقودك إما إلى التسرع أو إلى التردد المفرط.`
        : 'تتجمع أمامك الآن خيوط الموقف، والجميع ينتظر منك إشارة البدء. كيف ستتعامل مع هذا التقاطع الحرج؟',
      promptQuestion: 'أي فلسفة قرار ستعتمدها كخطوة أولى في التعامل مع هذا الموقف؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية قبل اتخاذ القرار',
        revealedText: `عند التوقف لاستقصاء الصورة الكاملة قبل الحسم، يتبين أن (${st2}) يملك مرونة غير معلنة للقبول بمرحلة انتقالية تجريبية محددة السقف الزمني، مما يقلص خطر (${fearText}) بنسبة كبيرة دون حاجة لكسر العلاقة أو المجازفة الكاملة دفعة واحدة.`,
        costNote: 'تطلّب الاستقصاء جلسة مصارحة مركزة وتأجيل الحسم النهائي لبضعة أيام.',
        skillBonus: {
          critical_thinking: 7,
          consequence_foresight: 6,
          alternative_generation: 5,
        },
      },
      options: [
        {
          id: 'opt_a',
          label:
            'الحسم الفوري المباشر: اتخاذ قرار قاطع الآن لإنهاء حالة التردد وتحمّل الصدمة الأولى دفعة واحدة',
          philosophy: 'الحسم السريع وقطع التردد',
          decisionQualityScore: 60,
          outcomeQualityScore: 62,
          skillImpacts: {
            logical_analysis: 62,
            critical_thinking: 56,
            alternative_generation: 52,
            consequence_foresight: 55,
            stakeholder_empathy: 54,
            cognitive_flexibility: 58,
          },
          strengthPoint: 'يمنح وضوحًا فوريًا ويوقف استنزاف التفكير المستمر.',
          improvementNote: `يغفل عن إمكانية تجزئة المخاطرة، ويفعل نمط (${patternTitle}) دون استقصاء كافٍ.`,
          unexaminedAssumption: 'افتراض أن القرار القاطع سينهي المشكلة ولن يولّد مقاومة مضادة.',
          unanticipatedConsequence: `رد فعل دفاعي من (${st2}) يرفع احتمالية تحقق هاجس (${fearText}).`,
          patternSignal: pattern,
          leadsToBranch: 'A',
        },
        {
          id: 'opt_b',
          label:
            'هندسة البديل المرحلي (التجربة المشروطة): فتح مصارحة منهجية مع الأطراف ووضع اتفاق مرحلي بمؤشرات واضحة قبل الالتزام النهائي',
          philosophy: 'التفكير بالبديل الثالث وإدارة المخاطر',
          decisionQualityScore: 89,
          outcomeQualityScore: 85,
          skillImpacts: {
            logical_analysis: 88,
            critical_thinking: 89,
            alternative_generation: 91,
            consequence_foresight: 87,
            stakeholder_empathy: 86,
            cognitive_flexibility: 88,
          },
          strengthPoint:
            'يكسر الثنائية الصفرية، ويختبر الفرضيات على أرض الواقع بتكلفة محدودة وقابلة للتعديل.',
          improvementNote: 'يتطلب انضباطًا عاليًا في متابعة شروط المرحلة الانتقالية وعدم تمييعها.',
          unexaminedAssumption: 'افتراض التزام جميع الأطراف بمعايير التقييم المتفق عليها.',
          unanticipatedConsequence: 'الحاجة إلى جهد تفاوضي إضافي لضبط حدود المسؤولية في الفترة التجريبية.',
          patternSignal: 'short_termism',
          leadsToBranch: 'B',
        },
        {
          id: 'opt_c',
          label:
            'التحوّط المحافظ وتأجيل الصدام: الإبقاء على الوضع الراهن مؤقتًا مع تقديم تنازلات جزئية لتهدئة الأطراف',
          philosophy: 'تجنب المخاطرة وتهدئة التوتر',
          decisionQualityScore: 66,
          outcomeQualityScore: 60,
          skillImpacts: {
            logical_analysis: 65,
            critical_thinking: 64,
            alternative_generation: 60,
            consequence_foresight: 62,
            stakeholder_empathy: 72,
            cognitive_flexibility: 63,
          },
          strengthPoint: 'يحافظ على الهدوء الظاهري ويمنع الانفجار الفوري للعلاقة.',
          improvementNote:
            'يعالج الأعراض السطحية بينما يترك الجذر الحقيقي للمشكلة يتضخم بصمت.',
          unexaminedAssumption: 'افتراض أن الوقت وحده كفيل بحل التعارض دون تدخل هيكلي.',
          unanticipatedConsequence: `تآكل تدريجي في موقفك التفاوضي وتفاقم هاجس (${fearText}) لاحقًا.`,
          patternSignal: 'risk_aversion',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'تطورات المسار (أ): ارتدادات الحسم السريع',
        narrative: `بعد إعلانك القرار القاطع مباشرة، تفاجأت بأن (${st2}) كشف عن التزامات متشابكة لم تكن في حسبانك، وبدأت بوادر (${fearText}) تلوح في الأفق بشكل أسرع مما توقعت.`,
        newInfoTitle: 'انكشاف تكلفة غير مرئية للحسم المتسرع',
        newInfoDetail: `تبين أن غياب المرحلة الانتقالية وضع (${st3}) في مأزق عملي، وأن هناك فرصة أخيرة لإعادة هيكلة آلية التنفيذ دون التراجع عن جوهر قرارك.`,
        promptQuestion: 'كيف ستتعامل مع هذه الارتدادات بعد أن اتخذت خطوتك الحاسمة؟',
        options: [
          {
            id: 'opt_a1',
            label:
              'المرونة التصحيحية: تثبيت الهدف الأساسي للقرار مع فتح نافذة تنفيذ تدريجية تعالج الضرر الجانبي',
            philosophy: 'تصحيح المسار بمرونة معرفية',
            decisionQualityScore: 84,
            outcomeQualityScore: 79,
            skillImpacts: {
              cognitive_flexibility: 88,
              stakeholder_empathy: 84,
              consequence_foresight: 82,
            },
            strengthPoint: 'يوازن بين الحفاظ على هيبة القرار وبين إنقاذ المصالح المشتركة.',
            improvementNote: 'كان يمكن توفير جزء من هذه التكلفة لو تم الاستقصاء قبل الإعلان الأول.',
            unexaminedAssumption: 'افتراض تقبل الأطراف للتعديل بعد الصدمة الأولى.',
            unanticipatedConsequence: 'استعادة تدريجية للثقة بعد فترة وجيزة من التوتر.',
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E2',
          },
          {
            id: 'opt_a2',
            label:
              'الإصرار الكامل على التنفيذ الفوري ورفض أي تعديل خشية الظهور بمظهر المتردد',
            philosophy: 'الجمود على القرار الأول',
            decisionQualityScore: 52,
            outcomeQualityScore: 54,
            skillImpacts: {
              cognitive_flexibility: 48,
              stakeholder_empathy: 50,
              consequence_foresight: 52,
            },
            strengthPoint: 'يحسم الجدل الإجرائي بسرعة.',
            improvementNote: 'يخلط بين الثبات الاستراتيجي وبين العناد الإجرائي (التكلفة الغارقة).',
            unexaminedAssumption: 'افتراض أن التعديل الإجرائي يضعف الموقف القيادي.',
            unanticipatedConsequence: `تحقق جزء كبير من هاجس (${fearText}) وخسارة تعاون (${st2}).`,
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'تطورات المسار (ب): اختبار الاتفاق المرحلي تحت الضغط',
        narrative: `أثمر طرحك للبديل المرحلي عن تفاعل إيجابي أولي من (${st1}) و(${st2})، لكن عند منتصف المدة التجريبية ظهر متغير خارجي يختبر مدى جدية الالتزام بالمعايير المتفق عليها.`,
        newInfoTitle: 'فرصة لتحويل التجربة المرحلية إلى حل مستدام',
        newInfoDetail: `أثبتت التجربة المرحلية أن 70% من مخاوف (${fearText}) كانت مبنية على افتراضات غير دقيقة، بشرط تثبيت آلية حوكمة واضحة الآن.`,
        promptQuestion: 'ما خطوتك الثانية لتتويج هذا المسار المتزن؟',
        options: [
          {
            id: 'opt_b1',
            label:
              'تثبيت الاتفاق النهائي بناءً على البيانات الفعلية التي كشفتها المرحلة التجريبية مع توزيع عادل للمسؤوليات',
            philosophy: 'الحسم المبني على الأدلة والتجربة',
            decisionQualityScore: 92,
            outcomeQualityScore: 89,
            skillImpacts: {
              logical_analysis: 90,
              critical_thinking: 91,
              consequence_foresight: 90,
              alternative_generation: 88,
            },
            strengthPoint: 'يجمع بين جودة المنهجية واستدامة النتيجة ومراعاة الأطراف.',
            improvementNote: 'يتطلب مراجعة دورية لضمان عدم عودة الاختناقات القديمة.',
            unexaminedAssumption: 'افتراض استمرار نفس مستوى الشفافية تلقائيًا.',
            unanticipatedConsequence: 'بناء سابقة إيجابية ترفع جودة القرارات المشتركة مستقبلًا.',
            patternSignal: 'short_termism',
            endingKey: 'E1',
          },
          {
            id: 'opt_b2',
            label:
              'تمديد المرحلة التجريبية إلى أجل غير مسمى خوفًا من الالتزام النهائي',
            philosophy: 'إفراط التحليل وتأجيل الاستحقاق',
            decisionQualityScore: 65,
            outcomeQualityScore: 67,
            skillImpacts: {
              cognitive_flexibility: 66,
              consequence_foresight: 64,
            },
            strengthPoint: 'يمنح وقتًا إضافيًا للمراقبة.',
            improvementNote: 'يحوّل التمهل الذكي إلى شلل تحليلي يرهق الأطراف.',
            unexaminedAssumption: 'افتراض أن الانتظار الإضافي سيوفر يقينًا بنسبة 100%.',
            unanticipatedConsequence: 'فقدان الحماس لدى الأطراف بسبب غياب الحسم النهائي.',
            patternSignal: 'analysis_paralysis',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'تطورات المسار (ج): تكلفة التأجيل الصامت',
        narrative: `أدى خيار التهدئة وتأجيل المواجهة إلى هدوء مؤقت، لكن المشكلة الأساسية عادت للظهور بحجم أكبر مع تزايد تململ (${st1}) و(${st3}).`,
        newInfoTitle: 'تضيق نافذة الخيارات بسبب التأجيل',
        newInfoDetail: `أصبح الجميع يدرك أن الوضع الراهن لم يعد قابلًا للاستمرار، وأن عليك الآن إما المبادرة بهيكلة جريئة أو ترك الظروف تفرض عليك الخيار الأصعب.`,
        promptQuestion: 'كيف ستتصرف بعد أن اتضحت تكلفة التأجيل؟',
        options: [
          {
            id: 'opt_c1',
            label:
              'المبادرة الآن بطرح حل هيكلي متوازن يعوض الوقت الضائع ويضع خارطة طريق صريحة',
            philosophy: 'استعادة زمام المبادرة',
            decisionQualityScore: 81,
            outcomeQualityScore: 76,
            skillImpacts: {
              critical_thinking: 82,
              alternative_generation: 80,
              cognitive_flexibility: 84,
            },
            strengthPoint: 'يوقف نزيف الوقت ويعيد القرار إلى سكة المعالجة الجذرية.',
            improvementNote: 'تكلفته التفاوضية الآن أعلى مما لو طُرح في المرحلة الأولى.',
            unexaminedAssumption: 'افتراض جاهزية الأطراف للحل السريع بعد طول انتظار.',
            unanticipatedConsequence: 'الوصول إلى تسوية معقولة رغم ضياع بعض المكاسب المبكرة.',
            patternSignal: 'risk_aversion',
            endingKey: 'E2',
          },
          {
            id: 'opt_c2',
            label:
              'الاستمرار في المعالجات المسكنة الجزئية وانتظار مبادرة الطرف الآخر',
            philosophy: 'التنازل عن قيادة القرار',
            decisionQualityScore: 50,
            outcomeQualityScore: 52,
            skillImpacts: {
              consequence_foresight: 48,
              alternative_generation: 50,
            },
            strengthPoint: 'يتجنب المواجهة المباشرة لحظيًا.',
            improvementNote: 'يفقدك القدرة على توجيه الموقف ويجعلك متلقيًا لقرارات الآخرين.',
            unexaminedAssumption: 'افتراض أن الطرف الآخر سيراعي مصالحك تلقائيًا.',
            unanticipatedConsequence: `وقوع الضرر الذي كنت تخشاه (${fearText}) بشروط أصعب.`,
            patternSignal: 'risk_aversion',
            endingKey: 'E3',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'ending_e1',
        title: 'نهاية البصيرة المتزنة: كسر الثنائية وبناء مسار مستدام',
        decisionQuality: 90,
        outcomeQuality: 86,
        summary:
          'نجحت في تجاوز فخ التسرع وفخ الشلل التحليلي معًا؛ إذ فككت الافتراض الخفي وحولت المعضلة من صدام صفري إلى مسار مرحلي مبني على التحقق والمصارحة.',
        shortTermConsequences: [
          `انخفاض حدة التوتر مع (${st1} و${st2}) بفضل وضوح قواعد المرحلة الانتقالية.`,
          `تحجيم خطر (${fearText}) ضمن حدود مدروسة وقابلة للسيطرة.`,
        ],
        longTermConsequences: [
          'ترسيخ منهجية اتخاذ قرار قائمة على اختبار الفرضيات قبل الرهان الكامل.',
          'ارتفاع رصيد الثقة والمصداقية لدى جميع الأطراف المتأثرة.',
        ],
        stakeholderImpacts: [
          {
            stakeholderName: st1,
            impact: 'شعور بالأمان المنهجي ووضوح الرؤية والتزامات كل طرف.',
            sentiment: 'positive',
          },
          {
            stakeholderName: st2,
            impact: 'تقدير لعدم فرض أمر واقع مفاجئ وإتاحة فرصة للتكيف المرحلي.',
            sentiment: 'positive',
          },
          {
            stakeholderName: st3,
            impact: 'استقرار المخرجات وعدم تضرر الدائرة المحيطة بالقرار.',
            sentiment: 'positive',
          },
        ],
        hiddenLossesOrGains: [
          'مكسب خفي: اكتشاف بديل ثالث لم يكن مرئيًا في لحظة الانفعال الأولى.',
        ],
        decisionVsOutcomeLesson:
          'جودة هذا القرار لم تنبع من غياب المخاطر، بل من هندسة مسار يختبر الواقع تدريجيًا ويفصل بين الثبات على الهدف والمرونة في الوسيلة.',
      },
      E2: {
        id: 'ending_e2',
        title: 'نهاية التسوية التصحيحية: تدارك الموقف بعد تكلفة جانبية',
        decisionQuality: 75,
        outcomeQuality: 72,
        summary:
          'وصلت إلى حل عملي مقبول بعد أن عدّلت مسارك في المرحلة الثانية، لكن البداية غير المتوازنة كلفتك وقتًا وجهدًا تفاوضيًا إضافيًا.',
        shortTermConsequences: [
          'احتواء الأزمة المباشرة والوصول إلى صيغة عمل مشتركة.',
          'تحمّل جزء من التكلفة الانتقالية نتيجة تأخر الاستقصاء أو الحسم.',
        ],
        longTermConsequences: [
          'استقرار نسبي مع الحاجة إلى متابعة دقيقة لضمان عدم عودة التباين.',
        ],
        stakeholderImpacts: [
          {
            stakeholderName: st1,
            impact: 'قبول بالحل الوسط بعد مراجعة الحسابات.',
            sentiment: 'neutral',
          },
          {
            stakeholderName: st2,
            impact: 'تعاون مشروط بعد تجاوز التوتر الأولي.',
            sentiment: 'neutral',
          },
        ],
        hiddenLossesOrGains: [
          'درس منهجي: المرونة في المرحلة الثانية أنقذت الموقف من خسارة أكبر.',
        ],
        decisionVsOutcomeLesson:
          'الرجوع عن الخطأ الإجرائي فضيلة معرفية؛ فجودة التفكير تظهر في القدرة على تصحيح المسار فور ظهور معلومات جديدة.',
      },
      E3: {
        id: 'ending_e3',
        title: 'نهاية الافتراض غير المفحوص: حين تتحقق التكلفة الخفية',
        decisionQuality: 54,
        outcomeQuality: 55,
        summary:
          'أدى التعامل مع المعضلة بمنطق أحادي (إما الاندفاع القاطع أو الهروب من المواجهة) إلى تفاقم التعقيد وتحقق جانب كبير من المخاوف التي كنت تسعى لتجنبها.',
        shortTermConsequences: [
          `تصاعد التوتر مع (${st2}) وتضرر الثقة المتبادلة.`,
          `بروز آثار (${fearText}) بشكل مباشر في بيئة العمل أو العلاقة.`,
        ],
        longTermConsequences: [
          'الحاجة إلى جهد مضاعف لإعادة بناء الجسور أو تعويض الخسائر التراكمية.',
        ],
        stakeholderImpacts: [
          {
            stakeholderName: st1,
            impact: 'شعور بالاستنزاف نتيجة غياب الحل الهيكلي المتوازن.',
            sentiment: 'negative',
          },
          {
            stakeholderName: st2,
            impact: 'تبني موقف دفاعي منغلق يصعّب التفاهم المستقبلي.',
            sentiment: 'negative',
          },
        ],
        hiddenLossesOrGains: [
          'خسارة خفية: ضياع نافذة البديل الثالث التي كانت متاحة في بداية الموقف.',
        ],
        decisionVsOutcomeLesson:
          'القرار الذي يتجاهل استقصاء المعلومات الخفية ومصالح الأطراف الأخرى يدفع ثمنه لاحقًا في عواقب الدرجة الثانية.',
      },
    },
    alternativePathSuggestion: {
      title: 'مسار الاستقصاء المسبق ثم التجربة المرحلية المشروطة',
      explanation:
        'أفضل مقاربة معرفية في هذا الموقف هي طلب المعلومات الإضافية أولًا لكشف هامش المرونة لدى الطرف الآخر، ثم بناء اتفاق مرحلي (الفرع B) يحميك من الخسارة الكاملة ويختبر النوايا عمليًا.',
    },
    coreLesson:
      'أغلب المعضلات المعقدة في العمل والحياة تبدو مستحيلة لأننا نحصرها في خيارين متطرفين؛ وبمجرد تفكيك الافتراض الخفي وإدخال عنصر (التجربة المرحلية المشروطة)، يظهر المسار الثالث الأكثر اتزانًا.',
    practicalExercise: {
      question:
        'بالعودة إلى موقفك الواقعي: ما هي الخطوة التجريبية الصغيرة التي يمكنك اقتراحها لمدة أسبوعين لاختبار القرار قبل الالتزام النهائي؟',
      reflectionPrompts: [
        'ما الافتراض الذي اعتبرته حقيقة قطعية دون أن تسأل الطرف الآخر عنه صراحة؟',
        'كيف سيتغير قرارك لو فصلت بين خوفك اللحظي وبين مصلحتك بعد عام من الآن؟',
      ],
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  const guardConfig = resolveApiGuardConfig(process.env);
  const quotaGuard = createGenerationQuotaGuard(guardConfig);

  const allowedCorsOrigins = new Set<string>([
    'https://localhost',
    'capacitor://localhost',
    ...(process.env.CORS_ALLOWED_ORIGINS
      ? process.env.CORS_ALLOWED_ORIGINS.split(',')
          .map((item) => item.trim().replace(/\/+$/, ''))
          .filter(Boolean)
      : []),
  ]);

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedCorsOrigins.has(origin.replace(/\/+$/, ''))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: API_LIMITS.MAX_JSON_BODY }));
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!err) return next();
    const errObj = err as { type?: string; status?: number };
    if (errObj.type === 'entity.too.large' || errObj.status === 413) {
      logSafeApiEvent({ action: 'json_parse', status: 413, reason: 'payload_too_large' });
      res.status(413).json({
        error: `حجم الطلب يتجاوز الحد المسموح (${API_LIMITS.MAX_JSON_BODY}).`,
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    if (err instanceof SyntaxError || errObj.type === 'entity.parse.failed') {
      logSafeApiEvent({ action: 'json_parse', status: 400, reason: 'invalid_json' });
      res.status(400).json({
        error: 'تعذر قراءة صيغة الطلب (JSON غير صالح).',
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    next(err);
  });

  app.post('/api/scenarios/generate', async (req, res) => {
    const startedAt = Date.now();
    const validation = validateGenerationRequestBody(req.body);
    if (!validation.ok) {
      logSafeApiEvent({
        action: 'scenario_generate',
        status: 400,
        reason: 'validation_failed',
      });
      res.status(400).json({
        error: validation.error,
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    const quota = quotaGuard.checkAndConsume(clientKey);
    if (!quota.allowed) {
      const retryAfter = quota.retryAfterSeconds ?? 60;
      res.setHeader('Retry-After', String(retryAfter));
      logSafeApiEvent({
        action: 'scenario_generate',
        status: 429,
        reason: quota.reason,
      });
      res.status(429).json({
        error:
          quota.reason === 'daily_cap'
            ? 'تم الوصول إلى الحد اليومي المخصص لتوليد السيناريوهات. يرجى المحاولة لاحقًا.'
            : `تجاوزت معدل الطلبات المسموح. يرجى الانتظار ${retryAfter} ثانية ثم المحاولة مجددًا.`,
        code: 'RATE_LIMITED',
      });
      return;
    }

    const validatedInput = validation.data;
    const {
      mode,
      worldId,
      difficulty,
      weakestSkills,
      dominantPattern,
      dominantPatternTitle,
      behavioralTelemetryBrief,
      dilemmaDescription,
      stakeholdersInvolved,
      coreFearOrConstraint,
    } = validatedInput;

    try {
      const systemInstruction = `أنت كبير مهندسي المحاكاة المعرفية وعلم القرار في منصة "بوصلة | BOUSALAH".
مهمتك هي تصميم سيناريو محاكاة تفاعلي متفرع باللغة العربية الفصحى الواضحة والرصينة وفق هيكل ScenarioBlueprint.
التزم بصرامة بالمبادئ التالية:
1. لا توجد إجابة سحرية خالية من التكلفة: كل خيار في المرحلة الأولى أو الثانية يجب أن يمثل فلسفة قرار واقعية له مزايا وله تضحيات (Trade-offs).
2. افصل بين جودة القرار (decisionQualityScore) وجودة النتيجة (outcomeQualityScore): قد يكون قرار مدروس منهجيًا (مثلاً 88) لكن نتيجته الخارجية متوسطة (مثلاً 72) بسبب ظروف عدم اليقين، أو قرار متسرع (54) يحقق مكسبًا ظاهريًا سريعًا ثم يكشف خسائر خفية.
3. المرحلة الأولى (stage1) يجب أن تحتوي على 3 خيارات تقود إلى المسارات A و B و C بالترتيب.
4. المرحلة الثانية (stage2Branches) يجب أن تحتوي على 3 فروع (branchKey: "A", "B", "C")، وكل فرع يقدم معلومة مفاجئة تغير المعطيات ويطرح خيارين يقودان إلى النهايات E1 أو E2 أو E3.
5. لا تعطِ نصائح وعظية مباشرة، بل اصنع مرآة معرفية تجعل المستخدم يكتشف افتراضاته الخفية وعواقب الدرجة الثانية بنفسه.`;

      let userPrompt = '';

      if (mode === 'real_life_dilemma') {
        userPrompt = `المستخدم يواجه معضلة حقيقية في حياته أو عمله ويطلب تحويلها إلى شجرة محاكاة قرارات تفاعلية لاختبار البدائل قبل اتخاذ قراره الواقعي:
- وصف المعضلة الحقيقية: "${dilemmaDescription}"
- الأطراف المتأثرون بالقرار: "${stakeholdersInvolved || 'استنتج الأطراف المباشرين وغير المباشرين من السياق'}"
- أكبر هاجس أو قيد يقلق المستخدم: "${coreFearOrConstraint || 'الخوف من الندم أو الخسارة غير القابلة للتراجع'}"
- العالم الأقرب: ${worldId}
- مستوى الصعوبة المطلوب: ${difficulty}
- ملاحظة من ملف المستخدم المعرفي: النمط الأكثر تكرارًا لديه سابقًا هو (${dominantPatternTitle || dominantPattern})، وأضعف مهاراته حاليًا هي (${weakestSkills.join('، ')}).
- بيانات الألعاب الإدراكية السلوكية للمستخدم: ${behavioralTelemetryBrief || 'غير متوفرة بعد'}.

قم بتحويل هذه المشكلة الحقيقية إلى سيناريو محاكاة عميق ومتفرع (دون إعطاء فتوى جاهزة)، بحيث يجسد أحد الخيارات نمط المستخدم المعتاد (${dominantPattern}) مع كشف تكلفته الخفية، ويجسد خيار آخر مسارًا بديلًا يكسر الافتراض الخفي، مع تضمين معلومة إضافية حاسمة عند طلب الاستقصاء.`;
      } else {
        userPrompt = `قم بتوليد سيناريو جديد ومبتكر ضمن نظام التعلم والنمو الذاتي التكيّفي (Adaptive Self-Learning):
- العالم المستهدف: ${worldId}
- مستوى الصعوبة: ${difficulty} من 5
- المهارات المعرفية الأضعف لدى المستخدم والتي يجب تدريبها واختبارها بعمق: ${weakestSkills.join(', ')}
- نمط التفكير المتكرر لدى المستخدم والمطلوب كسره (patternBreakerFor): ${dominantPattern} (${dominantPatternTitle || 'التسرع في الحسم'})
- مؤشرات الأداء الأولية من التمارين السريعة (سرعة الاستجابة، ضبط الاندفاع، الذاكرة العاملة للأطراف): ${behavioralTelemetryBrief || 'غير متوفرة بعد — اعتمد على تفضيلات المستخدم أعلاه'}.

صمم موقفًا واقعيًا غير مكرر يضع المستخدم أمام إغراء قوي للوقوع في نمط (${dominantPattern}) في أحد الخيارات، بينما يكافئ التمهل، طلب المعلومة الإضافية، وتوليد بديل ثالث متزن.`;
      }

      let blueprint: Record<string, any> | null = null;
      let usedFallback = false;

      try {
        const ai = getAiClient();
        blueprint = await withTimeout(
          generateWithModelCascade(ai, systemInstruction, userPrompt),
          guardConfig.requestTimeoutMs
        );
      } catch (sdkErr) {
        const safeMsg = sanitizeErrorMessage(
          sdkErr instanceof Error ? sdkErr.message : String(sdkErr)
        );
        usedFallback = true;
        logSafeApiEvent({
          action: 'scenario_generate_fallback',
          status: 200,
          mode,
          worldId,
          reason: safeMsg === 'REQUEST_TIMEOUT' ? 'timeout' : 'upstream_unavailable',
        });
      }

      if (!blueprint) {
        usedFallback = true;
        blueprint = synthesizeProceduralBlueprint({
          mode,
          worldId,
          difficulty,
          weakestSkills,
          dominantPattern,
          dominantPatternTitle,
          dilemmaDescription,
          stakeholdersInvolved,
          coreFearOrConstraint,
        });
      }

      logSafeApiEvent({
        action: 'scenario_generate',
        status: 200,
        durationMs: Date.now() - startedAt,
        mode,
        worldId,
        reason: usedFallback ? 'procedural_fallback' : 'ai_generated',
      });

      res.json({
        blueprint,
      });
    } catch (error: unknown) {
      const safeReason =
        error instanceof Error && error.message === 'REQUEST_TIMEOUT'
          ? 'timeout'
          : 'handler_error';
      logSafeApiEvent({
        action: 'scenario_generate',
        status: 200,
        durationMs: Date.now() - startedAt,
        mode,
        worldId,
        reason: safeReason,
      });
      const fallbackBlueprint = synthesizeProceduralBlueprint(validatedInput);
      res.json({
        blueprint: fallbackBlueprint,
      });
    }
  });

  // Order 08: Semantic Reasoning & Justification Analysis endpoint (shares central quotaGuard)
  const reasoningProvider = new GeminiSemanticAnalysisProvider();
  app.post('/api/reasoning/analyze', async (req, res) => {
    const startedAt = Date.now();
    const validation = validateReasoningRequestBody(req.body);
    if (!validation.ok) {
      logSafeApiEvent({
        action: 'reasoning_analyze',
        status: 400,
        reason: 'validation_failed',
      });
      res.status(400).json({
        error: validation.error,
        code: 'VALIDATION_ERROR',
        retryable: false,
      });
      return;
    }

    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    const quota = quotaGuard.checkAndConsume(clientKey);
    if (!quota.allowed) {
      const retryAfter = quota.retryAfterSeconds ?? 60;
      res.setHeader('Retry-After', String(retryAfter));
      logSafeApiEvent({
        action: 'reasoning_analyze',
        status: 429,
        reason: quota.reason,
      });
      res.status(429).json({
        error:
          quota.reason === 'daily_cap'
            ? 'تم الوصول إلى الحد اليومي المخصص لخدمات التحليل الذكي. حُفظت استجابتك محليًا.'
            : `تجاوزت معدل الطلبات المسموح. يرجى الانتظار ${retryAfter} ثانية ثم المحاولة مجددًا.`,
        code: 'RATE_LIMITED',
        retryable: quota.reason !== 'daily_cap',
      });
      return;
    }

    const payload = validation.data;
    const allowedSlots: IndicatorOpportunitySlot[] = payload.allowedIndicatorIds.map((indId) => {
      const def = COGNITIVE_INDICATOR_REGISTRY[indId];
      const rubric = COGNITIVE_RUBRIC_REGISTRY[indId];
      return {
        indicatorId: indId,
        skillId: def.skillId,
        rubricId: rubric.rubricId,
        rubricVersion: rubric.frameworkVersion,
        opportunityKind:
          payload.sourceKind === 'baseline_open_ended' && (indId === 'AG-01' || indId === 'AG-05')
            ? 'required'
            : indId === 'LA-02'
            ? 'required'
            : 'incidental_justifiable',
        rationale: def.measurementOpportunityConditions,
      };
    });

    const analysisInput: ReasoningAnalysisInput = {
      activityId: `act_${payload.responseId}`,
      sessionId: `ses_${payload.responseId}`,
      responseId: payload.responseId,
      responseVersion: payload.responseVersion,
      context: {
        sourceKind: payload.sourceKind,
        contentVersion: payload.contentVersion,
        situationText: payload.situationText,
        availableInformation: payload.availableInformation,
        constraints: payload.constraints,
        question: payload.question,
        options: payload.options,
        chosenOptionId: payload.chosenOptionId,
        chosenOptionLabel: payload.chosenOptionLabel,
      },
      originalText: payload.originalText,
      normalizedAnalysisCopy: createArabicAnalysisCopy(payload.originalText),
      allowedIndicators: allowedSlots,
      assistanceStatus: payload.assistanceStatus,
      attemptNumber: 1,
      isRepeatAttempt: payload.isRepeatAttempt,
      solutionAlreadyKnown: payload.solutionAlreadyKnown,
      language: payload.language,
    };

    try {
      const providerResp = await reasoningProvider.analyze({
        payload,
        allowedSlots,
        policy: DEFAULT_SEMANTIC_ANALYSIS_POLICY,
        timeoutMs: Math.max(guardConfig.requestTimeoutMs, 40_000),
      });

      const validationOutcome = validateReasoningProviderOutput({
        rawInput: providerResp.rawJson,
        analysisInput,
        provenance: {
          providerId: providerResp.providerId,
          providerKind: providerResp.providerKind,
          modelVersion: providerResp.modelVersion,
          promptVersion: providerResp.promptVersion,
          policyVersion: providerResp.policyVersion,
          outputSchemaVersion: providerResp.outputSchemaVersion,
          frameworkVersion: DEFAULT_SEMANTIC_ANALYSIS_POLICY.frameworkVersion,
          rubricVersion: DEFAULT_SEMANTIC_ANALYSIS_POLICY.rubricVersion,
          analyzedAt: new Date().toISOString(),
          durationMs: providerResp.durationMs,
        },
      });

      if (!validationOutcome.isValid || !validationOutcome.sanitizedResult) {
        logSafeApiEvent({
          action: 'reasoning_analyze',
          status: 502,
          durationMs: Date.now() - startedAt,
          reason: 'output_rejected',
        });
        res.status(502).json({
          error: 'تم رفض مخرجات المحلل لمخالفتها شروط التحقق الصارمة. لم تُعدّل بياناتك.',
          code: 'OUTPUT_VALIDATION_REJECTED',
          retryable: true,
        });
        return;
      }

      // Safe operational log — NEVER includes user text, quotes, or PII
      logSafeApiEvent({
        action: 'reasoning_analyze',
        status: 200,
        durationMs: Date.now() - startedAt,
        reason: validationOutcome.validationStatus,
      });

      res.json({
        ok: true,
        result: validationOutcome.sanitizedResult,
        provenance: validationOutcome.sanitizedResult.provenance,
        validationIssues: validationOutcome.issues,
      });
    } catch (err: unknown) {
      if (err instanceof SemanticProviderError) {
        logSafeApiEvent({
          action: 'reasoning_analyze',
          status: err.statusCode,
          durationMs: Date.now() - startedAt,
          reason: err.code,
        });
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
          retryable: err.retryable,
        });
        return;
      }

      logSafeApiEvent({
        action: 'reasoning_analyze',
        status: 502,
        durationMs: Date.now() - startedAt,
        reason: 'unexpected_error',
      });
      res.status(502).json({
        error: 'تعذر إتمام التحليل الدلالي حاليًا. حُفظت استجابتك ويمكنك إعادة المحاولة لاحقًا.',
        code: 'PROVIDER_ERROR',
        retryable: true,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // When HMR/WS are disabled in middleware mode, Vite 8 still emits a client
    // WebSocket connection to port 24678. Skip connecting so no failing
    // WebSocket errors are logged in proxied preview environments.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const patched = result.code
          .replace('await wsTransport.connect(handlers);', 'return;')
          .replace('await wsTransport.disconnect();', 'return;')
          .replace('wsTransport.send(data);', 'return;');
        res.type('application/javascript').send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BOUSALAH Server running on http://0.0.0.0:${PORT}`);
    console.log(`  ➜  Local:   http://localhost:${PORT}/`);
    console.log(`  ➜  Network: http://0.0.0.0:${PORT}/`);
  });
}

startServer();
