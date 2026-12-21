/**
 * Canonical 30 Cognitive Indicators & Conceptual Definitions (Order 05-A).
 *
 * Strictly educational, non-clinical, and versioned under COGNITIVE_FRAMEWORK_VERSION.
 * Does NOT assign default scores to new accounts or alter current scoring formulas.
 */

import { COGNITIVE_FRAMEWORK_VERSION } from './constants';
import type { CognitiveSkillId } from '../types/bousalah';

export type CognitiveIndicatorId =
  | 'LA-01' | 'LA-02' | 'LA-03' | 'LA-04' | 'LA-05'
  | 'CT-01' | 'CT-02' | 'CT-03' | 'CT-04' | 'CT-05'
  | 'AG-01' | 'AG-02' | 'AG-03' | 'AG-04' | 'AG-05'
  | 'CF-01' | 'CF-02' | 'CF-03' | 'CF-04' | 'CF-05'
  | 'SE-01' | 'SE-02' | 'SE-03' | 'SE-04' | 'SE-05'
  | 'FL-01' | 'FL-02' | 'FL-03' | 'FL-04' | 'FL-05';

export type CognitiveActivityCategory =
  | 'scenario_simulation'
  | 'decision_node_response'
  | 'written_justification'
  | 'lab_exercise'
  | 'learning_activity_check'
  | 'microgame_indirect'
  | 'initial_assessment'
  | 'real_world_review';

export interface CognitiveIndicatorDefinition {
  id: CognitiveIndicatorId;
  skillId: CognitiveSkillId;
  arabicName: string;
  englishName: string;
  operationalDefinition: string;
  observableBehaviors: readonly string[];
  appropriatePerformanceExamples: readonly string[];
  insufficientEvidenceExamples: readonly string[];
  suitableActivityTypes: readonly CognitiveActivityCategory[];
  measurementOpportunityConditions: string;
  rubricRef: string;
  interpretationLimits: string;
  frameworkVersion: string;
}

export const INDICATOR_ORDER: readonly CognitiveIndicatorId[] = [
  'LA-01', 'LA-02', 'LA-03', 'LA-04', 'LA-05',
  'CT-01', 'CT-02', 'CT-03', 'CT-04', 'CT-05',
  'AG-01', 'AG-02', 'AG-03', 'AG-04', 'AG-05',
  'CF-01', 'CF-02', 'CF-03', 'CF-04', 'CF-05',
  'SE-01', 'SE-02', 'SE-03', 'SE-04', 'SE-05',
  'FL-01', 'FL-02', 'FL-03', 'FL-04', 'FL-05',
] as const;

export const COGNITIVE_INDICATOR_REGISTRY: Readonly<
  Record<CognitiveIndicatorId, CognitiveIndicatorDefinition>
