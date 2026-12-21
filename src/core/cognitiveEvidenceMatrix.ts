/**
 * Cognitive Evidence Matrix & Interim Skill Weight Audit (Order 05-A).
 *
 * Explicitly classifies how each activity/source relates to each of the 30 indicators:
 * - `direct`: directly observes the indicator behavior
 * - `indirect`: partial/proxy signal requiring corroboration
 * - `broad_estimate`: legacy scenario option scoring all 6 skills broadly
 * - `legacy_unverified`: historical/micro-game mapping awaiting re-validation (Order 07 / 30–36)
 * - `not_suitable`: activity cannot validly measure this indicator
 */

import type { CognitiveSkillId } from '../types/bousalah';
import type { CognitiveActivityCategory, CognitiveIndicatorId } from './cognitiveIndicators';

export type EvidenceRelationType =
  | 'direct'
  | 'indirect'
  | 'broad_estimate'
  | 'legacy_unverified'
  | 'not_suitable';

export type IndependenceRequirement =
  | 'independent_required'
  | 'assisted_annotated'
  | 'recognition_only'
  | 'not_applicable';

export type MappingUsageStatus = 'active_now' | 'proposed_future';

export interface EvidenceMatrixEntry {
  indicatorId: CognitiveIndicatorId;
  activityType: CognitiveActivityCategory;
  relationType: EvidenceRelationType;
  observableBehavior: string;
  measurementConditions: string;
  interpretationLimits: string;
  requiredIndependence: IndependenceRequirement;
  usageStatus: MappingUsageStatus;
}

/**
 * Authoritative mapping covering every one of the 30 indicators (at least one
 * active or proposed evidence link per indicator, plus explicit `not_suitable` guards).
 */
