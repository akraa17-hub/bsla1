/**
 * Independent Descriptive Rubrics for all 30 Cognitive Indicators (Order 05-A).
 *
 * Each rubric has unique, indicator-specific descriptions for:
 * - NOT_ASSESSED (no suitable opportunity provided)
 * - LEVEL_0 (opportunity provided, behavior absent)
 * - LEVEL_1 (limited / incomplete)
 * - LEVEL_2 (basic appropriate)
 * - LEVEL_3 (coherent & supported)
 * - LEVEL_4 (advanced & context-sensitive)
 *
 * NOTE: Design reference only — NOT a clinically validated rubric.
 * Does NOT convert levels to percentages or modify current scoring formulas.
 */

import { COGNITIVE_FRAMEWORK_VERSION } from './constants';
import { type CognitiveIndicatorId, INDICATOR_ORDER } from './cognitiveIndicators';

export type RubricLevelKey =
  | 'NOT_ASSESSED'
  | 'LEVEL_0'
  | 'LEVEL_1'
  | 'LEVEL_2'
  | 'LEVEL_3'
  | 'LEVEL_4';

export const RUBRIC_LEVEL_ORDER: readonly RubricLevelKey[] = [
  'NOT_ASSESSED',
  'LEVEL_0',
  'LEVEL_1',
  'LEVEL_2',
  'LEVEL_3',
  'LEVEL_4',
] as const;

export interface CognitiveIndicatorRubric {
  rubricId: string;
  indicatorId: CognitiveIndicatorId;
  frameworkVersion: string;
  isClinicallyCalibrated: false;
  levels: Readonly<Record<RubricLevelKey, string>>;
}

export const COGNITIVE_RUBRIC_REGISTRY: Readonly<
  Record<CognitiveIndicatorId, CognitiveIndicatorRubric>
