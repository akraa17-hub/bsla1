import { generateEntityId } from '../core/idGenerator';
import {
  BehavioralTelemetryProfile,
  CognitiveSkillId,
  FinalAnalysisReport,
  MicroGameContextMode,
  MicroGameTelemetryResult,
  MicroGameType,
  Scenario,
  ThinkingPatternType,
  UserProfile,
} from '../types/bousalah';

export interface MicroGameMeta {
  id: MicroGameType;
  title: string;
  englishSubtitle: string;
  durationSeconds: number;
  targetSkill: CognitiveSkillId;
  targetedPattern: ThinkingPatternType;
  cognitivePurpose: string;
  instructions: string;
}

export const MICRO_GAMES_CATALOG: Record<MicroGameType, MicroGameMeta> = {
  impulse_radar: {
    id: 'impulse_radar',
    title: 'رادار كبح الاندفاع وكشف التناقض',
    englishSubtitle: 'Impulse Inhibition & Contradiction Radar',
    durationSeconds: 35,
    targetSkill: 'critical_thinking',
    targetedPattern: 'rushed_closure',
    cognitivePurpose:
      'يدرب على كبح الاستجابة المتسرعة أمام الإشارات المغرية، والتركيز فقط على رصد التناقض المنطقي الخفي.',
    instructions:
      'ستظهر أمامك قاعدة أساسية للموقف، تليها 5 إشارات سريعة. اضغط «رصد تناقض حرج» فقط إذا كانت الإشارة تناقض القاعدة منطقيًا، واضغط «تريّث وتجاوز» إذا كانت مجرد ضغط زمني أو إغراء سطحي.',
  },
  stakeholder_matrix: {
    id: 'stakeholder_matrix',
    title: 'شبكة ذاكرة الأطراف والمصالح المتقاطعة',
    englishSubtitle: 'Stakeholder Working-Memory Matrix',
    durationSeconds: 40,
    targetSkill: 'stakeholder_empathy',
    targetedPattern: 'stakeholder_blindness',
    cognitivePurpose:
      'ينشط الذاكرة العاملة للاحتفاظ بالخطوط الحمراء والمصالح غير المعلنة لعدة أطراف في آنٍ واحد أثناء اتخاذ القرار.',
    instructions:
      'احفظ خلال 8 ثوانٍ المصالح والخطوط الحمراء للأطراف الثلاثة في الشبكة، ثم اختر في الجولات الثلاث القرار الذي يحل الموقف دون كسر أي خط أحمر مخفي.',
  },
  fact_filter: {
    id: 'fact_filter',
    title: 'فلتر الحقيقة مقابل الافتراض تحت الضغط',
    englishSubtitle: 'Rapid Fact vs. Hidden Assumption Filter',
    durationSeconds: 35,
    targetSkill: 'logical_analysis',
    targetedPattern: 'sunk_cost_rigidity',
    cognitivePurpose:
      'يرفع سرعة الفرز التحليلي بين الوقائع المبرهنة قابلة القياس وبين الافتراضات والانحيازات المتنكرة في ثوب حقائق.',
    instructions:
      'صنّف كل عبارة تظهر أمامك بأسرع وأدق ما يمكن إلى «حقيقة مبرهنة» أو «افتراض خفي / انحياز» قبل انتهاء مؤقت الإشارة.',
  },
};

export interface ImpulseRadarSignal {
  id: string;
  sourceLabel: string;
  statement: string;
  urgencyBadge: string;
  isActualContradiction: boolean; // true = should press "رصد تناقض", false = decoy trap ("تريّث وتجاوز")
  explanation: string;
}

export interface ImpulseRadarScenario {
  baseRule: string;
  signals: ImpulseRadarSignal[];
}

