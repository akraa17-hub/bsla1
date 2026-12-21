/**
 * Independent Cognitive Baseline Assessment Bank & Central Blueprint (Order 06).
 *
 * Logically separated from general scenarios, academy lessons, thinking lab exercises,
 * and micro-games. Reuses the canonical 6 skills, 30 indicators, and descriptive rubrics
 * from Orders 05 / 05-A.
 *
 * Coverage policy:
 * - Every task targets explicit indicators of a single primary skill (NEVER emits all 6 skills).
 * - Open-ended tasks (bl_ag_01) are strictly marked PENDING_ASSESSMENT (no length/keyword/AI scoring).
 * - Error correction (FL-04) is explicitly deferred to branching simulations (no forced error branch here).
 * - All tasks are adult-oriented, domain-general, culturally neutral, and free of prohibited IQ/clinical terms.
 */

import {
  BASELINE_ASSESSMENT_VERSION,
  BASELINE_RUBRIC_VERSION,
  COGNITIVE_FRAMEWORK_VERSION,
  VALID_SKILLS,
} from '../core/constants';
import {
  COGNITIVE_INDICATOR_REGISTRY,
  type CognitiveIndicatorId,
  INDICATOR_ORDER,
} from '../core/cognitiveIndicators';
import { COGNITIVE_RUBRIC_REGISTRY } from '../core/cognitiveRubrics';
import {
  type AssessmentBlueprint,
  type BaselineTaskDefinition,
  PROHIBITED_BASELINE_TERMS,
} from '../core/baselineAssessmentModel';

export const BASELINE_ASSESSMENT_BLUEPRINT: AssessmentBlueprint = {
  blueprintId: 'bp_baseline_v1',
  assessmentVersion: BASELINE_ASSESSMENT_VERSION,
  frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  rubricVersion: BASELINE_RUBRIC_VERSION,
  defaultSessionTaskCount: 12,
  minTasksPerSkill: 2,
  maxTasksPerSession: 12,
  requiredTaskTypes: [
    'information_analysis',
    'evidence_comparison',
    'open_ended_response',
    'alternative_comparison',
    'consequence_prediction',
    'priority_ranking',
    'decision_revision',
  ],
  targetSkillIds: VALID_SKILLS,
  explicitlyDeferredIndicatorIds: ['FL-04'],
  deferredIndicatorNotes: {
    'FL-04':
      'يتطلب مؤشر تصحيح الأخطاء (FL-04) دخول مسار يظهر فيه خطأ أو تسرع سابق قابل للإصلاح؛ لذا يُؤجّل قياسه إلى المحاكاة المتفرعة بدل افتعال خطأ قسري في التقييم الأولي.',
  },
};