export const COGNITIVE_EVIDENCE_MATRIX: readonly EvidenceMatrixEntry[] = [
  // Logical Analysis (LA-01..LA-05)
  {
    indicatorId: 'LA-01',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'اختيار مسار يميز الهدف عن القيود داخل الموقف المركب.',
    measurementConditions: 'سيناريو متعدد القيود؛ لا يثبت الهيكلة الذاتية إلا بالتبرير.',
    interpretationLimits: 'السيناريوهات الحالية تصدر درجة مجمعة لجميع المهارات الست من كل خيار.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'LA-01',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'تفكيك الموقف نصيًا إلى هدف وقيود ومشكلات فرعية.',
    measurementConditions: 'كتابة تبرير مستقل قبل عرض التحليل النهائي.',
    interpretationLimits: 'محرك regex الحالي لا يقيس الهيكلة البنيوية بعد (مؤجل للأمر 08).',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'LA-02',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'اختيار التحليل الذي يعزل السبب الجذري عن العرض الظاهري (مثل ex_root_01).',
    measurementConditions: 'تمرين يتيح المفاضلة بين تفسير عرضي وسبب جذري.',
    interpretationLimits: 'اختيار من متعدد يقيس التمييز لا القدرة التلقائية على التشخيص المفتوح.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'LA-03',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'رصد التناقض بين الشعارات المعلنة والحوافز الفعلية (ex_contra_01).',
    measurementConditions: 'توفر قاعدة أو قيمة معلنة وإجراء تطبيقي يناقضها.',
    interpretationLimits: 'جولة واحدة لا تثبت الاتساق عبر قرارات متتابعة متعددة.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'LA-03',
    activityType: 'microgame_indirect',
    relationType: 'legacy_unverified',
    observableBehavior: 'اكتشاف تناقض إشارة سريعة مع قاعدة مرجعية في impulse_radar.',
    measurementConditions: 'مؤشر زمني سريع يتأثر بسرعة القراءة والانتباه.',
    interpretationLimits: 'اللعبة لا تفصل بين خطأ القراءة وخطأ الاتساق المنطقي.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'LA-04',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'دمج معطيات المرحلة لاختيار قرار متناسب مع المقدمات.',
    measurementConditions: 'وجود مقدمات متعددة قبل عقدة القرار.',
    interpretationLimits: 'الدرجة الحالية متداخلة مع بقية مهارات الخيار.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'LA-05',
    activityType: 'microgame_indirect',
    relationType: 'legacy_unverified',
    observableBehavior: 'الفرز السريع بين حقيقة مبرهنة وافتراض خفي في fact_filter.',
    measurementConditions: 'إظهار عبارات قصيرة تحت مؤقت زمني ضيق.',
    interpretationLimits: 'يخلط دقة الفرز بسرعة النقر؛ موسوم legacy_unvalidated_mapping.',
    requiredIndependence: 'independent_required',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'LA-05',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'فرز المهام أو المعطيات الحرجة مقابل المشتتة (ex_priority_01).',
    measurementConditions: 'وجود مشتتات واضحة ومعيار فرز معلن.',
    interpretationLimits: 'تمرين واحد يعكس أداءً لحظيًا لا إتقانًا عامًا.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },

  // Critical Thinking (CT-01..CT-05)
  {
    indicatorId: 'CT-01',
    activityType: 'decision_node_response',
    relationType: 'indirect',
    observableBehavior: 'طلب معلومات إضافية قبل الحسم (requestedAdditionalInfo) في node_stage1.',
    measurementConditions: 'وجود زر استقصاء بيانات إضافية في عقدة القرار.',
    interpretationLimits: 'طلب المعلومة مؤشر استقصائي إيجابي وليس تقييمًا كاملًا لجودة الدليل.',
    requiredIndependence: 'independent_required',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CT-01',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'تحديد المعلومة الناقصة الحاسمة لتقييم ادعاء نمو الإيرادات (ex_info_01).',
    measurementConditions: 'ادعاء ناقص يتطلب طلب معيار مضاد (الربح/التكلفة).',
    interpretationLimits: 'لا يقيس مقارنة أدلة متعارضة متعددة في نص مفتوح.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CT-01',
    activityType: 'microgame_indirect',
    relationType: 'not_suitable',
    observableBehavior: 'سرعة الاستجابة وكبح الاندفاع في impulse_radar.',
    measurementConditions: 'لا توجد أدلة متعارضة نوعية قابلة للتقييم داخل اللعبة.',
    interpretationLimits: 'ضبط الاندفاع أو سرعة النقر لا يُعد دليلًا مباشرًا على التفكير النقدي أو تقييم الأدلة.',
    requiredIndependence: 'not_applicable',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'CT-02',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'التشكيك الموضوعي في موثوقية أو مصلحة مصدر المعلومة.',
    measurementConditions: 'موقف يحتوي مصادر مختلفة الموثوقية مع تبرير مكتوب.',
    interpretationLimits: 'السيناريوهات الحالية نادرًا ما تتطلب مقارنة مصادر متضادة صراحةً.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'CT-03',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'اكتشاف الافتراض الخطي الخفي في ex_assumption_01.',
    measurementConditions: 'ادعاء مبني على افتراض غير معلن يمكن عزله.',
    interpretationLimits: 'التعرف في MCQ أضعف من استخراج الافتراض في نص حر.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CT-04',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'تشخيص الثنائية الزائفة أو انحياز البقاء (ex_fallacy_01, ex_arg_01).',
    measurementConditions: 'وجود حجة ذات بنية مغالطية واضحة.',
    interpretationLimits: 'مقيد بعدد محدود من المغالطات في البنك الحالي.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CT-04',
    activityType: 'learning_activity_check',
    relationType: 'indirect',
    observableBehavior: 'الإجابة على سؤال التحقق بعد درس المغالطات أو الانحيازات.',
    measurementConditions: 'اختبار مفاهيمي قصير؛ يقيس الفهم/المعرفة لا التطبيق الحر.',
    interpretationLimits: 'لا يرتقي لمستوى دليل تطبيقي على الإتقان.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CT-05',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'استحضار دليل مضاد أو فحص أسباب فشل الخيار المختار.',
    measurementConditions: 'مساحة تبرير مستقلة قبل إظهار النتيجة.',
    interpretationLimits: 'يتطلب ترقية تحليل التبرير في الأمر 08.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'CT-05',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'اختيار مسار يفحص الفشل المسبق (strat_05).',
    measurementConditions: 'سيناريو يتيح خيار اختبار فرضية مضادة.',
    interpretationLimits: 'مقترن ببقية المهارات في الخيار ولا يقيس المبادرة الحرة للبحث عن دليل مضاد.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },

  // Alternative Generation (AG-01..AG-05)
  {
    indicatorId: 'AG-01',
    activityType: 'scenario_simulation',
    relationType: 'not_suitable',
    observableBehavior: 'اختيار بديل جاهز من قائمة متعددة الخيارات.',
    measurementConditions: 'لا توجد مساحة لإنتاج بدائل حرة من المستخدم.',
    interpretationLimits: 'اختيار بديل معروض لا يثبت القدرة على توليد بدائل متنوعة ذاتيًا.',
    requiredIndependence: 'not_applicable',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'AG-01',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'إنتاج بديلين أو أكثر مختلفَي الآلية لمعالجة الموقف.',
    measurementConditions: 'مطالبة صريحة بتوليد بدائل حرة قبل عرض الخيارات.',
    interpretationLimits: 'غير مفعّل في واجهة السيناريوهات الحالية (مؤجل للأمرين 06 و08).',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'AG-02',
    activityType: 'lab_exercise',
    relationType: 'indirect',
    observableBehavior: 'تمييز خيار إعادة تأطير التفاوض حول جدولة الدفع (ex_alternative_01).',
    measurementConditions: 'موقف تفاوضي مقيّد بخيارات مصاغة مسبقًا.',
    interpretationLimits: 'يثبت التعرف على إعادة التأطير الجيدة أكثر من توليدها ذاتيًا.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'AG-03',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'اختيار حل مرحلي يحترم سقف الميزانية أو الوقت.',
    measurementConditions: 'موقف ذو قيود معلنة.',
    interpretationLimits: 'مجموع درجات الخيار لا يعزل مهارة التعامل مع القيود وحدها.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'AG-04',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'مقارنة بديلين أو أكثر وفق معايير الكلفة والعائد والمخاطر.',
    measurementConditions: 'كتابة مقارنة صريحة بين المسار المختار وبديل مرفوض.',
    interpretationLimits: 'يحتاج ترقية تحليل النص في الأمر 08.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
  {
    indicatorId: 'AG-05',
    activityType: 'written_justification',
    relationType: 'direct',
    observableBehavior: 'تركيب حل جديد يدمج عناصر من مسارين مختلفين.',
    measurementConditions: 'نشاط مفتوح دون خيارات مدمجة مسبقًا.',
    interpretationLimits: 'غير مغطى مباشرة في السيناريوهات الحالية.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },

  // Consequence Foresight (CF-01..CF-05)
  {
    indicatorId: 'CF-01',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'تجنب الخيار الذي يسبب ضررًا تشغيليًا مباشرًا واضحًا.',
    measurementConditions: 'قرار له أثر مباشر موثق في التغذية الراجعة.',
    interpretationLimits: 'الدرجة مشتقة مع بقية المهارات الست من الخيار.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CF-02',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'توقع الأثر الارتدادي لغرامة تأخر الأهالي (ex_second_01).',
    measurementConditions: 'موقف ينطوي على تزاحم حوافز مادية واجتماعية.',
    interpretationLimits: 'تمرين واحد لا يكفي لاستخلاص قدرة مستقرة على التفكير من الدرجة الثانية.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CF-03',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'اختيار مسار يتحوط لمخاطر غير متماثلة (مثل strat_04, daily_05).',
    measurementConditions: 'قرار ذو عدم تماثل بين مكسب صغير وخسارة كبيرة.',
    interpretationLimits: 'لا يقيس قدرة المستخدم على صياغة سجل مخاطر بنفسه.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CF-04',
    activityType: 'learning_activity_check',
    relationType: 'indirect',
    observableBehavior: 'فهم معنى احتمال 75% وعدم اليقين في أسئلة الأكاديمية.',
    measurementConditions: 'سؤال تحقق مفاهيمي بعد درسي التفكير الاحتمالي وعدم اليقين.',
    interpretationLimits: 'يثبت معرفة مفاهيمية لا سلوك قرار فعلي.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'CF-05',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'تفضيل الاستدامة المتوسطة/البعيدة على التهدئة اللحظية (strat_01, phil_02).',
    measurementConditions: 'تعارض صريح بين أفقين زمنيين.',
    interpretationLimits: 'مقيد بدرجة الخيار المجمعة ولا يميز الموازنة المبررة عن التحوط الدائم.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },

  // Stakeholder Empathy (SE-01..SE-05)
  {
    indicatorId: 'SE-01',
    activityType: 'microgame_indirect',
    relationType: 'legacy_unverified',
    observableBehavior: 'تذكر الأطراف الثلاثة وخطوطها الحمراء في stakeholder_matrix.',
    measurementConditions: 'حفظ بطاقات الأطراف لمدة 8 ثوانٍ ثم الإجابة.',
    interpretationLimits: 'يقيس الذاكرة العاملة قصيرة المدى أكثر من رصد الأطراف في موقف مفتوح.',
    requiredIndependence: 'independent_required',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'SE-02',
    activityType: 'lab_exercise',
    relationType: 'direct',
    observableBehavior: 'تفسير مقاومة الموظفين القدامى بدافع فقدان المكانة (ex_persp_01).',
    measurementConditions: 'خيار يتطلب قراءة الدافع المهني/النفسي قبل إصدار حكم.',
    interpretationLimits: 'اختيار متعدد يقيس التعرف على التفسير المتوازن.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'SE-03',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'تمييز المصالح الفعلية خلف المواقف المعلنة في التفاوض أو الأسرة.',
    measurementConditions: 'سيناريو ذو مصالح متداخلة وغير معلنة.',
    interpretationLimits: 'غير معزول عن بقية مهارات الخيار في scoringEngine الحالي.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'SE-04',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'مراعاة أثر القرار على العدالة الظاهرية وثقة الفريق (مثل prof_01).',
    measurementConditions: 'خيارات تتفاوت في أثرها على الأطراف المعنية.',
    interpretationLimits: 'لا يقيس التصرف العاطفي الفعلي خارج المحاكاة.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'SE-05',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'اختيار صيغة توفيق شفافة تحترم الخطوط الحمراء للأطراف (prof_01_b1, prof_03).',
    measurementConditions: 'تعارض مصالح قابل لحل غير صفري.',
    interpretationLimits: 'اختيار خيار توفيقي جاهز دليل أضعف من تصميمه ذاتيًا.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },

  // Cognitive Flexibility (FL-01..FL-05)
  {
    indicatorId: 'FL-01',
    activityType: 'decision_node_response',
    relationType: 'indirect',
    observableBehavior: 'تعديل الحكم في المرحلة الثانية بعد ظهور معلومة مغايرة للتوقع الأول.',
    measurementConditions: 'وجود كشف معلومة جديدة بين المرحلة الأولى والثانية.',
    interpretationLimits: 'لا يُقاس لمن لم يصل لمرحلة تتضمن معطى مناقضًا.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'FL-02',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'التوقف عن مسار التكلفة الغارقة والانتقال لاستراتيجية بديلة (daily_02).',
    measurementConditions: 'سيناريو يوضح تكلفة استمرار متصاعدة.',
    interpretationLimits: 'متداخل مع تقييم المهارات الخمس الأخرى في الخيار.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'FL-03',
    activityType: 'scenario_simulation',
    relationType: 'broad_estimate',
    observableBehavior: 'التحرك بقرار قابل للانعكاس رغم نقص البيانات (strat_03).',
    measurementConditions: 'موقف ذو غموض زمني ومعلوماتي متعمد.',
    interpretationLimits: 'مقيد بعدد قليل من السيناريوهات الحالية (خصوصًا strat_03).',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'FL-04',
    activityType: 'decision_node_response',
    relationType: 'indirect',
    observableBehavior: 'الاعتراف بالتسرع وتصحيح المسار عند دخول فرع خطأ (prof_01_a1).',
    measurementConditions: 'يُتاح فقط عند دخول فرع A بعد قرار أولي متسرع.',
    interpretationLimits: 'يبقى NOT_ASSESSED للمستخدمين الذين اختاروا المسار الاستقصائي من البداية.',
    requiredIndependence: 'recognition_only',
    usageStatus: 'active_now',
  },
  {
    indicatorId: 'FL-05',
    activityType: 'real_world_review',
    relationType: 'direct',
    observableBehavior: 'إعادة جدولة خطة حقيقية بعد متغير طارئ مع نقاط مراجعة مرنة.',
    measurementConditions: 'نشاط مراجعة قرار واقعي غير منفّذ بعد في الواجهة الحالية.',
    interpretationLimits: 'لا توجد حاليًا أداة قياس مباشرة له لا في المختبر ولا في الألعاب.',
    requiredIndependence: 'independent_required',
    usageStatus: 'proposed_future',
  },
] as const;

export interface InterimWeightAuditEntry {
  skillId: CognitiveSkillId;
  weight: number;
  origin: 'legacy_engine';
  introducedIn: string;
  usageLocations: readonly string[];
  rationale: string;
  validityLimits: string;
}

/**
 * Audit table of the 6 interim weights (sum = 1.00).
 * Arithmetic sum === 1.00 does NOT prove psychometric or cognitive validity.
 */
export const INTERIM_WEIGHT_AUDIT: readonly InterimWeightAuditEntry[] = [
  {
    skillId: 'logical_analysis',
    weight: 0.20,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'إعطاء وزن تشغيلي أعلى نسبيًا لمهارات التحليل والاستدلال الأساسية.',
    validityLimits: 'وزن تحكمي مؤقت غير معاير إحصائيًا أو علميًا؛ مؤجل للمراجعة في الأمر 07.',
  },
  {
    skillId: 'critical_thinking',
    weight: 0.20,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'تركيز محوري على فحص الافتراضات والأدلة في اتخاذ القرار.',
    validityLimits: 'غير معاير تجريبيًا؛ يتأثر حاليًا بتغذية لعبة impulse_radar غير المباشرة.',
  },
  {
    skillId: 'alternative_generation',
    weight: 0.15,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'تمثيل متوسط لمهارة توليد وتوسيع البدائل.',
    validityLimits: 'لا يفرّق بين التوليد الحر والاختيار من قائمة جاهزة؛ مؤجل للأمر 07.',
  },
  {
    skillId: 'consequence_foresight',
    weight: 0.20,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'تقدير الأثر طويل الأمد والمخاطر كركيزة في القرار الاستراتيجي.',
    validityLimits: 'وزن تشغيلي مؤقت دون إسناد بحثي يثبت تفوقه على الوزن المتساوي.',
  },
  {
    skillId: 'stakeholder_empathy',
    weight: 0.15,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'تمثيل متوسط لقراءة مصالح الأطراف وتوقع ردود أفعالهم.',
    validityLimits: 'قد يكون أكثر أهمية في سيناريوهات الأسرة والقيادة منه في المعضلات الرقمية.',
  },
  {
    skillId: 'cognitive_flexibility',
    weight: 0.10,
    origin: 'legacy_engine',
    introducedIn: 'scoringEngine.ts (pre-Order 01 baseline)',
    usageLocations: [
      'src/core/cognitiveFramework.ts',
      'src/engines/scoringEngine.ts (calculateWeightedSkillScore)',
    ],
    rationale: 'أدنى وزن موروث لندرة الفرص المباشرة لقياس المرونة في المحتوى الأولي.',
    validityLimits: 'يخلق انحيازًا ضد المرونة ولا يعبر عن أهميتها المعرفية الحقيقية؛ مؤجل للأمر 07.',
  },
] as const;

export function getEvidenceMatrixForIndicator(
  indicatorId: CognitiveIndicatorId
): EvidenceMatrixEntry[] {
  return COGNITIVE_EVIDENCE_MATRIX.filter((entry) => entry.indicatorId === indicatorId);
}