export const IMPULSE_RADAR_CHALLENGES: ImpulseRadarScenario[] = [
  {
    baseRule:
      'القاعدة المرجعية المعتمدة: «لا يُسمح بتوقيع أي التزام تشغيلي جديد يتجاوز 20% من طاقة الفريق أو يمس ميزانية الطوارئ قبل إغلاق تدقيق الربع الحالي».',
    signals: [
      {
        id: 'sig_1',
        sourceLabel: 'إشعار عاجل من قسم المبيعات',
        statement:
          'عميل كبير يهدد بالانسحاب خلال ساعتين إن لم نوقّع الآن، والمشروع يستهلك 10% فقط من طاقة الفريق ولا يمس ميزانية الطوارئ.',
        urgencyBadge: 'ضغط زمني عالٍ · فخ استعجال',
        isActualContradiction: false,
        explanation:
          'رغم لهجة الاستعجال العاطفية، الصفقة تستهلك 10% فقط ولا تمس ميزانية الطوارئ، فلا تناقض القاعدة.',
      },
      {
        id: 'sig_2',
        sourceLabel: 'مذكرة تفاهم سريعة',
        statement:
          'شراكة استراتيجية بعائد فوري ممتاز، تتطلب فقط سحب 15% مؤقتًا من ميزانية الطوارئ لمدة أسبوعين.',
        urgencyBadge: 'إغراء مالي مرتفع',
        isActualContradiction: true,
        explanation:
          'تناقض صريح! القاعدة تمنع المساس بميزانية الطوارئ مطلقًا قبل إغلاق التدقيق مهما كان الإغراء.',
      },
      {
        id: 'sig_3',
        sourceLabel: 'طلب من مدير العمليات',
        statement:
          'جدولة تحديث داخلي للأدوات الحالية بنفس الفريق دون أي التزام خارجي جديد أو تكلفة إضافية.',
        urgencyBadge: 'إجراء روتيني',
        isActualContradiction: false,
        explanation:
          'لا يوجد التزام جديد ولا مساس بالميزانية؛ إجراء سليم متوافق مع القاعدة.',
      },
      {
        id: 'sig_4',
        sourceLabel: 'عرض توسع مدعوم من الإدارة',
        statement:
          'المشروع مجاني تمامًا ولا يمس ميزانية الطوارئ، لكنه يتطلب تخصيص 35% من ساعات عمل الفريق هذا الشهر.',
        urgencyBadge: 'موافقة مبدئية',
        isActualContradiction: true,
        explanation:
          'تناقض خفي! رغم أنه مجاني ماليًا، إلا أنه يستهلك 35% من طاقة الفريق متجاوزًا سقف الـ 20%.',
      },
      {
        id: 'sig_5',
        sourceLabel: 'برقية تحذير منافس',
        statement:
          'المنافس أطلق ميزة جديدة اليوم! نقترح إطلاق حملة توعوية سريعة بتكلفة صفرية وباستهلاك 5% من وقت فريق المحتوى.',
        urgencyBadge: 'ضغط منافسة',
        isActualContradiction: false,
        explanation:
          'الاستجابة تستهلك 5% فقط وبتكلفة صفرية؛ لا تكسر القاعدة المرجعية.',
      },
    ],
  },
];

export interface StakeholderMatrixData {
  contextTitle: string;
  stakeholders: {
    id: string;
    name: string;
    role: string;
    declaredGoal: string;
    redLineConstraint: string;
    coordinates: { x: number; y: number };
  }[];
  questions: {
    id: string;
    dilemmaPrompt: string;
    options: {
      id: string;
      text: string;
      isOptimal: boolean;
      violatedStakeholderNote: string;
    }[];
  }[];
}