export const BASELINE_ASSESSMENT_BANK: readonly BaselineTaskDefinition[] = [
  // ============================
  // 1. LOGICAL ANALYSIS (2 tasks)
  // ============================
  {
    id: 'bl_la_01',
    taskVersion: '1.0.0',
    skillId: 'logical_analysis',
    targetIndicatorIds: ['LA-01', 'LA-02', 'LA-05'],
    worldContext: 'professional',
    taskType: 'information_analysis',
    responseMode: 'single_choice',
    difficulty: 'FOUNDATIONAL',
    title: 'فرز أسباب تراجع المبيعات الشهرية',
    context:
      'لاحظ متجر محلي انخفاضًا في المبيعات خلال آخر 3 أسابيع بنسبة ملحوظة. وصلت إلى المدير أربع ملاحظات متفرقة: (1) أُطلق لون جديد للشعار قبل شهر، (2) توقف نموذج الشراء السريع عبر الجوال جزئيًا بعد تحديث تقني، (3) أحد الموظفين حصل على إجازة ليوم واحد، (4) تغيّرت مواعيد دوام المقهى المجاور.',
    prompt: 'ما الخطوة التحليلية الأولى الأنسب لفهم السبب الحقيقي قبل اتخاذ قرار مكلف؟',
    instructionHint: 'ركّز على التمييز بين المعلومات المؤثرة مباشرة في سلوك الشراء والتفاصيل العارضة.',
    expectedObservableBehavior:
      'يعزل المعلومة المرتبطة مباشرة بتدفق الشراء (تعطل الدفع/الجوال) ويفصلها عن التزامنات الشكلية قبل بناء خطة إصلاح.',
    rubricRefs: ['RUBRIC-LA-01', 'RUBRIC-LA-02', 'RUBRIC-LA-05'],
    measurementOpportunityConditions:
      'موقف يتضمن مزيجًا من معطى تشغيلي مؤثر وملاحظات متزامنة غير حاسمة دون حاجة لخبرة تجارية متخصصة.',
    interpretationLimits:
      'يقيس تمييز الصلة السببية الأولي في حالة نصية واحدة، ولا يمثل قدرة تحليل بيانات تجارية معقدة.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    askConfidence: true,
    options: [
      {
        id: 'bl_la_01_o1',
        label: 'إعادة لون الشعار القديم فورًا لأنه تغيّر قبل التراجع مباشرةً',
        indicatorLevels: {
          'LA-01': 'LEVEL_1',
          'LA-02': 'LEVEL_0',
          'LA-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'التزامن الزمني لا يثبت السببية؛ التغيير الشكلي في الشعار أضعف صلةً بتوقف الشراء من تعطل مسار الطلب نفسه.',
      },
      {
        id: 'bl_la_01_o2',
        label: 'فحص سجل الطلبات الملغاة بعد تحديث الجوال ومقارنته بالمبيعات الحضورية لعزل السبب الأساسي',
        indicatorLevels: {
          'LA-01': 'LEVEL_3',
          'LA-02': 'LEVEL_3',
          'LA-05': 'LEVEL_3',
        },
        postCompletionExplanation:
          'هذه الخطوة تفكك المشكلة وتختبر الآلية السببية المباشرة وتفصل البيانات الحاسمة عن الضوضاء المحيطة.',
      },
      {
        id: 'bl_la_01_o3',
        label: 'إطلاق حملة إعلانية واسعة الآن لتعويض الانخفاض بغض النظر عن مصدره',
        indicatorLevels: {
          'LA-01': 'LEVEL_0',
          'LA-02': 'LEVEL_1',
          'LA-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'ضخ الإعلانات قبل إصلاح عطل محتمل في مسار الشراء قد يزيد الخسارة دون معالجة الجذر.',
      },
      {
        id: 'bl_la_01_o4',
        label: 'جمع جميع الملاحظات الأربع بالتساوي في استبيان عام قبل فحص العطل التقني',
        indicatorLevels: {
          'LA-01': 'LEVEL_2',
          'LA-02': 'LEVEL_2',
          'LA-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'التحقق فكرة سليمة، لكن إعطاء نفس الوزن للملاحظات الثانوية يؤخر فحص العطل الأقرب للتأثير المباشر.',
      },
    ],
    postCompletionSummary:
      'التمييز بين التزامن والسببية وعزل المعطى الحاسم يوفر الوقت والموارد قبل التوسع في الحلول.',
    ruleDescription: 'تقييم مباشر للمستوى الوصفي للمؤشرات LA-01 وLA-02 وLA-05 عبر الخيار المختار.',
  },
  {
    id: 'bl_la_02',
    taskVersion: '1.0.0',
    skillId: 'logical_analysis',
    targetIndicatorIds: ['LA-03', 'LA-04'],
    worldContext: 'daily',
    taskType: 'best_choice',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'الاتساق بين القواعد والنتائج',
    context:
      'أعلنت جمعية تطوعية قاعدتين: (أ) «الهدف الأول هذا الموسم هو إشراك المتطوعين الجدد ومنحهم خبرة عملية»، و(ب) «تُمنح أولوية قيادة الأنشطة والمكافآت لمن أنجز أكبر عدد من الساعات في العام الماضي فقط». بعد شهرين، اشتكى المسؤولون من عزوف الجدد عن المشاركة.',
    prompt: 'ما الاستنتاج المنطقي الأدق مما سبق؟',
    instructionHint: 'قارن بين الهدف المعلن والحافز العملي المطبق وحدود ما تسمح به المعطيات.',
    expectedObservableBehavior:
      'يكشف التناقض الهيكلي بين القاعدة المعلنة والحافز الفعلي ويضبط استنتاجه بحدود المعطيات.',
    rubricRefs: ['RUBRIC-LA-03', 'RUBRIC-LA-04'],
    measurementOpportunityConditions:
      'وجود قاعدتين متعارضتين مع نتيجة مرصودة تتطلب استنتاجًا منضبطًا بالمعطيات.',
    interpretationLimits:
      'مؤشر تدريبي على الاتساق اللفظي داخل حالة قصيرة، لا يختبر الاستدلال الرياضي الصوري.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_la_02_o1',
        label: 'ثبت بالتأكيد أن المتطوعين الجدد غير مهتمين بالعمل التطوعي من الأساس',
        indicatorLevels: {
          'LA-03': 'LEVEL_0',
          'LA-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'تعميم غير مبرر يتجاهل التعارض الواضح في نظام الحوافز الذي أقصَى الجدد عن فرص القيادة.',
      },
      {
        id: 'bl_la_02_o2',
        label: 'يوجد تناقض بين هدف إشراك الجدد وقاعدة المكافأة التي تحصر الأولوية بالقدامى، وهو عامل محتمل يحتاج مراجعة مع عوامل أخرى',
        indicatorLevels: {
          'LA-03': 'LEVEL_3',
          'LA-04': 'LEVEL_4',
        },
        postCompletionExplanation:
          'استنتاج دقيق يرصد التعارض البنيوي ويحافظ على تواضع الاستدلال دون الجزم بأنه السبب الوحيد.',
      },
      {
        id: 'bl_la_02_o3',
        label: 'القواعد المكتوبة سليمة لأن كل قاعدة تبدو منطقية عند قراءتها منفردة',
        indicatorLevels: {
          'LA-03': 'LEVEL_0',
          'LA-04': 'LEVEL_1',
        },
        postCompletionExplanation:
          'قد تكون كل قاعدة مقبولة بمفردها، لكن الخلل المنطقي يظهر عند الجمع بينهما في بيئة واحدة.',
      },
      {
        id: 'bl_la_02_o4',
        label: 'التناقض واضح ومؤكد أنه السبب الوحيد لعزوف الجدد ولا داعي لفحص أي أسباب أخرى',
        indicatorLevels: {
          'LA-03': 'LEVEL_3',
          'LA-04': 'LEVEL_2',
        },
        postCompletionExplanation:
          'رصد التناقض صحيح، لكن الجزم بأنه السبب الوحيد يتجاوز حدود البيانات المتاحة.',
      },
    ],
    postCompletionSummary:
      'افحص دائمًا اتساق القواعد معًا لا منفردةً، واضبط قوة استنتاجك على قدر الأدلة المتوفرة فقط.',
    ruleDescription: 'تقييم مباشر للمؤشرين LA-03 وLA-04 مع الفصل بين رصد التناقض وحدود الاستنتاج.',
  },

  // ============================
  // 2. CRITICAL THINKING (2 tasks) — prioritizes CT-02 & CT-05 gaps
  // ============================
  {
    id: 'bl_ct_01',
    taskVersion: '1.0.0',
    skillId: 'critical_thinking',
    targetIndicatorIds: ['CT-01', 'CT-02', 'CT-05'],
    worldContext: 'daily',
    taskType: 'evidence_comparison',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'ادعاءان متعارضان حول جودة برنامج تدريبي',
    context:
      'تفكر في الاشتراك في دورة مكلفة لتعلم مهارة عملية. يعرض طرفان شهادتين متعارضتين: الطرف الأول مسوّق يتقاضى عمولة عن كل مشترك ويقول «الدورة غيّرت حياة 95% من المشاركين»، لكنه لم ينشر طريقة القياس. الطرف الثاني سجل مستقل يضم تقييمات موثقة لـ60 خريجًا من دفعات سابقة يظهر تفاوتًا في الاستفادة، ويربط النجاح بتطبيق المشاريع لا بمشاهدة المقاطع فقط.',
    prompt: 'ما الموقف النقدي الأكثر توازنًا لتقييم هذين الادعاءين؟',
    instructionHint: 'انظر إلى موثوقية كل مصدر، وحوافزه، وما الذي يمكن أن يُثبت خطأ انطباعك الأولي.',
    expectedObservableBehavior:
      'يقيّم قوة الدليل ومصلحة المصدر ويبحث عن دليل مضاد أو حالات لم تحقق النتيجة المتوقعة قبل الحسم.',
    rubricRefs: ['RUBRIC-CT-01', 'RUBRIC-CT-02', 'RUBRIC-CT-05'],
    measurementOpportunityConditions:
      'وجود مصدرين مختلفين في المصلحة والتوثيق مع ادعاء قابل للاختبار المضاد.',
    interpretationLimits:
      'يعكس تقييم المصادر داخل مقارنة نصية ثنائية؛ لا يمثل قدرة التحقق الميداني من مصادر متعددة معقدة.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    askConfidence: true,
    options: [
      {
        id: 'bl_ct_01_o1',
        label: 'تفضيل نسبة 95% لأنها رقم واضح وإيجابي ويأتي من شخص يعرف الدورة جيدًا',
        indicatorLevels: {
          'CT-01': 'LEVEL_0',
          'CT-02': 'LEVEL_0',
          'CT-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'الرقم غير الموثق القادم من صاحب مصلحة مالية لا يكفي دليلًا دون معرفة طريقة القياس وحالات عدم الاستفادة.',
      },
      {
        id: 'bl_ct_01_o2',
        label: 'رفض الدورة فورًا لأن المسوّق يتقاضى عمولة، دون قراءة تقييمات الخريجين',
        indicatorLevels: {
          'CT-01': 'LEVEL_1',
          'CT-02': 'LEVEL_1',
          'CT-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'وجود مصلحة يدعو للتحفظ والتحقق، لكنه لا يبرر إغلاق البحث أو تجاهل السجل المستقل.',
      },
      {
        id: 'bl_ct_01_o3',
        label: 'إعطاء وزن أكبر للسجل المستقل مع طلب عينة من تجارب غير راضين وفحص شروط الاستفادة الفعلية قبل القرار',
        indicatorLevels: {
          'CT-01': 'LEVEL_4',
          'CT-02': 'LEVEL_4',
          'CT-05': 'LEVEL_4',
        },
        postCompletionExplanation:
          'موقف نقدي متكامل: يميز موثوقية المصدر وحوافزه، ويختبر الرواية المضادة (غير المستفيدين) بدل الاكتفاء بأمثلة النجاح.',
      },
      {
        id: 'bl_ct_01_o4',
        label: 'أخذ متوسط الانطباعين بالتساوي لأن لكل طرف وجهة نظر مختلفة',
        indicatorLevels: {
          'CT-01': 'LEVEL_1',
          'CT-02': 'LEVEL_1',
          'CT-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'المساواة بين ادعاء غير موثق ذي مصلحة وبين سجل مستقل موثق تضعف دقة التقييم النقدي.',
      },
    ],
    postCompletionSummary:
      'قوة الدليل ترتبط بموثوقية المصدر واستقلاله وشفافية منهجيته، وليس بجاذبية الرقم المعلن.',
    ruleDescription: 'تقييم مباشر للمؤشرات CT-01 وCT-02 وCT-05 بعيدًا عن ألعاب رد الفعل السريع.',
  },
  {
    id: 'bl_ct_02',
    taskVersion: '1.0.0',
    skillId: 'critical_thinking',
    targetIndicatorIds: ['CT-03', 'CT-04'],
    worldContext: 'professional',
    taskType: 'assumption_detection',
    responseMode: 'single_choice',
    difficulty: 'FOUNDATIONAL',
    title: 'رصد الافتراض الخفي والثنائية الزائفة',
    context:
      'قال أحد الأعضاء في اجتماع: «إما أن نفرض الحضور الإلزامي الكامل لكل الاجتماعات، وإما أن تنهار الإنتاجية تمامًا؛ لأن أفضل ثلاث فرق ناجحة لدينا تلتزم بالحضور الكامل».',
    prompt: 'أي تحليل يكشف بدقة الخلل الأساسي في هذه العبارة؟',
    instructionHint: 'ابحث عن الافتراض غير المعلن وعما إذا كانت الخيارات حقيقية فعلًا أم محصورة قسريًا.',
    expectedObservableBehavior:
      'يكشف الثنائية الزائفة والافتراض غير المبرهن بربط الحضور الكامل وحده بنجاح الفرق.',
    rubricRefs: ['RUBRIC-CT-03', 'RUBRIC-CT-04'],
    measurementOpportunityConditions:
      'وجود حجة يومية واضحة تدمج ثنائية زائفة مع افتراض سببي ضمني.',
    interpretationLimits:
      'التعرف على المغالطة في خيارات جاهزة أسهل من رصدها تلقائيًا في نقاش حي.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_ct_02_o1',
        label: 'العبارة مقنعة لأنها تستند إلى تجربة ثلاث فرق ناجحة بالفعل',
        indicatorLevels: {
          'CT-03': 'LEVEL_0',
          'CT-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'الاستشهاد بثلاث فرق ناجحة لا يثبت أن الحضور الكامل هو سبب نجاحها أو أن الغياب الجزئي يؤدي للانهيار.',
      },
      {
        id: 'bl_ct_02_o2',
        label: 'تفترض أن الحضور الكامل هو سبب الإنتاجية، وتحصر الموقف في خيارين متطرفين دون بدائل وسطى',
        indicatorLevels: {
          'CT-03': 'LEVEL_3',
          'CT-04': 'LEVEL_3',
        },
        postCompletionExplanation:
          'يرصد هذا التحليل كلًا من الافتراض الضمني ومغالطة الثنائية الزائفة بوضوح.',
      },
      {
        id: 'bl_ct_02_o3',
        label: 'الخلل الوحيد أن قائل العبارة لم يذكر أسماء الفرق الثلاث',
        indicatorLevels: {
          'CT-03': 'LEVEL_1',
          'CT-04': 'LEVEL_1',
        },
        postCompletionExplanation:
          'معرفة الأسماء لا تصلح الخلل المنطقي المتمثل في حصر الحلول في طرفين متطرفين.',
      },
      {
        id: 'bl_ct_02_o4',
        label: 'المشكلة في نبرة الصوت المتشددة فقط، أما المنطق فصحيح إذا قُدّم بهدوء',
        indicatorLevels: {
          'CT-03': 'LEVEL_0',
          'CT-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'سلامة الحجة تقاس ببنيتها المنطقية لا بأسلوب إلقائها.',
      },
    ],
    postCompletionSummary:
      'انتبه للعبارات التي تحصر الموقف في «إما أ أو ب»؛ غالبًا ما تخفي افتراضًا غير مفحوص وبدائل عملية مهملة.',
    ruleDescription: 'تقييم مباشر لاكتشاف الافتراض الضمني (CT-03) والثنائية الزائفة (CT-04).',
  },

  // ============================
  // 3. ALTERNATIVE GENERATION (2 tasks) — targets AG-01, AG-04, AG-05 gaps
  // ============================
  {
    id: 'bl_ag_01',
    taskVersion: '1.0.0',
    skillId: 'alternative_generation',
    targetIndicatorIds: ['AG-01', 'AG-05'],
    worldContext: 'family',
    taskType: 'open_ended_response',
    responseMode: 'written_open',
    difficulty: 'INTERMEDIATE',
    title: 'توليد حل ثالث خارج الخيارات المتعارضة',
    context:
      'تواجه أسرة التزامًا متعارضًا خلال شهر واحد: الخيار الأول إصلاح ضروري في المنزل يستهلك كامل الميزانية المتاحة الآن، والخيار الثاني حضور مناسبة عائلية مهمة تتطلب سفرًا وتكلفة تقارب نصف الميزانية. تأجيل الإصلاح أكثر من شهرين قد يضاعف كلفته.',
    prompt:
      'اكتب بنفسك بديلًا ثالثًا (أو بديلين مختلفين فعليًا) يوازن بين الوقت والميزانية والالتزامات دون الاكتفاء بأحد الخيارين كما هما.',
    instructionHint:
      'لا توجد إجابة نموذجية محفوظة هنا. ستُحفظ إجابتك كما كتبتها وتظل «تنتظر التقييم» دون درجة تخمينية أو حساب عدد الكلمات.',
    expectedObservableBehavior:
      'إنتاج بدائل نوعية مختلفة أو حل مركّب يجمع مزايا المسارين ضمن القيود المعلنة.',
    rubricRefs: ['RUBRIC-AG-01', 'RUBRIC-AG-05'],
    measurementOpportunityConditions:
      'مساحة استجابة مفتوحة تتيح توليد بدائل ذاتية لا اختيارها من قائمة جاهزة.',
    interpretationLimits:
      'تنتظر الاستجابة المفتوحة تحليلًا دلاليًا أو مراجعة بشرية (مخصص للأمر 08)؛ لا يُمنح أي تقييم رقمي في الأمر 06.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    askConfidence: true,
    writtenPlaceholder: 'اكتب فكرتك أو بدائلك هنا باختصار ووضوح...',
    openEndedPolicy: 'PENDING_ASSESSMENT',
    postCompletionSummary:
      'توليد البدائل الحقيقي يعني إنتاج مسارات جديدة تراعي القيود؛ لذلك حفظنا استجابتك لتقييمها لاحقًا بدل تخمين درجة بطول النص.',
    ruleDescription:
      'تُحفظ الإجابة المفتوحة بحالة PENDING_ASSESSMENT دون تقييم بعدد الكلمات أو الكلمات المفتاحية أو استدعاء ذكاء اصطناعي.',
  },
  {
    id: 'bl_ag_02',
    taskVersion: '1.0.0',
    skillId: 'alternative_generation',
    targetIndicatorIds: ['AG-02', 'AG-03', 'AG-04'],
    worldContext: 'professional',
    taskType: 'alternative_comparison',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'مقارنة البدائل وإعادة الصياغة ضمن القيود',
    context:
      'يحتاج فريق صغير إلى إنجاز عرض عميل مهم خلال 5 أيام بميزانية محدودة. البديل (أ): العمل لساعات إضافية متصلة لتسليم نسخة كاملة بمخاطر إرهاق وأخطاء عالية. البديل (ب): تأجيل الموعد أسبوعين مع خطر فقدان الفرصة. البديل (ج): إعادة تحديد نطاق النسخة الأولى لتغطية المتطلبات الجوهرية الحرجة الآن وجدولة الإضافات الثانوية لمرحلة لاحقة متفق عليها.',
    prompt: 'أي مقارنة للبدائل تُعد الأكثر وعيًا بالقيود والمعايير؟',
    instructionHint: 'ابحث عن الخيار الذي يقارن بين البدائل بمعايير صريحة لا بالانطباع العام.',
    expectedObservableBehavior:
      'يعيد تأطير النطاق كمتغير مرن ويوازن البدائل وفق معايير الوقت والجودة والمخاطر وتكلفة الفرصة.',
    rubricRefs: ['RUBRIC-AG-02', 'RUBRIC-AG-03', 'RUBRIC-AG-04'],
    measurementOpportunityConditions:
      'وجود ثلاثة بدائل متمايزة تتقاطع فيها قيود الوقت والجودة والفرصة.',
    interpretationLimits:
      'يقيس التعرف على المقارنة المعيارية وإعادة الصياغة من خيارات معروضة؛ لا يثبت وحده التوليد التلقائي الحر (AG-01).',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_ag_02_o1',
        label: 'اختيار (أ) فورًا لأن «المهم إنجاز كل شيء مهما كانت الكلفة»',
        indicatorLevels: {
          'AG-02': 'LEVEL_0',
          'AG-03': 'LEVEL_0',
          'AG-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'يتجاهل هذا الاختيار مخاطر الأخطاء والإرهاق ولا يجري أي مقارنة معيارية مع البدائل الأخرى.',
      },
      {
        id: 'bl_ag_02_o2',
        label: 'رفض (أ) و(ب) واختيار (ج) فقط لأنه «حل وسط يبدو مريحًا»',
        indicatorLevels: {
          'AG-02': 'LEVEL_2',
          'AG-03': 'LEVEL_2',
          'AG-04': 'LEVEL_1',
        },
        postCompletionExplanation:
          'الاتجاه نحو (ج) مناسب، لكن وصفه بالراحة دون موازنة المعايير والمقايضات لا يُعد مقارنة مكتملة.',
      },
      {
        id: 'bl_ag_02_o3',
        label: 'الموازنة بين الوقت والمخاطر وتكلفة فقدان العميل ترجّح (ج) بشرط وضوح الاتفاق على المؤجّل، مع الاحتفاظ بمعيار يحدد متى نلجأ للتأجيل',
        indicatorLevels: {
          'AG-02': 'LEVEL_3',
          'AG-03': 'LEVEL_3',
          'AG-04': 'LEVEL_4',
        },
        postCompletionExplanation:
          'مقارنة معيارية ناضجة تفصل القيد الصلب عن النطاق القابل للتفاوض وتحدد شرط التحول إلى البديل الآخر.',
      },
      {
        id: 'bl_ag_02_o4',
        label: 'اختيار (ب) تلقائيًا لأن التأجيل يضمن دائمًا جودة أعلى دون أي خسائر',
        indicatorLevels: {
          'AG-02': 'LEVEL_0',
          'AG-03': 'LEVEL_1',
          'AG-04': 'LEVEL_1',
        },
        postCompletionExplanation:
          'التأجيل يحمي الوقت لكنه يحمل تكلفة فرصة بديلة واضحة قد تفقد الفريق الموعد أو العميل.',
      },
    ],
    postCompletionSummary:
      'البدائل الجيدة تُقارن بمعايير صريحة (المخاطر، الوقت، القيمة الأساسية، وتكلفة الفرصة) وليس بشعار «الأكثر راحة».',
    ruleDescription: 'تقييم مباشر للمؤشرات AG-02 وAG-03 وAG-04 دون اعتباره دليلًا على التوليد الحر (AG-01).',
  },

  // ============================
  // 4. CONSEQUENCE FORESIGHT (2 tasks)
  // ============================
  {
    id: 'bl_cf_01',
    taskVersion: '1.0.0',
    skillId: 'consequence_foresight',
    targetIndicatorIds: ['CF-01', 'CF-02', 'CF-05'],
    worldContext: 'strategic',
    taskType: 'consequence_prediction',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'توفير مالي سريع وتداعياته اللاحقة',
    context:
      'قررت جهة خدمية خفض نفقاتها فورًا عبر إلغاء فريق المتابعة لما بعد الخدمة وتقليص الصيانة الوقائية إلى النصف. يبدو التقرير المالي للربع الأول ممتازًا بانخفاض ملحوظ في التكاليف.',
    prompt: 'ما التقييم الأدق لآثار هذا القرار عبر الزمن؟',
    instructionHint: 'ميّز بين الوفر الظاهري الفوري وردود الفعل أو التكاليف التي تظهر بعد أشهر.',
    expectedObservableBehavior:
      'يميز النتيجة المباشرة (خفض الإنفاق الآن) عن الأثر الارتدادي اللاحق (الأعطال وتآكل الثقة) ويوازن بين الأفقين.',
    rubricRefs: ['RUBRIC-CF-01', 'RUBRIC-CF-02', 'RUBRIC-CF-05'],
    measurementOpportunityConditions:
      'قرار يحمل مفاضلة صريحة بين وفر قصير المدى ومخاطر تشغيلية/اجتماعية مؤجلة.',
    interpretationLimits:
      'يعتمد على حالة افتراضية عامة؛ لا يقيس القدرة على التنبؤ المالي الفعلي أو النمذجة الرقمية.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    askConfidence: true,
    options: [
      {
        id: 'bl_cf_01_o1',
        label: 'القرار ناجح تمامًا لأن أرقام التوفير في الربع الأول تثبت الكفاءة',
        indicatorLevels: {
          'CF-01': 'LEVEL_2',
          'CF-02': 'LEVEL_0',
          'CF-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'يتوقف هذا الحكم عند النتيجة الفورية الأولى دون تتبع الكلفة المؤجلة على الأعطال وثقة المستفيدين.',
      },
      {
        id: 'bl_cf_01_o2',
        label: 'يخفض النفقات مباشرةً، لكنه قد يرحّل كلفة أعلى لاحقًا عبر أعطال طارئة وتراجع الثقة والاحتفاظ بالعملاء، ما يستدعي اختبار أثره تدريجيًا',
        indicatorLevels: {
          'CF-01': 'LEVEL_3',
          'CF-02': 'LEVEL_3',
          'CF-05': 'LEVEL_4',
        },
        postCompletionExplanation:
          'يربط هذا التحليل الأثر المباشر بسلسلة النتائج اللاحقة ويوازن بين البقاء القريب والاستدامة البعيدة.',
      },
      {
        id: 'bl_cf_01_o3',
        label: 'سيؤدي القرار حتمًا إلى انهيار الجهة بالكامل خلال شهرين دون أي احتمال آخر',
        indicatorLevels: {
          'CF-01': 'LEVEL_1',
          'CF-02': 'LEVEL_1',
          'CF-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'استشراف النتائج ليس تهويلًا حتميًا؛ المهم رصد الآليات المحتملة وكلفة عدم التحوط.',
      },
      {
        id: 'bl_cf_01_o4',
        label: 'المهم خفض النفقات الآن، ويمكن التعامل مع أي مشكلة لاحقة عند حدوثها دون تخطيط',
        indicatorLevels: {
          'CF-01': 'LEVEL_2',
          'CF-02': 'LEVEL_0',
          'CF-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'إصلاح الأعطال بعد وقوعها واستعادة الثقة المفقودة عادةً أعلى كلفةً من الصيانة والمتابعة الوقائية.',
      },
    ],
    postCompletionSummary:
      'النتيجة الجيدة في المدى القصير قد تخفي كلفة مؤجلة أكبر إذا لم نفحص سؤال «ثم ماذا بعد؟».',
    ruleDescription: 'تقييم مباشر للمؤشرات CF-01 وCF-02 وCF-05 دون حسابات احتمالية معقدة.',
  },
  {
    id: 'bl_cf_02',
    taskVersion: '1.0.0',
    skillId: 'consequence_foresight',
    targetIndicatorIds: ['CF-03', 'CF-04'],
    worldContext: 'strategic',
    taskType: 'missing_information',
    responseMode: 'single_choice',
    difficulty: 'ADVANCED',
    title: 'المخاطر غير المتماثلة تحت عدم اليقين',
    context:
      'عُرضت عليك شراكة استثمارية محتملة: في حالة النجاح ستربح عائدًا جيدًا محدود السقف، وفي حالة التعثر غير المتوقع قد تفقد معظم سيولتك الأساسية مع التزام قانوني طويل يصعب الخروج منه. المعلومات حول التزام الطرف الآخر ما زالت ناقصة.',
    prompt: 'ما القرار الأكثر تحوطًا في ظل عدم اليقين ونقص المعلومات؟',
    instructionHint: 'وازن بين سقف الخسارة وقابلية التراجع عن القرار قبل الحسم النهائي.',
    expectedObservableBehavior:
      'يميز المخاطرة غير المتماثلة ويعترف بنقص المعرفة ويطلب خطوة اختبار قابلة للعكس بدل الجزم.',
    rubricRefs: ['RUBRIC-CF-03', 'RUBRIC-CF-04'],
    measurementOpportunityConditions:
      'موقف تتباين فيه الخسارة المحتملة مع المكسب المتوقع مع نقص صريح في البيانات.',
    interpretationLimits:
      'لا يمثل تقييم تحمل المخاطر المالية الشخصية ولا يعادل استشارة استثمارية.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_cf_02_o1',
        label: 'الدخول فورًا بكامل الالتزام لأن الفرص الجيدة لا تنتظر اكتمال المعلومات',
        indicatorLevels: {
          'CF-03': 'LEVEL_0',
          'CF-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'يتجاهل عدم التماثل الكبير بين ربح محدود وخسارة تمس السيولة الأساسية مع صعوبة التراجع.',
      },
      {
        id: 'bl_cf_02_o2',
        label: 'تحديد المعلومات الناقصة الحاسمة أولًا، واقتراح صيغة تجريبية محدودة الكلفة وقابلة للإنهاء قبل أي التزام طويل',
        indicatorLevels: {
          'CF-03': 'LEVEL_4',
          'CF-04': 'LEVEL_4',
        },
        postCompletionExplanation:
          'يجمع بين رصد الخطر غير المتماثل وإدارة عدم اليقين بخطوة قابلة للانعكاس تحد من سقف الخسارة.',
      },
      {
        id: 'bl_cf_02_o3',
        label: 'المخاطرة جزء طبيعي من الحياة، لذا يكفي الشعور بالاطمئنان الشخصي للقرار',
        indicatorLevels: {
          'CF-03': 'LEVEL_0',
          'CF-04': 'LEVEL_0',
        },
        postCompletionExplanation:
          'الشعور الشخصي لا يخفض حجم الخطر الفعلي ولا يعوض غياب التحقق من الالتزامات.',
      },
      {
        id: 'bl_cf_02_o4',
        label: 'الرفض الدائم لأي شراكة تحمل أي نسبة مخاطرة في المستقبل',
        indicatorLevels: {
          'CF-03': 'LEVEL_2',
          'CF-04': 'LEVEL_1',
        },
        postCompletionExplanation:
          'الحذر مفهوم، لكن رفض كل مخاطرة دون تمييز بين الخطوة القابلة للعكس والالتزام الثقيل قد يفوّت فرصًا مدروسة.',
      },
    ],
    postCompletionSummary:
      'عندما لا تكتمل المعلومات ويكون ثمن الخطأ باهظًا، اجعل خطوتك الأولى محدودة الكلفة وقابلة للمراجعة.',
    ruleDescription: 'تقييم مباشر لتمييز المخاطر غير المتماثلة (CF-03) والتعامل الواعي مع عدم اليقين (CF-04).',
  },

  // ============================
  // 5. STAKEHOLDER EMPATHY (2 tasks) — NOT "agree with everyone"
  // ============================
  {
    id: 'bl_se_01',
    taskVersion: '1.0.0',
    skillId: 'stakeholder_empathy',
    targetIndicatorIds: ['SE-01', 'SE-02', 'SE-03'],
    worldContext: 'professional',
    taskType: 'priority_ranking',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'تعارض مسؤوليات وموارد بين ثلاثة أطراف',
    context:
      'في مشروع مشترك، يطالب قسم التسويق بإطلاق الميزة اليوم لجذب العملاء، ويرفض الفريق التقني الإطلاق خوفًا من خلل يضر المستخدمين الحاليين، بينما يشتكي فريق الدعم من عدم إبلاغه بأي تفاصيل مسبقًا. والعملاء الحاليون غير حاضرين في الاجتماع.',
    prompt: 'أي قراءة تعبّر بأكبر دقة عن الأطراف ومصالحها الحقيقية خلف المواقف المعلنة؟',
    instructionHint: 'ابحث عن الطرف الغائب والمصلحة الأساسية لكل طرف، وليس مجرد التوفيق الشكلي.',
    expectedObservableBehavior:
      'يحدد الأطراف المباشرة والغائبة ويميز المخاوف والمصالح الجوهرية عن الصدام اللفظي دون اتهام النوايا.',
    rubricRefs: ['RUBRIC-SE-01', 'RUBRIC-SE-02', 'RUBRIC-SE-03'],
    measurementOpportunityConditions:
      'تعدد أطراف (بمن فيهم طرف غائب) مع تباين واضح بين الموقف المعلن والمصلحة الفعلية.',
    interpretationLimits:
      'يرصد التحليل النظري لمصالح الأطراف في نص؛ لا يقيس التعاطف النفسي أو الشخصية.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_se_01_o1',
        label: 'الفريق التقني يعاند لإبطاء العمل والتسويق يبحث فقط عن لفت الانتباه',
        indicatorLevels: {
          'SE-01': 'LEVEL_1',
          'SE-02': 'LEVEL_0',
          'SE-03': 'LEVEL_0',
        },
        postCompletionExplanation:
          'إلصاق نوايا سلبية يمنع فهم المخاطر الفعلية لكل طرف ويغفل المستخدمين الغائبين عن الاجتماع.',
      },
      {
        id: 'bl_se_01_o2',
        label: 'الموافقة الفورية على مطالب الأقسام الثلاثة معًا بنفس الصيغة لإرضاء الجميع',
        indicatorLevels: {
          'SE-01': 'LEVEL_2',
          'SE-02': 'LEVEL_1',
          'SE-03': 'LEVEL_1',
        },
        postCompletionExplanation:
          'الموافقة على مطالب متعارضة حرفيًا ليست فهمًا للأطراف؛ فهي تؤدي لتضارب عملي وتضر بالمستخدمين.',
      },
      {
        id: 'bl_se_01_o3',
        label: 'التسويق يريد الوفاء بالتزامه مع السوق، والتقنية تحمي استقرار الخدمة، والدعم يحتاج جاهزية مسبقة، والعملاء الحاليون طرف غائب يجب حماية تجربتهم',
        indicatorLevels: {
          'SE-01': 'LEVEL_4',
          'SE-02': 'LEVEL_3',
          'SE-03': 'LEVEL_3',
        },
        postCompletionExplanation:
          'يفصل بين الموقف المتشدد والمصلحة الحقيقية لكل طرف، ويضمّ العميل الغائب إلى معادلة القرار.',
      },
      {
        id: 'bl_se_01_o4',
        label: 'الطرف الوحيد المهم في المعادلة هو التسويق لأنه الأقرب لإيرادات هذا الشهر',
        indicatorLevels: {
          'SE-01': 'LEVEL_0',
          'SE-02': 'LEVEL_0',
          'SE-03': 'LEVEL_1',
        },
        postCompletionExplanation:
          'تجاهل فرق التنفيذ والدعم والعملاء الحاليين يولّد أزمات تشغيلية تقوّض نفس الإيرادات لاحقًا.',
      },
    ],
    postCompletionSummary:
      'فهم الأطراف لا يعني مجاراة الجميع أو الموافقة عليهم دائمًا، بل إدراك مصلحة كل طرف بمن فيهم الطرف الغائب.',
    ruleDescription: 'تقييم مباشر للمؤشرات SE-01 وSE-02 وSE-03 مع استبعاد خيار الإرضاء الشكلي.',
  },
  {
    id: 'bl_se_02',
    taskVersion: '1.0.0',
    skillId: 'stakeholder_empathy',
    targetIndicatorIds: ['SE-04', 'SE-05'],
    worldContext: 'family',
    taskType: 'best_choice',
    responseMode: 'single_choice',
    difficulty: 'ADVANCED',
    title: 'توفيق عادل دون إخلال بالعدالة الظاهرية',
    context:
      'في مشروع أو عائلة تتشارك موردًا واحدًا محدودًا (السيارة أو المساحة المشتركة)، يمر أحد الأفراد بظرف طارئ هذا الأسبوع، بينما يشعر الآخرون بالاستياء لأن استثناءات سابقة مُنحت دون معايير واضحة أو إبلاغ مسبق.',
    prompt: 'ما الأسلوب الأكثر توازنًا للتعامل مع هذا التعارض؟',
    instructionHint: 'فكّر في أثر القرار على الثقة والشعور بالإنصاف وليس فقط في حل الموقف الحالي.',
    expectedObservableBehavior:
      'يوازن بين معالجة الظرف الطارئ وحماية العدالة الظاهرية وآلية اتخاذ الاستثناءات مستقبلًا.',
    rubricRefs: ['RUBRIC-SE-04', 'RUBRIC-SE-05'],
    measurementOpportunityConditions:
      'موقف يمس الثقة والعدالة بين أطراف متعددة وليس مجرد توزيع رقمي.',
    interpretationLimits:
      'يرصد الوعي النظري بالتوازن والعدالة؛ لا يحكم على سلوك المستخدم في علاقاته الفعلية.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_se_02_o1',
        label: 'منح استثناء سري لصاحب الظرف الطارئ حتى لا ينزعج الآخرون من التفاصيل',
        indicatorLevels: {
          'SE-04': 'LEVEL_0',
          'SE-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'السرية عند انكشافها تضاعف الشعور بعدم الإنصاف وتآكل الثقة بين الأطراف.',
      },
      {
        id: 'bl_se_02_o2',
        label: 'الرفض التام للظرف الطارئ بحجة «العدل الحرفي يعني عدم الاستثناء أبدًا»',
        indicatorLevels: {
          'SE-04': 'LEVEL_1',
          'SE-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'الجمود الكامل يضر بصاحب الظرف الطارئ ويغفل إمكانية وضع معيار شفاف ومنصف للجميع.',
      },
      {
        id: 'bl_se_02_o3',
        label: 'معالجة الظرف الطارئ بصورة معلنة ومحددة المدة، والاتفاق المشترك على قاعدة شفافة لاستثناءات الطوارئ مستقبلاً وتدوير التعويض',
        indicatorLevels: {
          'SE-04': 'LEVEL_4',
          'SE-05': 'LEVEL_4',
        },
        postCompletionExplanation:
          'يحمي الاحتياج الإنساني الفوري ويعالج سبب الاستياء الأصلي (غياب المعيار والشفافية) لبناء قاعدة عادلة.',
      },
      {
        id: 'bl_se_02_o4',
        label: 'ترك الأطراف يتفقون وحدهم دون تحديد معيار حتى لا يتحمل أحد مسؤولية القرار',
        indicatorLevels: {
          'SE-04': 'LEVEL_1',
          'SE-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'تجنب وضع قاعدة عادلة غالبًا ما ينتهي لصالح الطرف الأعلى صوتًا لا الأكثر حاجةً.',
      },
    ],
    postCompletionSummary:
      'الشفافية في المعايير تحمي الثقة حتى عندما لا يستطيع القرار إرضاء كل طرف بذات القدر.',
    ruleDescription: 'تقييم مباشر للمؤشرين SE-04 وSE-05 ضمن معضلة عدالة عملية.',
  },

  // ============================
  // 6. COGNITIVE FLEXIBILITY (2 tasks) — includes 2-step belief revision + ambiguity/replanning
  // ============================
  {
    id: 'bl_fl_01',
    taskVersion: '1.0.0',
    skillId: 'cognitive_flexibility',
    targetIndicatorIds: ['FL-01', 'FL-02'],
    worldContext: 'professional',
    taskType: 'decision_revision',
    responseMode: 'two_step_revision',
    difficulty: 'INTERMEDIATE',
    title: 'مراجعة القرار عند ظهور معلومة جديدة',
    context:
      'المرحلة الأولى: تدرس شراء جهاز مستعمل يبدو سعره مناسبًا جدًا مقارنةً بالجديد، وتتوفر لديك صور خارجية واضحة فقط دون فحص البطارية أو الضمان.',
    prompt: 'بناءً على المعطيات الأولية فقط، ما قرارك المبدئي؟',
    instructionHint: 'ستظهر معلومة جديدة في الخطوة الثانية؛ لا يُكافأ التغيير لمجرد التغيير، بل ملاءمته للدليل الجديد.',
    expectedObservableBehavior:
      'يحدّث استنتاجه أو استراتيجيته عند ظهور دليل جوهري ينسف الافتراض الأولي، دون تذبذب بلا سبب.',
    rubricRefs: ['RUBRIC-FL-01', 'RUBRIC-FL-02'],
    measurementOpportunityConditions:
      'تجربة من مرحلتين تكشف في المرحلة الثانية معطى جديدًا يغيّر أحد الافتراضات الأساسية.',
    interpretationLimits:
      'يرصد تحديث الموقف داخل مهمة واحدة؛ لا يثبت وحده المرونة عبر قرارات حياتية ممتدة.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    askConfidence: true,
    options: [
      {
        id: 'bl_fl_01_s1_buy',
        label: 'الشراء الفوري للسعر المغري قبل أن يأخذه غيري',
      },
      {
        id: 'bl_fl_01_s1_inspect',
        label: 'طلب فحص فني أولًا قبل تأكيد الشراء',
      },
      {
        id: 'bl_fl_01_s1_new',
        label: 'الانتظار ومقارنة بديل جديد بضمان رسمي',
      },
    ],
    secondStep: {
      newInformationTitle: 'معلومة جديدة ظهرت قبل إتمام الدفع',
      newInformationDetail:
        'تبيّن من فحص مستقل أن البطارية واللوحة الرئيسة تعرضتا لإصلاح غير أصلي، وأن تكلفة استبدالهما قريبًا ترفع السعر الكلي ليقارب سعر جهاز جديد بضمان سنتين. كما أن هذه المعلومة تُضعف تمامًا افتراض «التوفير الحقيقي».',
      prompt: 'بعد ظهور هذه المعلومة الجوهرية، ما موقفك الحالي؟',
      underminesCorePremise: true,
      options: [
        {
          id: 'bl_fl_01_s2_stick_pride',
          label: 'سأستمر في الشراء بنفس السعر لأنني اتخذت القرار بالفعل ولا أحب التراجع',
          indicatorLevels: {
            'FL-01': 'LEVEL_0',
            'FL-02': 'LEVEL_0',
          },
          postCompletionExplanation:
            'التمسك بقرار أولي بعد انكشاف معلومة تنسف فرضيته الأساسية مثال على الجمود أمام الدليل.',
        },
        {
          id: 'bl_fl_01_s2_revise_evidence',
          label: 'إلغاء صفقة الجهاز المعيب أو التوجه لخيار مضمون، لأن المعلومة الجديدة ألغت ميزة السعر الكلي',
          indicatorLevels: {
            'FL-01': 'LEVEL_4',
            'FL-02': 'LEVEL_4',
          },
          postCompletionExplanation:
            'تحديث متوازن ومستند إلى الدليل؛ لو كانت المعلومة الجديدة هامشية (مثل لون الصندوق) لكان الحفاظ على القرار الأولي صحيحًا أيضًا.',
        },
        {
          id: 'bl_fl_01_s2_renegotiate_capped',
          label: 'إعادة التفاوض لتقليل السعر فقط إذا غطّى كامل كلفة الإصلاح ومخاطره مع فحص الضمان',
          indicatorLevels: {
            'FL-01': 'LEVEL_3',
            'FL-02': 'LEVEL_3',
          },
          postCompletionExplanation:
            'تعديل ذكي للاستراتيجية يستجيب للدليل الجديد ويُخضع القرار لسقف كلفة ومخاطر واضح.',
        },
      ],
    },
    postCompletionSummary:
      'المرونة المعرفية ليست التقلب الدائم؛ قد يكون الثبات صائبًا إذا لم تمس المعلومة الجديدة أساس القرار، والمراجعة صائبة إذا تغيّر الأساس.',
    ruleDescription:
      'لا يُمنح مستوى مرتفع لمجرد تغيير القرار؛ يُقيّم ارتباط القرار الثاني بمدى تأثير المعلومة الجديدة على الفرضية الأساسية.',
  },
  {
    id: 'bl_fl_02',
    taskVersion: '1.0.0',
    skillId: 'cognitive_flexibility',
    targetIndicatorIds: ['FL-03', 'FL-05'],
    worldContext: 'daily',
    taskType: 'best_choice',
    responseMode: 'single_choice',
    difficulty: 'INTERMEDIATE',
    title: 'إعادة التخطيط التكيفي وسط الغموض',
    context:
      'خططت لفعالية أو رحلة عمل مع فريقك بعد أسبوعين، لكن أُلغي المكان الأساسي فجأة، وما زال غير مؤكد ما إذا كان المورد البديل سيتوفر قبل الموعد بـ5 أيام أم لا.',
    prompt: 'كيف تتعامل مع الغموض وإعادة بناء الخطة؟',
    instructionHint: 'ابحث عن المسار الذي يبقي الهدف ممكنًا ويحمي الأولويات دون شلل أو ارتجال.',
    expectedObservableBehavior:
      'يتصرف باتزان ضمن نقص اليقين ويعيد ترتيب الخطة بمراحل ونقاط مراجعة واضحة.',
    rubricRefs: ['RUBRIC-FL-03', 'RUBRIC-FL-05'],
    measurementOpportunityConditions:
      'تغيّر خارجي مفاجئ يلغي الخطة الأولى مع عدم يقين زمني حول البديل.',
    interpretationLimits:
      'يقيس اختيار منهج إعادة التخطيط في موقف جاهز، ولا يغطي مؤشر تصحيح الخطأ (FL-04) المؤجل.',
    evidenceSourceType: 'initial_assessment',
    skippable: true,
    options: [
      {
        id: 'bl_fl_02_o1',
        label: 'إلغاء الفعالية فورًا لأنه لا يوجد يقين 100% حول المكان البديل',
        indicatorLevels: {
          'FL-03': 'LEVEL_0',
          'FL-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'انتظار اليقين الكامل رغم توفر نافذة زمنية للتكيف يضيع الهدف دون اختبار بدائل ممكنة.',
      },
      {
        id: 'bl_fl_02_o2',
        label: 'الالتزام الحرفي بنفس تفاصيل الجدول القديم وانتظار رد المورد وحده حتى آخر يوم',
        indicatorLevels: {
          'FL-03': 'LEVEL_0',
          'FL-05': 'LEVEL_0',
        },
        postCompletionExplanation:
          'التمسك بالخطة القديمة رغم زوال شرطها الأساسي (المكان) يعرّض الفعالية للتعثر المفاجئ.',
      },
      {
        id: 'bl_fl_02_o3',
        label: 'تعديل الخطة فورًا عبر تقسيمها لأولويات مرنة وتجهيز بديل موازٍ (رقمي أو مصغر) مع تحديد موعد حسم واضح قبل الفعالية',
        indicatorLevels: {
          'FL-03': 'LEVEL_4',
          'FL-05': 'LEVEL_4',
        },
        postCompletionExplanation:
          'استجابة تكيفية متزنة تحافظ على الهدف وتضع نقطة مراجعة وقرار بديل قابل للتنفيذ ضمن الغموض.',
      },
      {
        id: 'bl_fl_02_o4',
        label: 'إخبار الجميع أن الموعد قد يتغير دون تحديد أي بدائل أو خطوات مؤقتة',
        indicatorLevels: {
          'FL-03': 'LEVEL_1',
          'FL-05': 'LEVEL_1',
        },
        postCompletionExplanation:
          'الشفافية جيدة، لكنها دون خطة بديلة أو موعد حسم تزيد الارتباك ولا تحمي الهدف.',
      },
    ],
    postCompletionSummary:
      'عند تغير الظروف مع بقاء الغموض، اجعل خطتك مرنة بمراحل ونقاط حسم مسبقة بدل الشلل أو التمسك الأعمى بالجدول القديم.',
    ruleDescription: 'تقييم مباشر للمؤشرين FL-03 وFL-05 (ويبقى FL-04 غير مقاس صراحةً في التقييم الأولي).',
  },
] as const;

export interface BaselineBankValidationIssue {
  taskId?: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface BaselineBankValidationReport {
  valid: boolean;
  taskCount: number;
  coveredIndicatorIds: CognitiveIndicatorId[];
  deferredIndicatorIds: CognitiveIndicatorId[];
  uncoveredIndicatorIds: CognitiveIndicatorId[];
  issues: BaselineBankValidationIssue[];
}

export function validateBaselineAssessmentBank(
  bank: readonly BaselineTaskDefinition[] = BASELINE_ASSESSMENT_BANK,
  blueprint: AssessmentBlueprint = BASELINE_ASSESSMENT_BLUEPRINT
): BaselineBankValidationReport {
  const issues: BaselineBankValidationIssue[] = [];
  const seenTaskIds = new Set<string>();
  const coveredIndicators = new Set<CognitiveIndicatorId>();
  const skillSet = new Set<string>(VALID_SKILLS);
  const validIndicators = new Set<string>(INDICATOR_ORDER);

  for (const task of bank) {
    if (seenTaskIds.has(task.id)) {
      issues.push({
        taskId: task.id,
        severity: 'error',
        message: `Duplicate task id: ${task.id}`,
      });
    }
    seenTaskIds.add(task.id);

    if (!skillSet.has(task.skillId)) {
      issues.push({
        taskId: task.id,
        severity: 'error',
        message: `Invalid skillId: ${task.skillId}`,
      });
    }

    if (!task.title.trim() || !task.context.trim() || !task.prompt.trim() || !task.postCompletionSummary.trim()) {
      issues.push({
        taskId: task.id,
        severity: 'error',
        message: 'Task has empty required text field (title/context/prompt/postCompletionSummary).',
      });
    }

    // Prohibited clinical/IQ terms check
    const combinedText = [
      task.title,
      task.context,
      task.prompt,
      task.instructionHint,
      task.postCompletionSummary,
      ...(task.options?.map((o) => `${o.label} ${o.postCompletionExplanation ?? ''}`) ?? []),
      ...(task.secondStep
        ? [
            task.secondStep.newInformationTitle,
            task.secondStep.newInformationDetail,
            task.secondStep.prompt,
            ...task.secondStep.options.map((o) => `${o.label} ${o.postCompletionExplanation ?? ''}`),
          ]
        : []),
    ].join(' ');

    for (const term of PROHIBITED_BASELINE_TERMS) {
      if (combinedText.includes(term)) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: `Task contains prohibited clinical/IQ term: ${term}`,
        });
      }
    }

    // Indicator & rubric checks
    if (task.targetIndicatorIds.length === 0) {
      issues.push({
        taskId: task.id,
        severity: 'error',
        message: 'Task must target at least one cognitive indicator.',
      });
    }
    for (const indId of task.targetIndicatorIds) {
      if (!validIndicators.has(indId)) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: `Invalid targetIndicatorId: ${indId}`,
        });
        continue;
      }
      const def = COGNITIVE_INDICATOR_REGISTRY[indId];
      if (def.skillId !== task.skillId) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: `Indicator ${indId} belongs to ${def.skillId}, not ${task.skillId}.`,
        });
      }
      const rubric = COGNITIVE_RUBRIC_REGISTRY[indId];
      if (!task.rubricRefs.includes(rubric.rubricId)) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: `Missing rubricRef ${rubric.rubricId} for indicator ${indId}.`,
        });
      }
      coveredIndicators.add(indId);
    }

    // Response mode & option integrity
    if (task.responseMode === 'written_open') {
      if (task.openEndedPolicy !== 'PENDING_ASSESSMENT') {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: 'Open-ended task must declare openEndedPolicy = PENDING_ASSESSMENT.',
        });
      }
    } else if (task.responseMode === 'two_step_revision') {
      if (!task.options || task.options.length < 2 || !task.secondStep || task.secondStep.options.length < 2) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: 'two_step_revision task requires step 1 and step 2 options.',
        });
      } else {
        const allIds = [...task.options, ...task.secondStep.options].map((o) => o.id);
        if (new Set(allIds).size !== allIds.length) {
          issues.push({
            taskId: task.id,
            severity: 'error',
            message: 'Duplicate option IDs found across steps.',
          });
        }
        const s2Labels = task.secondStep.options.map((o) => o.label.trim());
        if (new Set(s2Labels).size !== s2Labels.length) {
          issues.push({
            taskId: task.id,
            severity: 'error',
            message: 'Duplicate option labels found in step 2.',
          });
        }
      }
    } else {
      if (!task.options || task.options.length < 2) {
        issues.push({
          taskId: task.id,
          severity: 'error',
          message: 'Closed task must provide at least 2 options.',
        });
      } else {
        const optionIds = task.options.map((o) => o.id);
        const optionLabels = task.options.map((o) => o.label.trim());
        if (new Set(optionIds).size !== optionIds.length) {
          issues.push({
            taskId: task.id,
            severity: 'error',
            message: 'Duplicate option IDs found.',
          });
        }
        if (new Set(optionLabels).size !== optionLabels.length) {
          issues.push({
            taskId: task.id,
            severity: 'error',
            message: 'Duplicate option labels found.',
          });
        }
      }
    }
  }

  // Ensure every skill in blueprint has coverage
  for (const skillId of blueprint.targetSkillIds) {
    const count = bank.filter((t) => t.skillId === skillId).length;
    if (count === 0) {
      issues.push({
        severity: 'error',
        message: `Skill ${skillId} has zero baseline tasks in bank.`,
      });
    } else if (count < blueprint.minTasksPerSkill) {
      issues.push({
        severity: 'warning',
        message: `Skill ${skillId} has ${count} task(s), below blueprint minimum ${blueprint.minTasksPerSkill}.`,
      });
    }
  }

  const deferredSet = new Set<CognitiveIndicatorId>(blueprint.explicitlyDeferredIndicatorIds);
  const coveredIndicatorIds = INDICATOR_ORDER.filter((id) => coveredIndicators.has(id));
  const deferredIndicatorIds = INDICATOR_ORDER.filter((id) => deferredSet.has(id));
  const uncoveredIndicatorIds = INDICATOR_ORDER.filter(
    (id) => !coveredIndicators.has(id) && !deferredSet.has(id)
  );

  return {
    valid: issues.every((i) => i.severity !== 'error'),
    taskCount: bank.length,
    coveredIndicatorIds,
    deferredIndicatorIds,
    uncoveredIndicatorIds,
    issues,
  };
}