> = {
  // === Logical Analysis (logical_analysis) ===
  'LA-01': {
    id: 'LA-01',
    skillId: 'logical_analysis',
    arabicName: 'هيكلة المشكلة',
    englishName: 'Problem Structuring',
    operationalDefinition:
      'تفكيك الموقف المركب إلى عناصره الرئيسة (هدف، قيود، متغيرات، ومشكلات فرعية) قبل اختيار مسار الحل.',
    observableBehaviors: [
      'فصل العرض الظاهر عن بنية المشكلة الأساسية',
      'تحديد الهدف والقيود المؤثرة بوضوح',
      'تجزئة الموقف المركب إلى قرارات فرعية قابلة للمعالجة',
    ],
    appropriatePerformanceExamples: [
      'يميز بين أزمة السيولة الحالية وقيمة العقد الكلية قبل اقتراح جدولة الدفع.',
      'يرتب عناصر الموقف حسب الأثر والحساسية الزمنية.',
    ],
    insufficientEvidenceExamples: [
      'اختيار خيار جاهز في سؤال قصير لا يتطلب تفكيكًا صريحًا.',
      'إكمال قراءة درس المبادئ الأولى دون استجابة تطبيقية.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'يجب أن يتضمن النشاط موقفًا متعدد العناصر أو قيودًا متداخلة تسمح بتمييز الهيكلة عن الاندفاع.',
    rubricRef: 'RUBRIC-LA-01',
    interpretationLimits: 'لا يقيس القدرة على هيكلة مسائل رياضية أو برمجية خارج سياق القرارات.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'LA-02': {
    id: 'LA-02',
    skillId: 'logical_analysis',
    arabicName: 'الاستدلال السببي',
    englishName: 'Causal Reasoning',
    operationalDefinition:
      'تتبع العلاقة بين السبب والنتيجة والتمييز بين السبب الجذري والارتباط العارض أو التزامن.',
    observableBehaviors: [
      'ربط القرار المقترح بآلية سببية واضحة',
      'التمييز بين العَرَض الظاهري والسبب البنيوي المتكرر',
      'رفض تفسير التزامن كدليل سببي كافٍ',
    ],
    appropriatePerformanceExamples: [
      'يفسر تكرار أخطاء المناوبة الليلية بخلل في تصميم العبوات والإضاءة لا بتقصير الصيادلة.',
    ],
    insufficientEvidenceExamples: [
      'استخدام كلمة «لأن» في التبرير النصي دون رابط سببي فعلي.',
      'تخمين الإجابة في تمرين اختيار من متعدد.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود ظاهرة أو نتيجة تتعدد تفسيراتها المحتملة بين سبب جذري وتفسير سطحي.',
    rubricRef: 'RUBRIC-LA-02',
    interpretationLimits: 'مؤشر تدريبي في مواقف نصية؛ لا يعادل اختبار الاستدلال العلمي التجريبي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'LA-03': {
    id: 'LA-03',
    skillId: 'logical_analysis',
    arabicName: 'الاتساق المنطقي',
    englishName: 'Logical Consistency',
    operationalDefinition:
      'خلو الموقف المختار أو التبرير المكتوب أو القرارات المتتابعة من التناقض بين الأهداف والوسائل والقيود.',
    observableBehaviors: [
      'رصد التعارض بين القواعد المعلنة والقرارات العملية',
      'المحافظة على اتساق المقدمات مع النتيجة عبر مراحل الجلسة',
      'الالتزام بالمعيار المرجعي عند فحص الإشارات المتعارضة',
    ],
    appropriatePerformanceExamples: [
      'يرصد تناقض إعلان قيم العمل الجماعي مع مكافأة المنافسة الفردية فقط.',
    ],
    insufficientEvidenceExamples: [
      'قرار واحد معزول لا توجد معه قرارات متتابعة أو قاعدة للمقارنة.',
    ],
    suitableActivityTypes: ['decision_node_response', 'written_justification', 'lab_exercise', 'microgame_indirect'],
    measurementOpportunityConditions:
      'توفر قاعدة مرجعية أو مرحلتي قرار متتابعتين يمكن مقارنة الاتساق بينهما.',
    rubricRef: 'RUBRIC-LA-03',
    interpretationLimits: 'تغيّر القرار بعد ظهور معلومة جديدة لا يُعد تناقضًا بل مرونة معرفية (FL-01).',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'LA-04': {
    id: 'LA-04',
    skillId: 'logical_analysis',
    arabicName: 'الاستدلال والاستنتاج',
    englishName: 'Inferential Reasoning',
    operationalDefinition:
      'استخلاص نتيجة مبررة ومنضبطة بحجم المعطيات المتاحة دون قفز متسرع أو تعميم مفرط.',
    observableBehaviors: [
      'استنتاج الأثر العملي من عدة معطيات مجتمعة',
      'ضبط قوة الاستنتاج بما يناسب حدود الأدلة',
      'تجنب القفز من ملاحظة جزئية إلى حكم شامل',
    ],
    appropriatePerformanceExamples: [
      'يستنتج الحاجة لبيانات تكلفة اكتساب العميل قبل الحكم على جدوى نمو الإيرادات.',
    ],
    insufficientEvidenceExamples: [
      'ذكر نتيجة صحيحة من دون ربطها بأي معطى داخل الموقف.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود مقدمات متعددة تتطلب دمجها للوصول إلى استنتاج غير مذكور حرفيًا.',
    rubricRef: 'RUBRIC-LA-04',
    interpretationLimits: 'لا يقيس الذكاء المنطقي العام أو الاستنباط الرمزي الصوري.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'LA-05': {
    id: 'LA-05',
    skillId: 'logical_analysis',
    arabicName: 'تمييز المعلومات ذات الصلة',
    englishName: 'Relevance Filtering',
    operationalDefinition:
      'فرز المعطيات الحاسمة للقرار وعزل التفاصيل المشتتة أو مؤشرات الغرور أو الضوضاء العاطفية.',
    observableBehaviors: [
      'تحديد المتغيرات المؤثرة مباشرة في معيار القرار',
      'تجاهل الضجيج الزمني أو الإغراءات الشكلية غير المرتبطة بالقاعدة',
      'التمييز بين الحقائق المبرهنة والانطباعات الشخصية',
    ],
    appropriatePerformanceExamples: [
      'يفرز الحقيقة المالية المدققة عن الافتراضات التسويقية غير المبرهنة.',
      'تجاهل لغة الاستعجال عند عدم تجاوز الشرط المرجعي.',
    ],
    insufficientEvidenceExamples: [
      'نشاط لا يحتوي على أي معلومات مشتتة أو عبارات غير ذات صلة.',
    ],
    suitableActivityTypes: ['lab_exercise', 'microgame_indirect', 'scenario_simulation', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود مزيج من معلومات حاسمة ومعلومات ثانوية أو مشتتة في نص النشاط.',
    rubricRef: 'RUBRIC-LA-05',
    interpretationLimits: 'الألعاب السريعة تقيس سرعة الفرز ضمن وقت ضيق ولا تعكس دائمًا التأمل الهادئ.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },

  // === Critical Thinking (critical_thinking) ===
  'CT-01': {
    id: 'CT-01',
    skillId: 'critical_thinking',
    arabicName: 'تقييم الأدلة',
    englishName: 'Evidence Evaluation',
    operationalDefinition:
      'فحص كفاية الأدلة وصلتها بالادعاء وقوتها قبل تبنّي استنتاج أو اتخاذ قرار.',
    observableBehaviors: [
      'طلب بيانات إضافية عند نقص الأدلة',
      'التمييز بين دليل قوي ودليل انتقائي أو ضعيف',
      'تحديد المعلومات الناقصة اللازمة للحكم',
    ],
    appropriatePerformanceExamples: [
      'يكتشف أن نمو الإيرادات دون صافي الربح وتكلفة الاكتساب لا يكفي للحكم.',
      'يفحص سجل نشاط الخوادم قبل محاسبة الموظف في prof_01.',
    ],
    insufficientEvidenceExamples: [
      'نتيجة لعبة impulse_radar وحدها لا تثبت قدرة تقييم الأدلة النوعية.',
    ],
    suitableActivityTypes: ['decision_node_response', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود ادعاء أو قرار تدعمه أو تنقصه أدلة قابلة للفحص والمقارنة.',
    rubricRef: 'RUBRIC-CT-01',
    interpretationLimits: 'مرتبط بمواقف اتخاذ القرار في بوصلة، وليس اختبارًا أكاديميًا لمنهجية البحث العلمي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CT-02': {
    id: 'CT-02',
    skillId: 'critical_thinking',
    arabicName: 'تقييم المصادر',
    englishName: 'Source Evaluation',
    operationalDefinition:
      'فحص موثوقية مصدر المعلومة، واحتمال وجود مصلحة أو تحيّز أو محدودية في زاوية رؤيته.',
    observableBehaviors: [
      'التساؤل عن دافع أو مصلحة مقدم الادعاء',
      'التمييز بين سجل موضوعي موثق وشهادة انطباعية',
      'طلب التحقق من مصدر مستقل عند الشك',
    ],
    appropriatePerformanceExamples: [
      'يتحقق من ترخيص الجهة الموصى بها بدل الاكتفاء بحماس الأصدقاء في daily_05.',
    ],
    insufficientEvidenceExamples: [
      'موقف لا يعرض مصادر متعددة أو لا يتيح التشكيك في موثوقية المصدر.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'وجود معلومات واردة من مصادر مختلفة الموثوقية أو ذات مصالح متعارضة.',
    rubricRef: 'RUBRIC-CT-02',
    interpretationLimits: 'معظم السيناريوهات الحالية لا تختبر مقارنة مصادر متعددة صراحةً.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CT-03': {
    id: 'CT-03',
    skillId: 'critical_thinking',
    arabicName: 'اكتشاف الافتراضات',
    englishName: 'Assumption Detection',
    operationalDefinition:
      'التعرف على المقدمات الضمنية غير المعلنة التي يعتمد عليها ادعاء أو خطة قبل قبولها.',
    observableBehaviors: [
      'استخراج الافتراض غير المعلن خلف التوقع الرقمي أو السلوكي',
      'التفرقة بين الواقعة الثابتة والتأويل الشخصي',
      'فحص صلاحية الافتراض في سياق الموقف',
    ],
    appropriatePerformanceExamples: [
      'يرصد افتراض أن زيادة ساعات العمل ترفع الإنتاج الإبداعي خطيًا في ex_assumption_01.',
    ],
    insufficientEvidenceExamples: [
      'استخدام عبارة عامة دون تسمية الافتراض الضمني الفعلي.',
    ],
    suitableActivityTypes: ['lab_exercise', 'written_justification', 'scenario_simulation', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود عبارة أو موقف يبني نتيجته على افتراض مخفي غير مصرح به.',
    rubricRef: 'RUBRIC-CT-03',
    interpretationLimits: 'اختيار إجابة صحيحة في MCQ يثبت تعرفًا جزئيًا ولا يثبت القدرة التلقائية على التوليد.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CT-04': {
    id: 'CT-04',
    skillId: 'critical_thinking',
    arabicName: 'اكتشاف المغالطات',
    englishName: 'Fallacy Recognition',
    operationalDefinition:
      'تحديد الخلل البنيوي في الحجة (مثل الثنائية الزائفة، انحياز البقاء، رجل القش، أو التكلفة الغارقة).',
    observableBehaviors: [
      'تسمية الخلل المنطقي أو الانحياز بصورة صحيحة',
      'شرح سبب ضعف الحجة رغم بلاغتها الظاهرية',
      'رفض الحصر القسري في خيارين متطرفين',
    ],
    appropriatePerformanceExamples: [
      'يشخص الثنائية الزائفة ورجل القش في ex_fallacy_01 وانحياز البقاء في ex_arg_01.',
    ],
    insufficientEvidenceExamples: [
      'الاعتماد على لعبة impulse_radar؛ فهي ترصد مخالفة قاعدة لا مغالطات حجاجية مركبة.',
    ],
    suitableActivityTypes: ['lab_exercise', 'written_justification', 'learning_activity_check', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود حجة أو تصريح يتضمن مغالطة منطقية أو انحيازًا واضح البنية.',
    rubricRef: 'RUBRIC-CT-04',
    interpretationLimits: 'لا يشمل حفظ أسماء المغالطات اللاتينية كمعيار وحيد؛ العبرة بشرح الخلل.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CT-05': {
    id: 'CT-05',
    skillId: 'critical_thinking',
    arabicName: 'البحث عن الأدلة المضادة',
    englishName: 'Counterevidence Seeking',
    operationalDefinition:
      'المبادرة إلى فحص الفرضية المناقضة أو الحالات الفاشلة غير المرئية لتجنب انحياز التأكيد.',
    observableBehaviors: [
      'السؤال عن «المقام الصامت» أو الحالات التي لم تنجح',
      'اختبار ماذا قد يُثبت خطأ القرار الأولي (تشريح الفشل المسبق)',
      'النظر بجدية إلى الرواية المضادة قبل الجزم',
    ],
    appropriatePerformanceExamples: [
      'يشير إلى عشرات الآلاف الذين تركوا الجامعة وفشلوا في ex_arg_01.',
      'يطرح سؤال «لو فشل المشروع بعد 6 أشهر فما السبب؟» في strat_05.',
    ],
    insufficientEvidenceExamples: [
      'غياب أي خيار أو مطالبة تسمح باختبار الرواية المضادة.',
    ],
    suitableActivityTypes: ['written_justification', 'scenario_simulation', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'موقف يشجع ظاهريًا على التسرع في تأكيد فرضية واحدة مع وجود مؤشرات قابلة للفحص المضاد.',
    rubricRef: 'RUBRIC-CT-05',
    interpretationLimits: 'لا تتوفر في السيناريوهات الحالية أداة مستقلة لقياس البحث التلقائي الحر عن دليل مضاد.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },

  // === Alternative Generation (alternative_generation) ===
  'AG-01': {
    id: 'AG-01',
    skillId: 'alternative_generation',
    arabicName: 'تنوع البدائل',
    englishName: 'Option Diversity',
    operationalDefinition:
      'طرح أو اختيار مسارات حل مختلفة النوع والآلية تتجاوز تكرار نفس الحل بتغييرات سطحية.',
    observableBehaviors: [
      'توليد أكثر من مسار نوعي مختلف لحل المشكلة',
      'تجاوز الخيارات الحادة الجاهزة إلى حلول مرحلية أو هجينة',
    ],
    appropriatePerformanceExamples: [
      'كتابة بديلين مختلفين فعليًا (تأجيل مشروط vs. تجربة محدودة vs. إعادة هيكلة الدفع).',
    ],
    insufficientEvidenceExamples: [
      'مجرد اختيار بديل وسط من قائمة جاهزة في سيناريو MCQ (دليل غير مباشر فقط).',
    ],
    suitableActivityTypes: ['written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'يتطلب مساحة استجابة مفتوحة تتيح للمستخدم إنتاج بدائل متعددة بنفسه.',
    rubricRef: 'RUBRIC-AG-01',
    interpretationLimits: 'المحتوى الحالي القائم على الاختيار المتعدد لا يقيس التوليد الحر مباشرةً.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'AG-02': {
    id: 'AG-02',
    skillId: 'alternative_generation',
    arabicName: 'إعادة صياغة المشكلة',
    englishName: 'Reframing',
    operationalDefinition:
      'تحويل زاوية النظر إلى المعضلة من إطارها الجامد إلى صياغة جديدة تكشف مساحة حلول أوسع.',
    observableBehaviors: [
      'فصل الحاجة الجوهرية عن الحل التقليدي المقترح',
      'تحويل الخلاف الشخصي أو الصفري إلى مشكلة تصميم أو جدولة',
    ],
    appropriatePerformanceExamples: [
      'تحويل أزمة تأخر الموظف الفردي إلى مراجعة نظام الساعات المحورية للفريق.',
      'إعادة صياغة تفاوض السعر إلى تفاوض على جدولة التدفق النقدي.',
    ],
    insufficientEvidenceExamples: [
      'قبول الصياغة الأولية للمشكلة كما وردت في السؤال.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'موقف مصاغ بثنائية ضيقة أو عرض مضلل يسمح بإعادة تعريفه.',
    rubricRef: 'RUBRIC-AG-02',
    interpretationLimits: 'في الاختيار من متعدد يُعد التعرف على إعادة الصياغة أضعف من إنتاجها ذاتيًا.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'AG-03': {
    id: 'AG-03',
    skillId: 'alternative_generation',
    arabicName: 'التعامل مع القيود',
    englishName: 'Constraint Navigation',
    operationalDefinition:
      'بناء حل عملي يحترم القيود الحقيقية (الزمن، الميزانية، الجودة، السيولة) دون كسر العتبة الوظيفية.',
    observableBehaviors: [
      'التمييز بين القيد الصلب والقيد القابل للتفاوض',
      'ابتكار حل يعمل ضمن سقف الموارد المتاح',
    ],
    appropriatePerformanceExamples: [
      'هيكلة دفعة 60 ألفًا الآن و40 ألفًا الربع القادم ضمن قيد التدفق النقدي في ex_alternative_01.',
    ],
    insufficientEvidenceExamples: [
      'اقتراح حل يتجاهل الميزانية أو يضحي بالجودة الأساسية.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'lab_exercise', 'written_justification', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود قيد واضح واحد على الأقل يتعارض ظاهريًا مع الهدف المطلوب.',
    rubricRef: 'RUBRIC-AG-03',
    interpretationLimits: 'لا يقيس الكفاءة المالية أو التعاقدية المتخصصة خارج نطاق المحاكاة.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'AG-04': {
    id: 'AG-04',
    skillId: 'alternative_generation',
    arabicName: 'مقارنة البدائل',
    englishName: 'Alternative Comparison',
    operationalDefinition:
      'موازنة البدائل المتاحة وفق معايير واضحة (التكلفة، العائد، المخاطر، الأثر، وتكلفة الفرصة البديلة).',
    observableBehaviors: [
      'ذكر مقايضة واحدة على الأقل بين خيارين متنافسين',
      'تبرير تفضيل بديل على آخر بمعيار صريح',
    ],
    appropriatePerformanceExamples: [
      'مقارنة خيار التدرج مقابل الإطلاق الكامل من زاوية الوقت والمخاطر في التبرير المكتوب.',
    ],
    insufficientEvidenceExamples: [
      'وصف بديل واحد فقط بأنه «الأفضل» دون مقارنة.',
    ],
    suitableActivityTypes: ['written_justification', 'scenario_simulation', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود بديلين متنافسين على الأقل تتفاوت مكاسبهما ومخاطرهما.',
    rubricRef: 'RUBRIC-AG-04',
    interpretationLimits: 'التقارير الحالية لا تسجل مقارنة المستخدم للبدائل المرفوضة ما لم يكتبها في التبرير.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'AG-05': {
    id: 'AG-05',
    skillId: 'alternative_generation',
    arabicName: 'التركيب الإبداعي للحلول',
    englishName: 'Creative Synthesis',
    operationalDefinition:
      'دمج عناصر من مسارين مختلفين أو أكثر لتكوين حل ثالث مركّب يحقق أكثر من هدف في آنٍ واحد.',
    observableBehaviors: [
      'الجمع بين مزايا خيارين مع تقليل عيوب كل منهما',
      'إنتاج حل غير مذكور حرفيًا في الخيارات المطروحة',
    ],
    appropriatePerformanceExamples: [
      'إطلاق النواة الأساسية السليمة مع تأجيل الميزة الفرعية في prof_02 (عند كتابتها ذاتيًا).',
    ],
    insufficientEvidenceExamples: [
      'اختيار خيار هجين جاهز من قائمة دون صياغة آليته أو دمجه.',
    ],
    suitableActivityTypes: ['written_justification', 'real_world_review', 'initial_assessment'],
    measurementOpportunityConditions:
      'يتطلب نشاطًا مفتوحًا أو مشروع قرار يتيح تركيب عناصر مختلفة بحرية.',
    rubricRef: 'RUBRIC-AG-05',
    interpretationLimits: 'غير مغطى مباشرة في السيناريوهات الحالية القائمة على الاختيار المتعدد.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },

  // === Consequence Foresight (consequence_foresight) ===
  'CF-01': {
    id: 'CF-01',
    skillId: 'consequence_foresight',
    arabicName: 'النتائج المباشرة',
    englishName: 'First-Order Consequences',
    operationalDefinition:
      'توقع الأثر الفوري والمباشر للقرار على الأطراف والموارد وجودة التنفيذ في المدى القصير.',
    observableBehaviors: [
      'تحديد النتيجة القريبة المتوقعة للخيار المختار',
      'رصد التكلفة الفورية أو الأثر التشغيلي المباشر',
    ],
    appropriatePerformanceExamples: [
      'إدراك أثر إلغاء ميزة فرعية على جدول الإطلاق القريب.',
    ],
    insufficientEvidenceExamples: [
      'الحديث عن «الخير» أو «النجاح» دون تسمية أثر مباشر ملموس.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'توفر قرار له آثار تشغيلية أو مالية أو إنسانية مباشرة قابلة للتحديد.',
    rubricRef: 'RUBRIC-CF-01',
    interpretationLimits: 'لا يضمن التنبؤ الفعلي بالأحداث الواقعية الخارجة عن المعطيات.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CF-02': {
    id: 'CF-02',
    skillId: 'consequence_foresight',
    arabicName: 'النتائج غير المباشرة',
    englishName: 'Second-Order Consequences',
    operationalDefinition:
      'تتبع ردود الفعل والتداعيات اللاحقة من الدرجة الثانية والثالثة بعد تحقق الأثر المباشر.',
    observableBehaviors: [
      'طرح سؤال «ثم ماذا بعد؟» لتوقع الأثر الارتدادي',
      'إدراك تغيّر حوافز وسلوك الآخرين بعد تنفيذ القرار',
    ],
    appropriatePerformanceExamples: [
      'توقع تضاعف تأخر الأهالي بعد تحويل الحرج الاجتماعي إلى غرامة مالية زهيدة في ex_second_01.',
    ],
    insufficientEvidenceExamples: [
      'ذكر النتيجة المباشرة الأولى فقط دون رصد أي حلقة ارتدادية.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'lab_exercise', 'written_justification', 'initial_assessment'],
    measurementOpportunityConditions:
      'موقف تنطوي فيه الاستجابة المباشرة على أثر ارتدادي معاكس أو تغير في الحوافز.',
    rubricRef: 'RUBRIC-CF-02',
    interpretationLimits: 'يعكس منطق التفكير الارتدادي في الحالة، لا دقة التنبؤ المستقبلي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CF-03': {
    id: 'CF-03',
    skillId: 'consequence_foresight',
    arabicName: 'تحديد المخاطر',
    englishName: 'Risk Identification',
    operationalDefinition:
      'رصد نقاط الهشاشة والمخاطر غير المتماثلة وتقدير احتمالية وقوعها وحجم أثرها المحتمل.',
    observableBehaviors: [
      'تسمية خطر جوهري قد يهدد القرار',
      'التمييز بين الخطر القابل للاحتواء والخطر الكارثي غير المتماثل',
    ],
    appropriatePerformanceExamples: [
      'كشف خطر تعطل سلسلة الإمداد عند الاعتماد على مورد وحيد في strat_04.',
    ],
    insufficientEvidenceExamples: [
      'عبارات تحذير عامة مثل «الموضوع فيه مخاطرة» دون تحديد مصدر الخطر أو أثره.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'lab_exercise', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود قرار يحمل عدم تماثل بين مكسب صغير وخسارة محتملة كبيرة.',
    rubricRef: 'RUBRIC-CF-03',
    interpretationLimits: 'لا يمثل تحليل مخاطر مالي أو هندسي معتمد.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CF-04': {
    id: 'CF-04',
    skillId: 'consequence_foresight',
    arabicName: 'إدراك عدم اليقين',
    englishName: 'Uncertainty Awareness',
    operationalDefinition:
      'الاعتراف بحدود المعرفة الحالية والتفكير بدرجات الاحتمال لا بيقين مطلق.',
    observableBehaviors: [
      'التعبير عن التقدير كاحتمال قابل للتحديث لا كحقيقة حتمية',
      'تحديد ما لا نعرفه بعد وكيف نتحوط له',
    ],
    appropriatePerformanceExamples: [
      'اختيار خطوة تجريبية قابلة للانعكاس عند توفر 65% من البيانات في strat_03.',
    ],
    insufficientEvidenceExamples: [
      'إطلاق جزم مطلق («سيحدث قطعًا») في بيئة ناقصة المعلومات.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'learning_activity_check', 'initial_assessment'],
    measurementOpportunityConditions:
      'موقف تتسم معطياته بنقص صريح أو احتمالات غير مؤكدة.',
    rubricRef: 'RUBRIC-CF-04',
    interpretationLimits: 'لا يقيس المعايرة الإحصائية الفعلية للتوقعات الرقمية.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'CF-05': {
    id: 'CF-05',
    skillId: 'consequence_foresight',
    arabicName: 'الموازنة الزمنية',
    englishName: 'Temporal Trade-offs',
    operationalDefinition:
      'موازنة المكسب والتكلفة بين المدى القصير والمتوسط والبعيد دون ترحيل الكلفة بلا وعي.',
    observableBehaviors: [
      'مقارنة الراحة اللحظية بالأثر بعد أشهر أو سنوات',
      'قبول تكلفة قصيرة مبررة لحماية الاستدامة البعيدة',
    ],
    appropriatePerformanceExamples: [
      'تفضيل الحماية طويلة الأمد في قرار حرب الأسعار في strat_01 بدل الخفض المدمر للسيولة.',
    ],
    insufficientEvidenceExamples: [
      'قرار لا يشتمل على أي مفاضلة بين أفقين زمنيين مختلفين.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'موقف يتعارض فيه المكسب القريب مع الاستدامة بعيدة المدى.',
    rubricRef: 'RUBRIC-CF-05',
    interpretationLimits: 'تفضيل الأفق القريب قد يكون مبررًا في أزمات البقاء القصوى؛ يجب قراءته ضمن السياق.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },

  // === Stakeholder Empathy (stakeholder_empathy) ===
  'SE-01': {
    id: 'SE-01',
    skillId: 'stakeholder_empathy',
    arabicName: 'تحديد الأطراف',
    englishName: 'Stakeholder Identification',
    operationalDefinition:
      'رصد جميع الأطراف المتأثرة أو المؤثرة في القرار بما فيها الأطراف غير الحاضرة في النقاش.',
    observableBehaviors: [
      'تسمية الأطراف المباشرة وغير المباشرة',
      'تذكّر طرف غائب عند تقييم القرار',
    ],
    appropriatePerformanceExamples: [
      'مراعاة العميل الغائب والفريق الهندسي والمديرة المالية معًا في stakeholder_matrix.',
    ],
    insufficientEvidenceExamples: [
      'نشاط لا يضم سوى طرف واحد واضح ومباشر.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'microgame_indirect', 'written_justification', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود ثلاثة أطراف على الأقل أو طرف غير حاضر يتأثر بالقرار.',
    rubricRef: 'RUBRIC-SE-01',
    interpretationLimits: 'الألعاب تعتمد على حفظ شبكة جاهزة لا اكتشاف أطراف مجهولة في الواقع.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'SE-02': {
    id: 'SE-02',
    skillId: 'stakeholder_empathy',
    arabicName: 'فهم وجهات النظر',
    englishName: 'Perspective Taking',
    operationalDefinition:
      'تفسير موقف الطرف الآخر ودوافعه ومخاوفه من زاويته دون إسقاط أحكام أخلاقية متسرعة.',
    observableBehaviors: [
      'استبدال اتهام «الكسل/العناد» بتفسير منطقي لدافع الطرف',
      'الاستماع لرواية الطرف قبل إصدار حكم',
    ],
    appropriatePerformanceExamples: [
      'تشخيص خوف الموظفين القدامى من فقدان المكانة والأمان الوظيفي في ex_persp_01.',
      'عقد جلسة فردية مع طارق قبل توجيه الإنذار في prof_01.',
    ],
    insufficientEvidenceExamples: [
      'وصف الطرف الآخر بنوايا سلبية دون دليل.',
    ],
    suitableActivityTypes: ['lab_exercise', 'scenario_simulation', 'written_justification', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود سلوك مقاوم أو خلاف يحتمل أكثر من تفسير للدافع الإنساني.',
    rubricRef: 'RUBRIC-SE-02',
    interpretationLimits: 'لا يقيس التعاطف العاطفي السريري أو جودة العلاقات الواقعية.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'SE-03': {
    id: 'SE-03',
    skillId: 'stakeholder_empathy',
    arabicName: 'فهم المصالح',
    englishName: 'Interest Recognition',
    operationalDefinition:
      'التمييز بين «الموقف المعلن» للطرف و«مصلحته أو قيده الحقيقي» خلف ذلك الموقف.',
    observableBehaviors: [
      'استخلاص الخط الأحمر أو المصلحة الأساسية غير المعلنة',
      'تمييز الحاجة الجوهرية عن الطلب اللفظي المتشدد',
    ],
    appropriatePerformanceExamples: [
      'إدراك أن المورد يتمسك بالسعر المرجعي لا بالتدفق النقدي الفوري في ex_alternative_01.',
    ],
    insufficientEvidenceExamples: [
      'الاكتفاء بتكرار المطلب المعلن حرفيًا.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'lab_exercise', 'microgame_indirect', 'written_justification'],
    measurementOpportunityConditions:
      'موقف تفاوضي أو إنساني توجد فيه فجوة بين الموقف المعلن والمصلحة الفعلية.',
    rubricRef: 'RUBRIC-SE-03',
    interpretationLimits: 'مقيد بالسياقات المكتوبة؛ قد تختلف قراءة النبرة في التواصل الواقعي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'SE-04': {
    id: 'SE-04',
    skillId: 'stakeholder_empathy',
    arabicName: 'إدراك الآثار على الأطراف',
    englishName: 'Impact Awareness',
    operationalDefinition:
      'تقدير كيف سيؤثر القرار فعليًا على ثقة ومكانة وعبء عمل كل طرف وتوقع ردة فعله.',
    observableBehaviors: [
      'توقع ردة فعل دفاعية أو تعاونية نتيجة القرار',
      'مراعاة العدالة الظاهرية والشعور بالإنصاف بين الأطراف',
    ],
    appropriatePerformanceExamples: [
      'تجنب منح استثناء سري قد يضعف عدالة الفريق ويثير الاستياء في prof_01.',
    ],
    insufficientEvidenceExamples: [
      'تحليل القرار من منظور مالي/تقني فقط دون ذكر أثره على الأشخاص.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'وجود قرار يحمل تبعات متفاوتة على الثقة أو العدالة أو الأعباء بين الأطراف.',
    rubricRef: 'RUBRIC-SE-04',
    interpretationLimits: 'يرصد الوعي النظري بالأثر داخل المحاكاة، لا التصرف التلقائي تحت الضغط الحي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'SE-05': {
    id: 'SE-05',
    skillId: 'stakeholder_empathy',
    arabicName: 'التوفيق بين المصالح',
    englishName: 'Interest Reconciliation',
    operationalDefinition:
      'تصميم صيغة عادلة ومتوازنة تحترم القيود الأساسية لمختلف الأطراف دون كسر مصالحهم الجوهرية.',
    observableBehaviors: [
      'اقتراح صيغة ربح مشترك أو تنازل متوازن شفاف',
      'الجمع بين تلبية الهدف التشغيلي وحفظ خط أحمر إنساني',
    ],
    appropriatePerformanceExamples: [
      'إقرار نظام الساعات المحورية العادل للفريق كله في prof_01_b1.',
      'ربط عوائد الشراكة بتمويل المستودعات في prof_03.',
    ],
    insufficientEvidenceExamples: [
      'إرضاء طرف واحد بتجاهل كامل لمصالح الآخرين.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'real_world_review', 'initial_assessment'],
    measurementOpportunityConditions:
      'وجود تعارض مصالح حقيقي قابل لصياغة حل غير صفري.',
    rubricRef: 'RUBRIC-SE-05',
    interpretationLimits: 'في بعض المعضلات الحقيقية لا يوجد حل يرضي جميع الأطراف؛ يُقيّم التوازن لا الإرضاء.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },

  // === Cognitive Flexibility (cognitive_flexibility) ===
  'FL-01': {
    id: 'FL-01',
    skillId: 'cognitive_flexibility',
    arabicName: 'تحديث المعتقدات والاستنتاجات',
    englishName: 'Belief Updating',
    operationalDefinition:
      'تعديل التقييم الأولي بمرونة عندما تظهر معلومة جديدة أو دليل موثوق يناقض الافتراض السابق.',
    observableBehaviors: [
      'مراجعة الحكم السابق فور ظهور معطى متناقض',
      'التحرر من الدفاع عن الانطباع الأول لمجرد أنه اختيار سابق',
    ],
    appropriatePerformanceExamples: [
      'تغيير الموقف تجاه الموظف المتأخر بعد ظهور دليل العمل الليلي في prof_01.',
    ],
    insufficientEvidenceExamples: [
      'نشاط ذو مرحلة واحدة لا يقدم معلومات جديدة بعد اختيار أولي.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'وجود مرحلة ثانية تقدم معلومة مغايرة للتوقع الأولي للمستخدم.',
    rubricRef: 'RUBRIC-FL-01',
    interpretationLimits: 'لا ينبغي الخلط بين التحديث المستند لدليل وبين التذبذب بلا معيار.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'FL-02': {
    id: 'FL-02',
    skillId: 'cognitive_flexibility',
    arabicName: 'تغيير الاستراتيجية',
    englishName: 'Strategy Switching',
    operationalDefinition:
      'الانتقال إلى أسلوب معالجة مختلف عندما يثبت أن الأسلوب الحالي غير فعال أو متعثر.',
    observableBehaviors: [
      'التخلي عن المسار الخاسر رغم التكلفة الغارقة',
      'اختيار استراتيجية بديلة أكثر ملاءمة للمعطيات المستجدة',
    ],
    appropriatePerformanceExamples: [
      'إيقاف الإصلاحات المتتالية للسيارة المتهالكة في daily_02 عند تبين أن تكلفتها تفوق البديل.',
    ],
    insufficientEvidenceExamples: [
      'استخدام نفس الأسلوب في موقف لم يتعرض لأي تعثر أو متغير جديد.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'موقف يُظهر فيه المسار الأول تكلفة متصاعدة أو عائدًا متناقصًا.',
    rubricRef: 'RUBRIC-FL-02',
    interpretationLimits: 'يحتاج أكثر من قرار متتابع لإثبات القدرة على التبديل الاستراتيجي.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'FL-03': {
    id: 'FL-03',
    skillId: 'cognitive_flexibility',
    arabicName: 'التعامل مع الغموض',
    englishName: 'Ambiguity Tolerance',
    operationalDefinition:
      'التصرف المنهجي المتزن في ظل نقص المعلومات وعدم اليقين دون شلل تحليلي أو اندفاع عشوائي.',
    observableBehaviors: [
      'قبول قرار قابل للتعديل رغم عدم اكتمال البيانات بنسبة 100%',
      'تجنب انتظار يقين مستحيل عند ضيق نافذة الفرصة',
    ],
    appropriatePerformanceExamples: [
      'التحرك بـ65% من البيانات عبر عقد قابل للانعكاس في strat_03.',
    ],
    insufficientEvidenceExamples: [
      'موقف مكتمل المعطيات لا يحتوي على أي غموض أو نقص معلومات.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'initial_assessment', 'real_world_review'],
    measurementOpportunityConditions:
      'موقف ببيانات ناقصة متعمدة ونافذة زمنية للقرار.',
    rubricRef: 'RUBRIC-FL-03',
    interpretationLimits: 'لا يقيس سمة القلق الشخصي أو التحمل النفسي للغموض في الحياة اليومية.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'FL-04': {
    id: 'FL-04',
    skillId: 'cognitive_flexibility',
    arabicName: 'تصحيح الأخطاء',
    englishName: 'Error Correction',
    operationalDefinition:
      'الاعتراف بالخطأ أو التسرع السابق واتخاذ خطوة إصلاحية واضحة بدل التبرير الدفاعي.',
    observableBehaviors: [
      'الإقرار بتداعيات قرار سابق غير موفق',
      'اختيار إجراء تصحيحي يعالج أصل الخطأ لا تعويضه شكليًا',
    ],
    appropriatePerformanceExamples: [
      'الاعتراف بالتسرع في جلسة خاصة مع طارق وتحويل الإنذار إلى نظام مرن في prof_01_a1.',
    ],
    insufficientEvidenceExamples: [
      'مسار لم يقع فيه خطأ أولي يتطلب مراجعة وتصحيحًا.',
    ],
    suitableActivityTypes: ['scenario_simulation', 'written_justification', 'real_world_review'],
    measurementOpportunityConditions:
      'يتوفر فقط عندما يدخل المستخدم فرعًا يكشف خطأً أو تسرعًا في قرار سابق.',
    rubricRef: 'RUBRIC-FL-04',
    interpretationLimits: 'مرتبط بدخول فرع التصحيح (مثل فرع A في prof_01)؛ قد لا يُقاس لمن اختار المسار الأمثل من البداية.',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
  'FL-05': {
    id: 'FL-05',
    skillId: 'cognitive_flexibility',
    arabicName: 'إعادة التخطيط التكيفي',
    englishName: 'Adaptive Replanning',
    operationalDefinition:
      'تعديل الخطة والجداول والمعايير بشكل منظم عند تغير البيئة دون التخلي عن الهدف الأسمى.',
    observableBehaviors: [
      'تحديث مراحل التنفيذ أو الأولويات استجابةً لقيد طارئ',
      'تضمين نقاط مراجعة وشروط خروج مرنة في الخطة الجديدة',
    ],
    appropriatePerformanceExamples: [
      'إعادة جدولة التنسيق والمخرجات ضمن لائحة مرنة موثقة بعد تغير الظروف.',
    ],
    insufficientEvidenceExamples: [
      'اقتراح شعار عام «سنكون مرنين» دون خطة معدلة قابلة للتنفيذ.',
    ],
    suitableActivityTypes: ['written_justification', 'scenario_simulation', 'real_world_review', 'initial_assessment'],
    measurementOpportunityConditions:
      'موقف يطرأ فيه متغير خارجي يبطل الخطة الأولى ويستلزم إعادة بناء المسار.',
    rubricRef: 'RUBRIC-FL-05',
    interpretationLimits: 'لا تغطي التمارين العشرة الحالية بمختبر التفكير مهارة المرونة المعرفية إطلاقًا (فجوة موثقة).',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
  },
} as const;

export type PerformanceConceptId =
  | 'knowledge'
  | 'understanding'
  | 'application'
  | 'performance'
  | 'mastery'
  | 'transfer';

export interface PerformanceConceptDefinition {
  id: PerformanceConceptId;
  englishName: string;
  arabicName: string;
  definition: string;
  whatItIsNot: string;
  validEvidenceExamples: readonly string[];
}

export const PERFORMANCE_DOMAIN_CONCEPTS: Readonly<
  Record<PerformanceConceptId, PerformanceConceptDefinition>
> = {
  knowledge: {
    id: 'knowledge',
    englishName: 'Knowledge',
    arabicName: 'المعرفة',
    definition: 'استدعاء مفهوم أو مصطلح أو قاعدة سبق عرضها في درس أو شرح.',
    whatItIsNot: 'إكمال قراءة الدرس لا يعني الفهم العميق ولا يثبت الإتقان أو القدرة على التطبيق.',
    validEvidenceExamples: ['الإجابة الصحيحة على سؤال تحقق مفاهيمي بعد درس أكاديمي.'],
  },
  understanding: {
    id: 'understanding',
    englishName: 'Understanding',
    arabicName: 'الفهم',
    definition: 'تفسير المفهوم وشرح سببه والتمييز بين أمثلته الصحيحة والخاطئة.',
    whatItIsNot: 'لا يعني بالضرورة قدرة المستخدم على استدعائه تلقائيًا داخل موقف غامض.',
    validEvidenceExamples: ['شرح سبب المغالطة في تمرين أو التمييز بين عرض المشكلة وسببها الجذري.'],
  },
  application: {
    id: 'application',
    englishName: 'Application',
    arabicName: 'التطبيق',
    definition: 'استخدام المفهوم أو الأداة المعرفية عمليًا لمعالجة موقف جديد أو معضلة محاكاة.',
    whatItIsNot: 'اختيار بديل جاهز في MCQ يُعد تعرفًا جزئيًا ولا يعادل إنتاجه بحرية في موقف مفتوح.',
    validEvidenceExamples: ['كتابة تبرير يطبّق تحليل السبب الجذري على معضلة جديدة دون تلميح.'],
  },
  performance: {
    id: 'performance',
    englishName: 'Performance',
    arabicName: 'الأداء اللحظي',
    definition: 'النتيجة المرصودة في نشاط أو جولة واحدة ضمن ظروفها الخاصة (الوقت، المساعدة، الصعوبة).',
    whatItIsNot: 'الأداء في نشاط واحد لا يُثبت قدرة معرفية مستقرة، ونقاط XP لا تمثل أداءً معرفيًا.',
    validEvidenceExamples: ['درجة جلسة سيناريو واحدة أو دقة جولة واحدة من التمرين السريع.'],
  },
  mastery: {
    id: 'mastery',
    englishName: 'Mastery',
    arabicName: 'الإتقان',
    definition: 'اتساق التطبيق المستقل لمهارة أو مؤشر عبر أنشطة متعددة ومتنوعة ومستويات صعوبة مختلفة مع الزمن.',
    whatItIsNot: 'لا يُمنح الإتقان من درس مكتمل، أو عدد أدلة مجرد، أو مستوى XP التحفيزي.',
    validEvidenceExamples: ['أدلة مستقلة متكررة وعالية الاتساق عبر عوالم وسيناريوهات مختلفة دون مساعدة.'],
  },
  transfer: {
    id: 'transfer',
    englishName: 'Transfer',
    arabicName: 'انتقال أثر التعلم',
    definition: 'استخدام المهارة بنجاح في سياق حياتي أو مهني مختلف عن سياق التدريب الأصلي (خصوصًا في مراجعة قرار واقعي).',
    whatItIsNot: 'تكرار نفس السيناريو أو التمرين بنجاح لا يُثبت انتقال التعلم إلى الواقع.',
    validEvidenceExamples: ['توثيق تطبيق المبدأ في مراجعة قرار واقعي لاحق (real_world_review).'],
  },
} as const;

export type EvidenceQualityFactorId =
  | 'relevance'
  | 'specificity'
  | 'independence'
  | 'diversity'
  | 'recency'
  | 'task_difficulty'
  | 'assistance'
  | 'repeat_attempt'
  | 'evidence_completeness';

export interface EvidenceQualityFactorDefinition {
  id: EvidenceQualityFactorId;
  englishName: string;
  arabicName: string;
  operationalDefinition: string;
  example: string;
}

/**
 * Qualitative evidence-quality factors (no final numeric weights assigned yet; deferred to Order 07).
 */
export const EVIDENCE_QUALITY_FACTORS: Readonly<
  Record<EvidenceQualityFactorId, EvidenceQualityFactorDefinition>
> = {
  relevance: {
    id: 'relevance',
    englishName: 'Relevance',
    arabicName: 'الصلة المباشرة',
    operationalDefinition: 'مدى تطابق السلوك المطلوب في النشاط مع المؤشر المعرفي المراد تقييمه.',
    example: 'تمرين اكتشاف الافتراضات ذو صلة مباشرة بـ CT-03، بخلاف زمن النقر في لعبة سرعة.',
  },
  specificity: {
    id: 'specificity',
    englishName: 'Specificity',
    arabicName: 'التخصيص',
    operationalDefinition: 'قدرة الدليل على عزل مؤشر بعينه بدل إصدار درجة عريضة لجميع المهارات الست.',
    example: 'تحديث score لكل المهارات الست من خيار واحد يضعف التخصيص (broad_rubric_estimate).',
  },
  independence: {
    id: 'independence',
    englishName: 'Independence',
    arabicName: 'الاستقلالية',
    operationalDefinition: 'مدى إنجاز الأداء دون تلميح أو كشف مسبق للحل أو مساعدة خارجية.',
    example: 'أداء في محاولة أولى بلا تلميح أقوى من أداء بعد قراءة التفسير.',
  },
  diversity: {
    id: 'diversity',
    englishName: 'Diversity',
    arabicName: 'التنوع',
    operationalDefinition: 'تنوع السياقات والعوالم وأشكال المهام التي ظهر فيها المؤشر نفسه.',
    example: 'ملاحظة SE-02 في سيناريو عائلي ومهني وتمرين نصي أقوى من تكرار prof_01 ثلاث مرات.',
  },
  recency: {
    id: 'recency',
    englishName: 'Recency',
    arabicName: 'الحداثة',
    operationalDefinition: 'القرب الزمني للدليل من الحالة الحالية دون محو التاريخ السابق.',
    example: 'دليل حديث بعد فترة تدريب يعكس المسار الحالي أكثر من محاولة أولية قديمة.',
  },
  task_difficulty: {
    id: 'task_difficulty',
    englishName: 'Task Difficulty',
    arabicName: 'صعوبة المهمة',
    operationalDefinition: 'درجة تعقيد الموقف وعدد المتغيرات والقيود المتعارضة في النشاط.',
    example: 'اتخاذ قرار متوازن في معضلة صعوبة 4–5 يحمل دلالة أعمق من موقف صعوبة 1.',
  },
  assistance: {
    id: 'assistance',
    englishName: 'Assistance',
    arabicName: 'طلب المساعدة / التلميح',
    operationalDefinition: 'ما إذا كان المستخدم حصل على تلميح أو إرشاد لحل المهمة (وليس طلب بيانات إضافية عن الموقف).',
    example: 'طلب سجل الخوادم في prof_01 هو استقصاء إيجابي، وليس طلب مساعدة أو غشًا؛ ولا يُعاقَب المستخدم على المساعدة.',
  },
  repeat_attempt: {
    id: 'repeat_attempt',
    englishName: 'Repeat Attempt',
    arabicName: 'تكرار المحاولة',
    operationalDefinition: 'التمييز بين المحاولة الأولى وإعادة نفس النشاط بعد معرفة الحل أو التغذية الراجعة.',
    example: 'إعادة prof_01 بعد رؤية التقرير تقيس التذكر لا الأداء المستقل الأول.',
  },
  evidence_completeness: {
    id: 'evidence_completeness',
    englishName: 'Evidence Completeness',
    arabicName: 'اكتمال الدليل',
    operationalDefinition: 'توفر سياق النشاط، والإصدار، والقرار، والتوقيت، وشروط القياس داخل السجل.',
    example: 'سجل تاريخي مجهول المحتوى (legacy_unverified) ناقص الاكتمال مقارنة بسجل موثق.',
  },
} as const;

export interface CognitiveOverlapNote {
  pair: readonly [CognitiveSkillId, CognitiveSkillId];
  indicatorPair: readonly [CognitiveIndicatorId, CognitiveIndicatorId];
  boundaryRule: string;
  sharedEvidenceRule: string;
}

/**
 * Documents closely related skill/indicator boundaries and prevents double-counting
 * a single response as independent evidence across multiple skills.
 */
export const COGNITIVE_OVERLAP_NOTES: readonly CognitiveOverlapNote[] = [
  {
    pair: ['logical_analysis', 'critical_thinking'],
    indicatorPair: ['LA-02', 'CT-01'],
    boundaryRule:
      'يركز LA-02 على سلامة الربط السببي داخل البنية، بينما يركز CT-01 على فحص كفاية وجودة الأدلة المساندة للادعاء.',
    sharedEvidenceRule:
      'تُحفظ الاستجابة الواحدة بمعرف activityId / decisionId مشترك؛ لا تُعد دليلين مستقلين لمجرد ارتباطها بمؤشرين.',
  },
  {
    pair: ['critical_thinking', 'cognitive_flexibility'],
    indicatorPair: ['CT-05', 'FL-01'],
    boundaryRule:
      'CT-05 هو المبادرة للبحث عن دليل مضاد قبل الحكم، بينما FL-01 هو تعديل الموقف فعليًا بعد ظهور دليل مناقض.',
    sharedEvidenceRule:
      'يُشار إلى نفس القرار كمصدر واحد مع تسجيل أدوار مختلفة للرصد عند إعادة الهندسة في الأمر 07.',
  },
  {
    pair: ['alternative_generation', 'stakeholder_empathy'],
    indicatorPair: ['AG-02', 'SE-05'],
    boundaryRule:
      'AG-02 يعيد تعريف المشكلة لفتح خيارات جديدة عمومًا، بينما SE-05 يوفق تحديدًا بين مصالح أطراف متعارضة.',
    sharedEvidenceRule:
      'تُمنع مضاعفة حساب الجلسة كأدلة مستقلة عند تقدير ثقة المستخدم المعرفية.',
  },
  {
    pair: ['consequence_foresight', 'stakeholder_empathy'],
    indicatorPair: ['CF-02', 'SE-04'],
    boundaryRule:
      'CF-02 يتتبع التداعيات الارتدادية للنظام عبر الزمن، بينما SE-04 يركز على أثر القرار على الثقة والمكانة وردود فعل الأشخاص.',
    sharedEvidenceRule:
      'الاستجابة التي ترصد رد فعل موظف كأثر ارتدادي تبقى دليلًا واحدًا ذا مصدر مشترك.',
  },
  {
    pair: ['logical_analysis', 'alternative_generation'],
    indicatorPair: ['LA-01', 'AG-03'],
    boundaryRule:
      'LA-01 يفكك القيود لفهم المشكلة، بينما AG-03 يوظّف تلك القيود لبناء مسار حل عملي.',
    sharedEvidenceRule:
      'لا يُنسب دليل لـ AG-03 من اختيار MCQ جاهز إلا باعتباره ارتباطًا غير مباشر.',
  },
  {
    pair: ['consequence_foresight', 'cognitive_flexibility'],
    indicatorPair: ['CF-04', 'FL-03'],
    boundaryRule:
      'CF-04 هو الوعي الاحتمالي بحدود المعرفة، بينما FL-03 هو التصرف العملي المتزن داخل الغموض دون شلل أو تسرع.',
    sharedEvidenceRule:
      'عند ظهور الدليل في قرار واحد يُحتفظ بمرجع activityId نفسه كسند وحيد.',
  },
] as const;

export function getIndicatorDefinition(id: CognitiveIndicatorId): CognitiveIndicatorDefinition {
  return COGNITIVE_INDICATOR_REGISTRY[id];
}

export function getIndicatorsForSkill(skillId: CognitiveSkillId): CognitiveIndicatorDefinition[] {
  return INDICATOR_ORDER.map((id) => COGNITIVE_INDICATOR_REGISTRY[id]).filter(
    (entry) => entry.skillId === skillId
  );
}