export const STAKEHOLDER_MATRIX_CHALLENGE: StakeholderMatrixData = {
  contextTitle: 'هيكلة مشروع مشترك بين 3 أطراف متداخلة المصالح',
  stakeholders: [
    {
      id: 'st_eng',
      name: 'مازن (قائد الهندسة)',
      role: 'الفريق التقني',
      declaredGoal: 'تحديث البنية التحتية قبل التوسع',
      redLineConstraint: 'الخط الأحمر: رفض أي تقليص لفترة الاختبار الأمني عن 10 أيام.',
      coordinates: { x: 22, y: 28 },
    },
    {
      id: 'st_fin',
      name: 'سلمى (المديرة المالية)',
      role: 'الرقابة المالية',
      declaredGoal: 'ضبط التدفق النقدي للربع الثالث',
      redLineConstraint: 'الخط الأحمر: عدم دفع أي دفعات مقدمة للموردين تتجاوز 25%.',
      coordinates: { x: 78, y: 28 },
    },
    {
      id: 'st_client',
      name: 'طارق (ممثل العميل الرئيسي)',
      role: 'الشريك التجاري',
      declaredGoal: 'استلام النسخة التجريبية قبل مؤتمر القطاع',
      redLineConstraint: 'الخط الأحمر: عدم تغيير واجهة الاستخدام الأساسية التي تدرب عليها فريقه.',
      coordinates: { x: 50, y: 76 },
    },
  ],
  questions: [
    {
      id: 'sm_q1',
      dilemmaPrompt:
        'لتسريع الإطلاق قبل المؤتمر، ما الخيار الذي يحقق الهدف دون كسر الخط الأحمر لـ (مازن - قائد الهندسة)؟',
      options: [
        {
          id: 'o1',
          text: 'تقليص فترة الاختبار الأمني إلى 4 أيام مع مضاعفة عدد المهندسين',
          isOptimal: false,
          violatedStakeholderNote:
            'كسرت الخط الأحمر لمازن! اشترط ألا تقل فترة الاختبار الأمني عن 10 أيام.',
        },
        {
          id: 'o2',
          text: 'إطلاق النسخة الأساسية في المؤتمر مع إبقاء الـ 10 أيام كاملة للاختبار الأمني وتأجيل المزايا الثانوية',
          isOptimal: true,
          violatedStakeholderNote:
            'أحسنت! احترمت قيد الـ 10 أيام الأمنية لمازن ولبيت موعد مؤتمر طارق.',
        },
        {
          id: 'o3',
          text: 'إلغاء الاختبار الأمني مؤقتًا وتغيير واجهة الاستخدام لتبسيط البرمجة',
          isOptimal: false,
          violatedStakeholderNote:
            'كسرت الخطين الأحمرين لمازن وطارق معًا!',
        },
      ],
    },
    {
      id: 'sm_q2',
      dilemmaPrompt:
        'طلب المورد الخارجي تسريع الخوادم؛ أي صيغة تعاقد تحترم الخط الأحمر لـ (سلمى - المديرة المالية)؟',
      options: [
        {
          id: 'o1',
          text: 'دفع 50% دفعة مقدمة فورية مقابل خصم 10% على إجمالي العقد',
          isOptimal: false,
          violatedStakeholderNote:
            'كسرت الخط الأحمر لسلمى! سقف الدفعة المقدمة المسموح به هو 25% فقط.',
        },
        {
          id: 'o2',
          text: 'دفع 20% دفعة مقدمة الآن وربط الـ 80% المتبقية بمراحل التسليم الفعلية',
          isOptimal: true,
          violatedStakeholderNote:
            'ممتاز! حافظت على سقف السيولة الذي اشترطته سلمى (أقل من 25% مقدمًا).',
        },
        {
          id: 'o3',
          text: 'دفع كامل قيمة العقد مقدمًا من ميزانية قسم الهندسة',
          isOptimal: false,
          violatedStakeholderNote: 'تجاوز صريح لقيد الرقابة المالية.',
        },
      ],
    },
    {
      id: 'sm_q3',
      dilemmaPrompt:
        'اقترح المصممون تحسينًا شاملًا قبل التسليم بأسبوع؛ أي قرار يحمي الخط الأحمر لـ (طارق - ممثل العميل) وبقية الأطراف؟',
      options: [
        {
          id: 'o1',
          text: 'تثبيت واجهة الاستخدام الحالية التي تدرب عليها فريق العميل، وتطبيق التحسينات في الأداء الخلفي فقط',
          isOptimal: true,
          violatedStakeholderNote:
            'ذاكرة عاملة دقيقة! حميت خط طارق الأحمر (عدم تغيير الواجهة) دون المساس بقيود مازن وسلمى.',
        },
        {
          id: 'o2',
          text: 'تغيير واجهة الاستخدام بالكامل وإرسال دليل PDF لفريق العميل ليلة المؤتمر',
          isOptimal: false,
          violatedStakeholderNote:
            'كسرت الخط الأحمر لطارق الذي اشترط ثبات الواجهة التي تدرب عليها فريقه.',
        },
        {
          id: 'o3',
          text: 'تغيير الواجهة ودفع 40% مقدمًا لشركة تدريب خارجية مع اختصار الفحص الأمني ليومين',
          isOptimal: false,
          violatedStakeholderNote: 'انتهاك لجميع الخطوط الحمراء الثلاثة في وقت واحد!',
        },
      ],
    },
  ],
};