> = {
  'LA-01': {
    rubricId: 'RUBRIC-LA-01',
    indicatorId: 'LA-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يتضمن النشاط موقفًا متعدد العناصر أو قيودًا متداخلة تسمح بملاحظة الهيكلة.',
      LEVEL_0: 'قفز مباشر إلى حل جاهز دون تحديد هدف الموقف أو قيوده أو عناصره الرئيسة.',
      LEVEL_1: 'تسمية جزء واحد من المشكلة (مثل العَرَض الظاهر) مع إغفال بقية القيود المترابطة.',
      LEVEL_2: 'تحديد الهدف الرئيس وبعض القيود الواضحة قبل طرح القرار.',
      LEVEL_3: 'تفكيك الموقف إلى مشكلات فرعية مترابطة مع فصل الهدف عن الوسيلة والقيود.',
      LEVEL_4: 'إعادة بناء خريطة كاملة للموقف تحدد الأولويات والاعتماديات وتكشف العقدة الحاسمة.',
    },
  },
  'LA-02': {
    rubricId: 'RUBRIC-LA-02',
    indicatorId: 'LA-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يعرض النشاط علاقة سبب ونتيجة قابلة للتحليل أو أكثر من تفسير محتمل.',
      LEVEL_0: 'الخلط الصريح بين التزامن أو اللوم الشخصي وبين السبب الحقيقي رغم توفر مؤشرات مخالفة.',
      LEVEL_1: 'ذكر سبب سطحي أو عرض ظاهر دون شرح كيفية ارتباطه بالنتيجة.',
      LEVEL_2: 'تحديد سبب منطقي مباشر للنتيجة مع إغفال السلسلة الأعمق أو الأسباب المتعددة.',
      LEVEL_3: 'التمييز بين العرض والسبب الجذري وتوضيح الرابط السببي بدعم من معطيات الموقف.',
      LEVEL_4: 'تتبع عدة عوامل سببية متفاعلة وتفنيد التفسيرات الزائفة مع اقتراح ما يعالج الجذر.',
    },
  },
  'LA-03': {
    rubricId: 'RUBRIC-LA-03',
    indicatorId: 'LA-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'تألف النشاط من خطوة واحدة معزولة بلا قاعدة مرجعية أو مراحل للمقارنة.',
      LEVEL_0: 'اختيار قرار أو تبرير يناقض صراحةً القاعدة المرجعية أو الهدف المعلن للمستخدم.',
      LEVEL_1: 'إدراك وجود تعارض عام دون القدرة على تحديد موضع التناقض بدقة.',
      LEVEL_2: 'الحفاظ على عدم التناقض بين القرار والقاعدة في خطوة واضحة مباشرة.',
      LEVEL_3: 'رصد التناقض الخفي بين الشعار المعلن والحافز أو بين قرارين متتابعين وتفسيره.',
      LEVEL_4: 'الحفاظ على اتساق منظومي كامل عبر عدة مراحل متداخلة مع تعديل أي تناقض يظهر بالمعطيات.',
    },
  },
  'LA-04': {
    rubricId: 'RUBRIC-LA-04',
    indicatorId: 'LA-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يوفر النشاط مقدمات متعددة تتطلب استخلاص استنتاج غير مذكور حرفيًا.',
      LEVEL_0: 'استخلاص نتيجة لا تدعمها المقدمات المتاحة أو القفز إلى تعميم شامل من واقعة منفردة.',
      LEVEL_1: 'إعادة صياغة معلومة موجودة حرفيًا دون بناء استنتاج فعلي جديد.',
      LEVEL_2: 'الوصول إلى استنتاج معقول مستند إلى مقدمة رئيسية واحدة من معطيات الموقف.',
      LEVEL_3: 'دمج أكثر من معطى للوصول إلى استنتاج متماسك ومضبوط بحدود البيانات.',
      LEVEL_4: 'صياغة استنتاج دقيق مع توضيح الشروط التي قد تغيّره وما لم تسمح المعطيات بالجزم به.',
    },
  },
  'LA-05': {
    rubricId: 'RUBRIC-LA-05',
    indicatorId: 'LA-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'خلا النشاط من المعلومات المشتتة أو التفاصيل غير ذات الصلة بالقرار.',
      LEVEL_0: 'بناء القرار على تفاصيل شكلية أو ضغط عاطفي مع تجاهل المعطى الحاسم.',
      LEVEL_1: 'جمع المعطيات المهمة والثانوية معًا دون ترجيح واضح لما يحسم القرار.',
      LEVEL_2: 'تمييز الحقيقة الرئيسة عن معظم المشتتات الواضحة.',
      LEVEL_3: 'عزل المعلومات الجوهرية بدقة رغم وجود ضجيج زمني أو مؤشرات غرور مضللة.',
      LEVEL_4: 'ترتيب المعطيات حسب وزنها القراري الفعلي وتبرير استبعاد كل معلومة غير حاسمة.',
    },
  },
  'CT-01': {
    rubricId: 'RUBRIC-CT-01',
    indicatorId: 'CT-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يقدم النشاط ادعاءً أو دليلًا يمكن فحص قوته أو كفايته.',
      LEVEL_0: 'قبول الادعاء دون فحص رغم توفر أدلة أو ثغرات واضحة قابلة للتقييم.',
      LEVEL_1: 'الإشارة إلى دليل موجود دون تقييم قوته أو علاقته بالادعاء.',
      LEVEL_2: 'التمييز بين دليل مناسب ودليل غير مناسب أو ناقص لدعم القرار.',
      LEVEL_3: 'تقييم كفاية الأدلة وصلتها وحدودها قبل الوصول إلى حكم.',
      LEVEL_4: 'مقارنة الأدلة المتعارضة وتحديد المعلومات الناقصة وصياغة استنتاج متناسب مع قوتها.',
    },
  },
  'CT-02': {
    rubricId: 'RUBRIC-CT-02',
    indicatorId: 'CT-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يعرض النشاط مصادر مختلفة أو معلومات تحتمل تفاوت الموثوقية أو المصلحة.',
      LEVEL_0: 'التعامل مع مصدر متحيز أو غير مرخص بنفس درجة ثقة السجل الموثق.',
      LEVEL_1: 'التحفظ العاطفي على مصدر دون ذكر سبب يتعلق بموثوقيته أو مصلحته.',
      LEVEL_2: 'الانتباه إلى وجود مصلحة أو نقص تحقق في مصدر المعلومة.',
      LEVEL_3: 'مقارنة موثوقية أكثر من مصدر وطلب توثيق مستقل للمعلومة المؤثرة.',
      LEVEL_4: 'تحليل حوافز كل مصدر ونطاق اطلاعه ووزن مصداقية شهادته تبعًا لدرجة التحقق المستقل.',
    },
  },
  'CT-03': {
    rubricId: 'RUBRIC-CT-03',
    indicatorId: 'CT-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'خلا النشاط من مقدمات ضمنية أو افتراضات مخفية قابلة للكشف.',
      LEVEL_0: 'تبنّي الافتراض المخفي كحقيقة مسلّم بها رغم مخالفته للواقع الموصوف.',
      LEVEL_1: 'الشك العام في صحة الكلام دون تسمية الافتراض غير المعلن.',
      LEVEL_2: 'تحديد الافتراض الأساسي الكامن خلف الادعاء الظاهر.',
      LEVEL_3: 'استخراج الافتراض وشرح لماذا قد ينهار القرار إذا لم يتحقق هذا الافتراض.',
      LEVEL_4: 'تفكيك عدة افتراضات متداخلة وترتيبها حسب خطورتها واقتراح كيفية اختبار الأهم منها.',
    },
  },
  'CT-04': {
    rubricId: 'RUBRIC-CT-04',
    indicatorId: 'CT-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم تتضمن صياغة النشاط حجة معيبة أو مغالطة منطقية واضحة.',
      LEVEL_0: 'الانخداع بالبلاغة الظاهرية وقبول الحجة رغم احتوائها على مغالطة صريحة.',
      LEVEL_1: 'الإحساس بضعف الحجة دون تعيين نوع الخلل المنطقي.',
      LEVEL_2: 'تحديد المغالطة الرئيسة (مثل الثنائية الزائفة أو انحياز البقاء) بصورة صحيحة.',
      LEVEL_3: 'تسمية المغالطة وشرح الخلل البنيوي الذي يجعل الاستدلال فاسدًا في هذا السياق.',
      LEVEL_4: 'رصد أكثر من خلل أو انحياز متداخل وإعادة صياغة الحجة بطريقة سليمة منطقيًا.',
    },
  },
  'CT-05': {
    rubricId: 'RUBRIC-CT-05',
    indicatorId: 'CT-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يُتح النشاط أي إمكانية أو مطالبة لاختبار رواية مضادة أو حالات فشل.',
      LEVEL_0: 'البحث فقط عما يؤكد الانطباع الأولي وتجاهل المؤشرات المخالفة المتاحة.',
      LEVEL_1: 'ذكر عبارة عامة حول احتمال الخطأ دون استحضار دليل أو سيناريو مضاد محدد.',
      LEVEL_2: 'طرح تفسير بديل واحد أو الإشارة إلى الحالات غير المرئية (المقام الصامت).',
      LEVEL_3: 'البحث الفعلي عن الدليل المضاد أو فحص أسباب الفشل المسبق قبل الحسم.',
      LEVEL_4: 'صياغة أقوى حجة معارضة لخياره الشخصي واختبار قراره أمامها بموضوعية.',
    },
  },
  'AG-01': {
    rubricId: 'RUBRIC-AG-01',
    indicatorId: 'AG-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يوفر النشاط مساحة مفتوحة تسمح بإنتاج بدائل مختلفة ذاتيًا.',
      LEVEL_0: 'التمسك بخيار وحيد أو طرح بدائل متكررة شكليًا بلا اختلاف في الآلية.',
      LEVEL_1: 'إضافة بديل واحد قريب جدًا من الخيار الأصلي دون تنوع حقيقي.',
      LEVEL_2: 'طرح بديلين متمايزين وظيفيًا لمعالجة الموقف نفسه.',
      LEVEL_3: 'تقديم ثلاثة مسارات نوعية مختلفة (مثل مرحلي، هيكلي، وقائي) تناسب الموقف.',
      LEVEL_4: 'إنتاج مجموعة بدائل مبتكرة ومختلفة الافتراضات تفتح خيارات خارج الثنائية المألوفة.',
    },
  },
  'AG-02': {
    rubricId: 'RUBRIC-AG-02',
    indicatorId: 'AG-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'جاءت المشكلة مصاغة بطريقة مباشرة لا تحتاج إلى إعادة تأطير أو تغيير زاوية.',
      LEVEL_0: 'البقاء حبيس الصياغة الضيقة الأصلية رغم أنها تؤدي لطريق مسدود.',
      LEVEL_1: 'الإشارة إلى ضيق الخيارات دون تقديم صياغة بديلة للمشكلة.',
      LEVEL_2: 'إعادة تعريف المشكلة من زاوية وظيفية أخرى تفتح مسارًا إضافيًا.',
      LEVEL_3: 'تحويل المعضلة الصفرية أو الفردية إلى مسألة تصميم أو حوافز قابلة للحل.',
      LEVEL_4: 'تقديم أكثر من إطار بديل للمشكلة وبيان أي إطار يكشف الحل الأقل كلفة والأكثر استدامة.',
    },
  },
  'AG-03': {
    rubricId: 'RUBRIC-AG-03',
    indicatorId: 'AG-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يفرض النشاط قيودًا ملموسة (ميزانية، وقت، جودة، أو سيولة) تتطلب تكييف الحل.',
      LEVEL_0: 'اقتراح حل يتجاهل القيود الصلبة أو يكسر العتبة الوظيفية الأساسية للقرار.',
      LEVEL_1: 'الاعتراف بوجود قيد مع التراجع الكامل عن الهدف بدل التكيف معه.',
      LEVEL_2: 'اختيار مسار يلتزم بالقيد الأساسي مع تحقيق جزء مقبول من الهدف.',
      LEVEL_3: 'توظيف المتغيرات القابلة للتفاوض (مثل الجدولة أو النطاق) لاحترام القيود وحماية الهدف.',
      LEVEL_4: 'تحويل القيد نفسه إلى موجه تصميمي يولّد حلًا أكفأ دون التضحية بالجودة أو الموارد.',
    },
  },
  'AG-04': {
    rubricId: 'RUBRIC-AG-04',
    indicatorId: 'AG-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم تتوفر بدائل متنافسة تتطلب مقارنة معيارية صريحة بينها.',
      LEVEL_0: 'تفضيل خيار بالانطباع الشخصي دون أي مقارنة أو ذكر لتكلفة الفرصة البديلة.',
      LEVEL_1: 'ذكر ميزة واحدة للخيار المختار دون مقارنتها بما يقدمه أو يكلفه البديل الآخر.',
      LEVEL_2: 'موازنة بديلين على معيار واحد واضح (مثل التكلفة أو الزمن).',
      LEVEL_3: 'مقارنة البدائل عبر عدة معايير (الأثر، المخاطر، الكلفة، والقابلية للتعديل) وتبرير الاختيار.',
      LEVEL_4: 'بناء مصفوفة مفاضلة واعية تحدد متى ينقلب الترجيح لصالح البديل الآخر عند تغير المعطيات.',
    },
  },
  'AG-05': {
    rubricId: 'RUBRIC-AG-05',
    indicatorId: 'AG-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'خلا النشاط من مساحة مفتوحة تتيح دمج عناصر مختلفة لإنتاج حل مركّب.',
      LEVEL_0: 'اختيار أحد الطرفين المتضادين كما هو دون أي محاولة لدمج المزايا.',
      LEVEL_1: 'الحديث عن «حل وسط» غامض دون تحديد أي عناصر تُدمج أو كيف تعمل معًا.',
      LEVEL_2: 'الجمع البسيط بين عنصرين من مسارين مختلفين لتقليل الخسارة الظاهرة.',
      LEVEL_3: 'تصميم حل مركّب واضح الآلية يحتفظ بمزايا المسارين ويتفادى أكبر عيوبهما.',
      LEVEL_4: 'ابتكار صيغة تكاملية جديدة تتجاوز الخيارات المطروحة وتحقق قيمة مضافة قابلة للتطبيق فورًا.',
    },
  },
  'CF-01': {
    rubricId: 'RUBRIC-CF-01',
    indicatorId: 'CF-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يوفر النشاط معلومات تسمح باستشراف أثر مباشر ملموس للقرار.',
      LEVEL_0: 'توقع نتيجة فورية تناقض معطيات الموقف أو إغفال كلفة مباشرة واضحة.',
      LEVEL_1: 'توقع عام وغير محدد (مثل «سيحدث تحسن» أو «ستسوء الأمور»).',
      LEVEL_2: 'تحديد أثر مباشر واحد صحيح وملموس على الموارد أو التنفيذ القريب.',
      LEVEL_3: 'تغطية الآثار المباشرة الإيجابية والسلبية المتوقعة للقرار بدقة.',
      LEVEL_4: 'تقدير حجم الآثار المباشرة وزمن ظهورها وأكثر المكونات حساسيةً لها فور التنفيذ.',
    },
  },
  'CF-02': {
    rubricId: 'RUBRIC-CF-02',
    indicatorId: 'CF-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يحتوِ الموقف على ديناميكية تفاعلية أو آثار لاحقة بعد النتيجة الأولى.',
      LEVEL_0: 'التوقف عند الأثر الفوري المريح مع إغفال أثر ارتدادي معاكس واضح.',
      LEVEL_1: 'القول بوجود «عواقب لاحقة» دون شرح سلسلة السبب والنتيجة اللاحقة.',
      LEVEL_2: 'توقع نتيجة ثانية واحدة تتبع الأثر المباشر للقرار.',
      LEVEL_3: 'رصد تغيّر حوافز أو سلوك البيئة كأثر من الدرجة الثانية بعد تنفيذ القرار.',
      LEVEL_4: 'تتبع سلسلة آثار متتالية (ثانية وثالثة) مع تمييز نقاط الانعطاف الوقائية مبكرًا.',
    },
  },
  'CF-03': {
    rubricId: 'RUBRIC-CF-03',
    indicatorId: 'CF-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يتضمن القرار عنصر مخاطرة ملموسًا أو عدم تماثل في الخسارة المحتملة.',
      LEVEL_0: 'تجاهل خطر جوهري غير متماثل مقابل مكسب صغير أو فوري.',
      LEVEL_1: 'تنبيه عام لوجود مخاطرة دون تحديد مصدرها أو ما قد يتضرر.',
      LEVEL_2: 'تسمية خطر محدد وواقعي مرتبط بالخيار المطروح.',
      LEVEL_3: 'تقدير أثر الخطر واحتماليته والتمييز بين المخاطرة المقبولة وغير المتماثلة.',
      LEVEL_4: 'تحديد أخطر نقاط الهشاشة مع اقتراح إجراء تحوطي يحد من سقف الخسارة دون إعاقة الهدف.',
    },
  },
  'CF-04': {
    rubricId: 'RUBRIC-CF-04',
    indicatorId: 'CF-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'كانت معطيات النشاط مكتملة وحاسمة دون مساحة حقيقية لعدم اليقين.',
      LEVEL_0: 'التعبير بيقين مطلق وجزم قاطع رغم نقص المعلومات الواضح.',
      LEVEL_1: 'إبداء تردد عام دون تحديد ما هو مجهول في الموقف.',
      LEVEL_2: 'الاعتراف بوجود معلومة ناقصة أو احتمال خطأ في التقدير.',
      LEVEL_3: 'التفكير بدرجات الاحتمال وتحديد المعلومات اللازمة لتحديث التقدير.',
      LEVEL_4: 'التفريق بين قرار قابل للانعكاس وآخر غير قابل للرجوع وضبط مستوى التحقق وفق ذلك.',
    },
  },
  'CF-05': {
    rubricId: 'RUBRIC-CF-05',
    indicatorId: 'CF-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يتضمن الموقف تعارضًا بين أفقين زمنيين (قريب وبعيد).',
      LEVEL_0: 'التضحية باستدامة بعيدة واضحة لصالح تهدئة لحظية أو ربح فوري دون مبرر.',
      LEVEL_1: 'تفضيل مدى زمني واحد دون الإشارة إلى كلفة الأفق الزمني الآخر.',
      LEVEL_2: 'إدراك وجود مفاضلة بين المكسب القريب والأثر بعيد المدى.',
      LEVEL_3: 'موازنة واعية ومبررة بين الأجل القصير والأجل البعيد وفق طبيعة الأزمة.',
      LEVEL_4: 'تصميم مسار مرحلي يؤمّن البقاء القريب دون ترحيل كلفة بنيوية مدمرة إلى المستقبل.',
    },
  },
  'SE-01': {
    rubricId: 'RUBRIC-SE-01',
    indicatorId: 'SE-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'اقتصر النشاط على طرف واحد صريح دون أطراف متأثرة أخرى.',
      LEVEL_0: 'التعامل مع الموقف كمعادلة فردية وتجاهل أطراف متأثرة أساسية في النص.',
      LEVEL_1: 'ذكر الطرف الأكثر حضورًا وظهورًا فقط مع إغفال الأطراف الغائبة.',
      LEVEL_2: 'تحديد الأطراف المباشرة الرئيسة المتأثرة بالقرار.',
      LEVEL_3: 'شمل الأطراف المباشرة وغير المباشرة أو الغائبة عن جلسة النقاش.',
      LEVEL_4: 'رسم خريطة كاملة للأطراف وبيان تفاوت درجة تأثر كل طرف وقدرته على التأثير بالقرار.',
    },
  },
  'SE-02': {
    rubricId: 'RUBRIC-SE-02',
    indicatorId: 'SE-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يتضمن الموقف خلافًا أو سلوكًا يحتمل قراءة وجهة نظر طرف آخر.',
      LEVEL_0: 'إلصاق نية سلبية أو حكم أخلاقي متسرع بالطرف الآخر دون استقصاء دافعه.',
      LEVEL_1: 'الاعتراف بوجود خلاف في الرأي دون محاولة تفسير منظور الطرف الآخر.',
      LEVEL_2: 'طرح تفسير معقول واحد لسلوك الطرف الآخر من زاوية ظروفه.',
      LEVEL_3: 'استيعاب مخاوف الطرف الآخر ومبرراته بصورة منصفة قبل الحكم أو القرار.',
      LEVEL_4: 'التمثيل الدقيق لوجهات نظر متعددة متعارضة مع فصل النية عن أثر السلوك الفعلي.',
    },
  },
  'SE-03': {
    rubricId: 'RUBRIC-SE-03',
    indicatorId: 'SE-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يعرض النشاط فجوة بين موقف معلن ومصلحة أو قيد كامن للأطراف.',
      LEVEL_0: 'التعامل مع العبارة الحرفية المعلنة فقط دون إدراك المصلحة الفعلية خلفها.',
      LEVEL_1: 'تخمين مصلحة عامة (مثل «يريد المال فقط») دون سند من الموقف.',
      LEVEL_2: 'التمييز الأساسي بين الطلب المعلن والمصلحة الجوهرية لطرف واحد.',
      LEVEL_3: 'تحديد المصالح والخطوط الحمراء غير المعلنة لعدة أطراف داخل الموقف.',
      LEVEL_4: 'ربط المصالح المتداخلة واكتشاف نقاط التكامل بين ما يريده كل طرف حقًا.',
    },
  },
  'SE-04': {
    rubricId: 'RUBRIC-SE-04',
    indicatorId: 'SE-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يحمل القرار أثرًا واضحًا على الثقة أو العدالة أو أعباء الأطراف.',
      LEVEL_0: 'إهمال تام لأثر القرار على ثقة الأشخاص أو معنوياتهم رغم وضوحه.',
      LEVEL_1: 'ذكر أثر عام وغير محدد مثل «قد يغضب البعض».',
      LEVEL_2: 'توقع أثر محدد على طرف رئيسي واحد (عبء عمل، ثقة، أو عدالة).',
      LEVEL_3: 'تقدير الأثر النفسي والعملي للقرار على مختلف الأطراف وتوقع ردود أفعالهم الواقعية.',
      LEVEL_4: 'استباق الآثار الجانبية على العدالة الظاهرية وبناء آلية تواصل تحفظ الثقة وتقلل المقاومة.',
    },
  },
  'SE-05': {
    rubricId: 'RUBRIC-SE-05',
    indicatorId: 'SE-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يشمل النشاط تعارض مصالح قابلًا لصياغة مواءمة أو حل غير صفري.',
      LEVEL_0: 'الانحياز الكامل لطرف واحد وإقصاء المصلحة المشروعة لبقية الأطراف.',
      LEVEL_1: 'طرح حل سطحي يرضي الطرف الأعلى صوتًا أو يؤجل الصدام دون تسوية.',
      LEVEL_2: 'الوصول إلى تسوية تحمي الحد الأدنى لمصالح طرفين أساسيين.',
      LEVEL_3: 'صياغة حل عادل وشفاف يحترم الخطوط الحمراء للأطراف مع الحفاظ على الهدف.',
      LEVEL_4: 'تحويل التعارض الصفري إلى قاعدة مؤسسية تعاونية مستدامة توسع المنفعة للجميع.',
    },
  },
  'FL-01': {
    rubricId: 'RUBRIC-FL-01',
    indicatorId: 'FL-01',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'خلا النشاط من معطيات جديدة لاحقة تناقض الافتراض أو التقييم الأولي.',
      LEVEL_0: 'التمسك بالرأي الأولي وتجاهل الدليل الجديد المناقض دفاعًا عن القرار السابق.',
      LEVEL_1: 'الاعتراف بوجود معلومة جديدة مع إبقاء الاستنتاج السابق كما هو دون تعديل.',
      LEVEL_2: 'تعديل الحكم الأولي عند ظهور دليل قوي يناقضه بوضوح.',
      LEVEL_3: 'إعادة معايرة التقدير بموضوعية وشرح كيف غيّرت المعلومة الجديدة القرار.',
      LEVEL_4: 'التحديث التدريجي المتزن للمعتقدات دون جمود ولا تذبذب، مع بيان ما يحتاج تحققًا إضافيًا.',
    },
  },
  'FL-02': {
    rubricId: 'RUBRIC-FL-02',
    indicatorId: 'FL-02',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يشهد النشاط تعثرًا أو كلفة متصاعدة تبرر تبديل الاستراتيجية.',
      LEVEL_0: 'مواصلة ضخ الموارد في المسار الخاسر بدافع التكلفة الغارقة أو العناد.',
      LEVEL_1: 'إدراك تعثر المسار الحالي دون تحديد بديل عملي للتحول إليه.',
      LEVEL_2: 'التحول إلى استراتيجية بديلة أكثر مناسبة بعد اتضاح فشل المسار الأول.',
      LEVEL_3: 'تبرير تبديل الاستراتيجية بالتركيز على العائد والمخاطر المستقبلية لا الإنفاق الماضي.',
      LEVEL_4: 'رصد مؤشرات التوقف مبكرًا وتنفيذ انتقال سلس نحو مسار بديل بأقل خسارة ممكنة.',
    },
  },
  'FL-03': {
    rubricId: 'RUBRIC-FL-03',
    indicatorId: 'FL-03',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يحتوي الموقف على غموض أو نقص بيانات يختبر الاتزان.',
      LEVEL_0: 'الشلل الكامل وانتظار يقين مستحيل أو الاندفاع العشوائي هربًا من التوتر.',
      LEVEL_1: 'التحرك مع قلق وتردد يعيقان تحديد الحد الأدنى من المعلومات اللازمة.',
      LEVEL_2: 'اتخاذ خطوة معقولة قابلة للمراجعة رغم عدم اكتمال البيانات.',
      LEVEL_3: 'الموازنة بين كلفة التأجيل وكلفة الخطأ عبر تجربة محكومة ضمن الغموض.',
      LEVEL_4: 'تحويل الغموض إلى ميزة تعلمية بتصميم تجارب سريعة منخفضة الكلفة مع معايير حسم واضحة.',
    },
  },
  'FL-04': {
    rubricId: 'RUBRIC-FL-04',
    indicatorId: 'FL-04',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يدخل المستخدم مرحلة تعالج أثر خطأ أو تسرع سابق يتطلب تصحيحًا.',
      LEVEL_0: 'إنكار الخطأ السابق أو تعويضه شكليًا مع الإبقاء على أثره السلبي.',
      LEVEL_1: 'الاعتذار اللفظي دون إجراء عملي يزيل أصل المشكلة.',
      LEVEL_2: 'الإقرار بالتسرع وتعديل القرار المتضرر بصورة مباشرة.',
      LEVEL_3: 'الاعتراف الواضح بالخطأ وتنفيذ تصحيح هيكلي يحمي الثقة ويمنع تكراره.',
      LEVEL_4: 'استخلاص قاعدة وقائية من الخطأ وتوثيقها لتحسين جودة القرارات المستقبلية للمجموعة.',
    },
  },
  'FL-05': {
    rubricId: 'RUBRIC-FL-05',
    indicatorId: 'FL-05',
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    isClinicallyCalibrated: false,
    levels: {
      NOT_ASSESSED: 'لم يطرأ متغير خارجي يبطل الخطة الأولى ويستلزم إعادة بناء المسار.',
      LEVEL_0: 'التمسك الحرفي بالخطة القديمة رغم زوال الافتراضات التي قامت عليها.',
      LEVEL_1: 'تغيير شعار أو نية الخطة دون إعادة توزيع الأولويات أو المواعيد فعليًا.',
      LEVEL_2: 'تعديل خطوة أو جدول واحد لاستيعاب الظرف المستجد مع إبقاء الهدف.',
      LEVEL_3: 'إعادة تنظيم الخطة والأولويات والموارد بصورة متسقة تحافظ على الهدف الرئيس.',
      LEVEL_4: 'بناء خطة تكيفية تتضمن نقاط مراجعة ومعايير تبديل مسبقة للاستجابة لأي تغير قادم.',
    },
  },
} as const;

export function getRubricForIndicator(
  indicatorId: CognitiveIndicatorId
): CognitiveIndicatorRubric {
  return COGNITIVE_RUBRIC_REGISTRY[indicatorId];
}

export function getAllRubrics(): CognitiveIndicatorRubric[] {
  return INDICATOR_ORDER.map((id) => COGNITIVE_RUBRIC_REGISTRY[id]);
}