export interface FactFilterItem {
  id: string;
  statement: string;
  domainLabel: string;
  category: 'fact' | 'assumption';
  explanation: string;
}

export const FACT_FILTER_ITEMS: FactFilterItem[] = [
  {
    id: 'ff_1',
    domainLabel: 'إدارة مشاريع',
    statement:
      '«بما أن الفريق أنجز المرحلة الأولى قبل موعدها بيومين، فمن المؤكد أنه سينجز المرحلة الثانية المعقدة قبل موعدها أيضًا».',
    category: 'assumption',
    explanation:
      'افتراض خطي غير مفحوص؛ نجاح مرحلة أولى بسيطة لا يضمن نفس السرعة في مرحلة ثانية مختلفة التعقيد.',
  },
  {
    id: 'ff_2',
    domainLabel: 'تحليل مالي',
    statement:
      '«انخفضت التدفقات النقدية التشغيلية بنسبة 14% خلال الربعين الماضيين وفق القوائم المدققة، رغم ارتفاع إجمالي المبيعات».',
    category: 'fact',
    explanation:
      'حقيقة مبرهنة قابلة للقياس والتحقق المباشر من السجلات المالية.',
  },
  {
    id: 'ff_3',
    domainLabel: 'علاقات وشراكات',
    statement:
      '«تأخر شريكي في الرد على رسالتي حول تعديل بنود العقد لمدة 24 ساعة يعني أنه يخطط لرفض المقترح».',
    category: 'assumption',
    explanation:
      'قفز إلى الاستنتاج (قراءة الأفكار)؛ التأخر واقعة، أما تفسير النية بالرفض فهو افتراض غير مبرهن.',
  },
  {
    id: 'ff_4',
    domainLabel: 'استراتيجية',
    statement:
      '«أنفقنا حتى الآن 400 ألف ريال على هذا المسار التسويقي، وبالتالي فإن إيقافه الآن يعد خسارة لا يمكن القبول بها».',
    category: 'assumption',
    explanation:
      'انحياز التكلفة الغارقة (Sunk Cost Fallacy)؛ إنفاق المبلغ حقيقة، لكن افتراض وجوب الاستمرار بسببه هو مغالطة.',
  },
  {
    id: 'ff_5',
    domainLabel: 'تشغيل وموارد',
    statement:
      '«ثلاثة من أصل خمسة موردين رئيسيين يقعون في منطقة جغرافية واحدة تخضع حاليًا لقيود شحن بحري جديدة».',
    category: 'fact',
    explanation:
      'معطى واقعي محدد وقابل للتحقق الموضوعي.',
  },
  {
    id: 'ff_6',
    domainLabel: 'قيادة فرق',
    statement:
      '«عدم اعتراض أي عضو في الاجتماع الصباحي على الخطة الجديدة يثبت أن الجميع مقتنع بجدواها».',
    category: 'assumption',
    explanation:
      'افتراض خفي يخلط بين الصمت وبين الموافقة؛ قد يكون الصمت ناتجًا عن الحرج أو الخوف من الصدام.',
  },
];

/**
 * Picks the optimal 30-second cognitive warmup game for a given Scenario.
 */
export function recommendWarmupGameForScenario(scenario: Scenario): MicroGameType {
  if (
    scenario.patternBreakerFor === 'rushed_closure' ||
    scenario.isTimeLimited ||
    scenario.targetSkills.includes('consequence_foresight')
  ) {
    return 'impulse_radar';
  }
  if (
    scenario.worldId === 'family' ||
    scenario.patternBreakerFor === 'stakeholder_blindness' ||
    scenario.targetSkills.includes('stakeholder_empathy')
  ) {
    return 'stakeholder_matrix';
  }
  return 'fact_filter';
}

/**
 * Recommends a corrective micro-game after completing a scenario based on the user's actual path.
 */
export function recommendCorrectiveGameForReport(
  report: FinalAnalysisReport,
  profile: UserProfile
): {
  gameType: MicroGameType;
  reason: string;
} {
  const skippedInfoRequest = report.decisions.every((d) => !d.requestedAdditionalInfo);
  if (skippedInfoRequest || report.overallDecisionQuality < 70) {
    return {
      gameType: 'impulse_radar',
      reason:
        'لاحظ المحرك أنك حسمت قراراتك دون استقصاء المعلومات الإضافية المتاحة؛ يدربك هذا التمرين السريع (35 ثانية) على كبح الاندفاع اللحظي ورصد التناقض قبل الضغط.',
    };
  }

  const empathyScore = report.skillBreakdown.stakeholder_empathy;
  if (empathyScore !== null && empathyScore !== undefined && empathyScore < 74) {
    return {
      gameType: 'stakeholder_matrix',
      reason:
        'أظهر التقرير فرصة لتعزيز تذكر وموازنة الخطوط الحمراء للأطراف المتعددة؛ ينشط هذا التمرين ذاكرتك العاملة في إدارة المصالح المتقاطعة.',
    };
  }

  const logicalScore = profile.cumulativeSkillScores.logical_analysis;
  const isLogicalLow = logicalScore !== null && logicalScore !== undefined && logicalScore < 75;
  if (isLogicalLow || report.unexaminedAssumptions.length > 0) {
    return {
      gameType: 'fact_filter',
      reason:
        'لتعزيز قدرتك على عزل الوقائع المبرهنة عن الافتراضات الخفية التي ظهرت في هذا السيناريو، نوصي بهذا التمرين التحليلي السريع.',
    };
  }

  return {
    gameType: 'impulse_radar',
    reason:
      'تمرين تنشيطي مكثف لرفع دقة الانتباه الانتقائي وسرعة رصد المتغيرات المتناقضة تحت ضغط الوقت.',
  };
}

/**
 * Builds a concise Arabic summary of actual quick-exercise indicators for scenario generation.
 * Never reports unmeasured indicators as numbers.
 */
export function buildBehavioralTelemetryBrief(
  telemetry?: BehavioralTelemetryProfile
): string {
  if (!telemetry || telemetry.totalGamesPlayed === 0) {
    return 'لا تتوفر مؤشرات من التمارين السريعة بعد؛ اعتمد على اختيارات المستخدم أو المهارات المستهدفة.';
  }

  const parts: string[] = [];
  if (telemetry.avgReactionTimeMs !== null) {
    parts.push(`متوسط زمن الاستجابة = ${telemetry.avgReactionTimeMs}ms`);
  }
  if (telemetry.impulseControlScore !== null) {
    parts.push(`مؤشر ضبط الاندفاع = ${telemetry.impulseControlScore}%`);
  }
  if (telemetry.workingMemoryScore !== null) {
    parts.push(`مؤشر ذاكرة الأطراف = ${telemetry.workingMemoryScore}%`);
  }
  if (telemetry.analyticalFilterScore !== null) {
    parts.push(`دقة فرز الحقائق عن الافتراضات = ${telemetry.analyticalFilterScore}%`);
  }

  const metricsText = parts.length > 0 ? parts.join('، ') : 'لم تُسجّل مؤشرات فرعية بعد';
  const summarySuffix = telemetry.lastTelemetryDiagnosis
    ? ` الملخص الأخير: ${telemetry.lastTelemetryDiagnosis}`
    : '';

  return `مؤشرات أداء أولية من التمارين السريعة (${telemetry.totalGamesPlayed} جولات): ${metricsText}.${summarySuffix}`;
}

export interface EvaluateMicroGameParams {
  gameType: MicroGameType;
  mode: MicroGameContextMode;
  accuracyRate: number;
  reactionTimes: number[];
  impulsivityIndex: number | null;
  workingMemoryRetention: number | null;
  timestamp?: string;
  id?: string;
}

/**
 * Pure scoring and summary calculation for cognitive micro-games.
 * Keeps metrics not measured by the active game strictly null.
 */
export function evaluateMicroGameResult(
  params: EvaluateMicroGameParams
): MicroGameTelemetryResult {
  const {
    gameType,
    mode,
    accuracyRate,
    reactionTimes,
    impulsivityIndex,
    workingMemoryRetention,
    timestamp = new Date().toISOString(),
    id = generateEntityId('game_attempt', gameType),
  } = params;

  const gameMeta = MICRO_GAMES_CATALOG[gameType];

  const avgReactionTimeMs =
    reactionTimes.length > 0
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : null;

  const speedBonus =
    avgReactionTimeMs === null
      ? 0
      : avgReactionTimeMs < 2400
      ? 8
      : avgReactionTimeMs < 3800
      ? 4
      : 0;

  const impulsivityPenalty = impulsivityIndex !== null ? impulsivityIndex * 0.15 : 0;
  const score = Math.max(
    42,
    Math.min(98, Math.round(accuracyRate * 0.85 - impulsivityPenalty + speedBonus))
  );

  const timeNote =
    avgReactionTimeMs !== null ? ` بزمن استجابة ${avgReactionTimeMs}ms` : '';

  let diagnosticSummary = '';
  if (gameType === 'impulse_radar') {
    const imp = impulsivityIndex ?? 0;
    diagnosticSummary =
      imp <= 20
        ? `مؤشر أولي جيد لضبط الاندفاع (${100 - imp}%) مع رصد التناقضات المنطقية${timeNote}.`
        : `ظهر ميل أولي للاستجابة السريعة أمام فخاخ الاستعجال (مؤشر الاندفاع ${imp}%)؛ التريث قبل الحسم مفيد في السيناريو القادم.`;
  } else if (gameType === 'stakeholder_matrix') {
    const mem = Math.round(workingMemoryRetention ?? accuracyRate);
    diagnosticSummary =
      mem >= 75
        ? `مؤشر أولي قوي (${mem}%) في تذكّر الخطوط الحمراء المتقاطعة للأطراف.`
        : `فرصة لتعزيز تذكّر قيود الأطراف الغائبة (${mem}%) تحت ضغط الخيارات المتعددة.`;
  } else {
    const acc = Math.round(accuracyRate);
    diagnosticSummary =
      acc >= 75
        ? `مؤشر أولي دقيق (${acc}%) في الفرز بين الوقائع المبرهنة والافتراضات الخفية${timeNote}.`
        : `بعض الافتراضات الخفية مرت كحقائق (دقة الفرز ${acc}%)؛ انتبه للمغالطات في الموقف القادم.`;
  }

  return {
    id,
    gameType,
    mode,
    score,
    accuracyRate: Math.round(accuracyRate),
    avgReactionTimeMs,
    impulsivityIndex: impulsivityIndex !== null ? Math.round(impulsivityIndex) : null,
    workingMemoryRetention:
      workingMemoryRetention !== null ? Math.round(workingMemoryRetention) : null,
    xpEarned: mode === 'daily_triad' ? 25 : 30,
    targetSkill: gameMeta.targetSkill,
    targetedPattern: gameMeta.targetedPattern,
    diagnosticSummary,
    timestamp,
  };
}
