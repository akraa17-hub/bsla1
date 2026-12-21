import { Scenario } from '../../types/bousalah';
import { buildScenarioFromBlueprint, ScenarioBlueprint } from './scenarioBuilder';

const dailyBlueprints: ScenarioBlueprint[] = [
  {
    id: 'daily_01',
    worldId: 'daily',
    title: 'العرض الوظيفي براتب أعلى واستقرار أقل',
    subtitle: 'المفاضلة بين القفزة المالية السريعة والتكلفة الخفية لبيئة العمل',
    difficulty: 2,
    estimatedMinutes: 4,
    decisionType: 'قرارات مهنية ومالية شخصية',
    targetSkills: ['critical_thinking', 'consequence_foresight', 'logical_analysis'],
    initialSituation:
      'تعمل في شركة مستقرة تمنحك بيئة صحية وفرصة تعلم مستمرة، لكن راتبك متوسط. تلقيت عرضًا من شركة ناشئة سريعة النمو بزيادة 35% في الراتب الأساسي، ويمهلونك 72 ساعة فقط للتوقيع. سمعت إشاعات متفرقة عن ضغط عمل شديد ودوران وظيفي مرتفع في تلك الشركة.',
    knownFacts: [
      'الزيادة الاسمية في الراتب تبلغ 35%.',
      'مهلة الرد قصيرة (72 ساعة) لتوليد ضغط زمني.',
      'عقدك الحالي يتيح لك مرونة وساعات عمل واضحة (40 ساعة أسبوعيًا).',
    ],
    missingInformation: [
      'معدل ساعات العمل الفعلية في الشركة الجديدة، وهل الزيادة في الراتب يقابلها زيادة أكبر في الساعات والتنقل.',
      'الوضع المالي الحقيقي للشركة الناشئة (المدرج النقدي Runway) واستقرار الفريق الذي ستنضم إليه.',
    ],
    hiddenAssumptions: [
      'افتراض أن زيادة الراتب الشهري بنسبة 35% تعني زيادة دخل الساعة الواحدة بنفس النسبة.',
      'افتراض أن ضغط الـ72 ساعة يمنعك من التواصل مع موظفين سابقين أو حاليين للتحقق.',
    ],
    stakeholders: [
      {
        name: 'أنت ومستقبلك المهني',
        role: 'متخذ القرار',
        declaredPosition: 'الرغبة في تحسين الدخل المالي دون الوقوع في بيئة سامة أو غير مستقرة.',
        hiddenInterest: 'تجنب الندم على ترك بيئة صحية.',
      },
      {
        name: 'مسؤول التوظيف في الشركة الجديدة',
        role: 'الطرف العارض',
        declaredPosition: 'الفرصة استثنائية ويجب حسمها خلال 72 ساعة.',
        hiddenInterest: 'إغلاق الشاغر سريعًا بعد استقالة موظفهم السابق فجأة.',
      },
    ],
    conflictingGoals: [
      'زيادة الدخل المالي الشهري وتسريع الادخار.',
      'حماية الأمان الوظيفي والصحة النفسية وجودة التعلم.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: تفكيك العرض تحت ضغط الـ72 ساعة',
      narrative:
        'العقد أمامك والرقم الشهري مغرٍ جدًا مقارنة براتبك الحالي.',
      promptQuestion: 'كيف تتعامل مع هذا العرض قبل انتهاء المهلة؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: التواصل مع موظفَين غادرا الشركة حديثًا وحساب أجر الساعة الصافي',
        revealedText:
          'كشف التواصل أن متوسط العمل هناك 60 ساعة أسبوعيًا مع عمل في عطلة نهاية الأسبوع، وأن جولتها التمويلية القادمة متعثرة، مما يجعل «أجر الساعة الفعلي» أقل من وظيفتك الحالية مع مخاطرة تسريح خلال 6 أشهر!',
        costNote: 'ساعتان من البحث والاتصال عبر الشبكة المهنية.',
        skillBonus: { critical_thinking: 10, logical_analysis: 7 },
      },
      options: [
        {
          id: 'daily_01_o1',
          label: 'التوقيع الفوري على العرض وتقديم الاستقالة حتى لا تضيع زيادة الـ35%',
          philosophy: 'الانجذاب للرقم الاسمي تحت ضغط الندرة الزمنية',
          decisionQualityScore: 45,
          outcomeQualityScore: 38,
          skillImpacts: {
            logical_analysis: 45,
            critical_thinking: 40,
            alternative_generation: 42,
            consequence_foresight: 38,
            stakeholder_empathy: 50,
            cognitive_flexibility: 45,
          },
          strengthPoint: 'حسمت أمرك بسرعة.',
          improvementNote: 'وقعت في فخ «الرقم الاسمي» دون حساب أجر الساعة الفعلي وتكلفة التنقل ومخاطر الاستقرار.',
          unexaminedAssumption: 'افترضت أن ظروف العمل في الشركتين متكافئة وأن الفارق هو الراتب فقط.',
          patternSignal: 'rushed_closure',
          leadsToBranch: 'A',
        },
        {
          id: 'daily_01_o2',
          label: 'إجراء تقصٍّ سريع عن بيئة الشركة وأجر الساعة الفعلي، ثم التفاوض مع شركتك الحالية لتحسين مسارك ومزاياك بناءً على قيمتك السوقية',
          philosophy: 'التحقق الاستقصائي وتوليد بديل تفاوضي آمن',
          decisionQualityScore: 94,
          outcomeQualityScore: 92,
          skillImpacts: {
            logical_analysis: 94,
            critical_thinking: 95,
            alternative_generation: 92,
            consequence_foresight: 94,
            stakeholder_empathy: 88,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'فحصت القيمة الحقيقية لا الاسمية، واستخدمت معرفتك بقيمتك السوقية لتحسين وضعك في بيئة مستقرة.',
          improvementNote: 'قدّم طلب المراجعة في شركتك الحالية بلغة الإنجازات القابلة للقياس لا بلغة التهديد بالرحيل.',
          leadsToBranch: 'B',
        },
        {
          id: 'daily_01_o3',
          label: 'رفض العرض فورًا خوفًا من أي تغيير والبقاء في مكانك دون أي مراجعة لراتبك الحالي',
          philosophy: 'الركون لمنطقة الراحة دون استثمار المعلومات السوقية',
          decisionQualityScore: 62,
          outcomeQualityScore: 64,
          skillImpacts: {
            logical_analysis: 60,
            critical_thinking: 62,
            alternative_generation: 50,
            consequence_foresight: 64,
            stakeholder_empathy: 60,
            cognitive_flexibility: 52,
          },
          strengthPoint: 'تجنبت فخ الشركة المضطربة.',
          improvementNote: 'رفضت العرض دون فحص، وأضعت فرصة استخدام معيار السوق لمراجعة تطورك المالي في شركتك الحالية.',
          patternSignal: 'risk_aversion',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: صدمة الواقع في الشركة الجديدة',
        narrative:
          'بعد شهرين من الانضمام، وجدت نفسك تعمل 11 ساعة يوميًا في بيئة فوضوية، وأعلنت الشركة عن تقليص النفقات وتجميد المكافآت.',
        newInfoTitle: 'تواصل ودي من مديرك السابق',
        newInfoDetail:
          'مديرك السابق لم يملأ شاغرك بالكامل بعد وألمح إلى أن الباب مفتوح إذا رغبت بالعودة لدور متقدم.',
        promptQuestion: 'كيف تتعامل مع هذا الموقف؟',
        options: [
          {
            id: 'daily_01_a1',
            label: 'التغلب على حرج الكبرياء، والتواصل بمهنية للعودة إلى شركتك السابقة على دور أعلى وبشروط واضحة',
            philosophy: 'المرونة الذهنية وتصحيح القرار الخاطئ مبكرًا',
            decisionQualityScore: 88,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 86,
              alternative_generation: 85,
              consequence_foresight: 88,
              stakeholder_empathy: 84,
              cognitive_flexibility: 95,
            },
            strengthPoint: 'لم تسمح للكبرياء الشكلي بإبقائك في سفينة مضطربة.',
            improvementNote: 'التحقق المسبق قبل الاستقالة يوفر عليك كلفة التجربة القاسية.',
            endingKey: 'E1',
          },
          {
            id: 'daily_01_a2',
            label: 'البقاء في الشركة الجديدة خجلًا من كلام الزملاء لو عدت سريعًا',
            philosophy: 'تقديم المظهر الاجتماعي على المصلحة الحقيقية',
            decisionQualityScore: 40,
            outcomeQualityScore: 34,
            skillImpacts: {
              logical_analysis: 40,
              critical_thinking: 38,
              alternative_generation: 35,
              consequence_foresight: 35,
              stakeholder_empathy: 42,
              cognitive_flexibility: 30,
            },
            strengthPoint: 'تجنبت حرج العودة المؤقت.',
            improvementNote: 'دفع ثمن باهظ من صحتك وأمانك الوظيفي خوفًا من نظرة الآخرين هو جوهر انحياز التكلفة الغارقة.',
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: جلسة المراجعة المهنية في شركتك الحالية',
        narrative:
          'اعتذرت للشركة الناشئة بمهنية بعد اكتشاف مخاطرها، وعقدت جلسة مع مديرك الحالي عرضت فيها إنجازاتك الموثقة ومتوسط رواتب السوق.',
        newInfoTitle: 'عرض التطوير الداخلي',
        newInfoDetail:
          'وافق مديرك على زيادة فورية بنسبة 18% مع ترقية لدور قيادي يبدأ الربع القادم.',
        promptQuestion: 'كيف تثبت هذه المكاسب؟',
        options: [
          {
            id: 'daily_01_b1',
            label: 'قبول الترقية والزيادة الموثقة مع وضع مستهدفات واضحة للربع القادم',
            philosophy: 'النمو المستدام المبني على القيمة والبيانات',
            decisionQualityScore: 95,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 95,
              critical_thinking: 94,
              alternative_generation: 92,
              consequence_foresight: 95,
              stakeholder_empathy: 92,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'حصلت على زيادة مجزية وترقية حقيقية دون التضحية باستقرارك وجودة حياتك.',
            improvementNote: 'واصل مراجعة قيمتك السوقية سنويًا بهدوء.',
            endingKey: 'E1',
          },
          {
            id: 'daily_01_b2',
            label: 'المطالبة بنسبة الـ35% كاملة أو التلويح بالاستقالة رغم رفضك للعرض الآخر',
            philosophy: 'المقامرة التفاوضية المبالغ فيها',
            decisionQualityScore: 54,
            outcomeQualityScore: 55,
            skillImpacts: {
              logical_analysis: 55,
              critical_thinking: 52,
              alternative_generation: 50,
              consequence_foresight: 50,
              stakeholder_empathy: 48,
              cognitive_flexibility: 55,
            },
            strengthPoint: 'حاولت تعظيم المكسب المالي.',
            improvementNote: 'التهديد بالرحيل بعد حصولك على استجابة إيجابية عادلة يوتر علاقتك الثقة مع إدارتك.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: الشعور بالغبن المالي الصامت',
        narrative:
          'رفضت العرض وبقيت في مكانك، وبعد شهرين علمت أن الشركة الناشئة سرحت موظفيها فحمدت الله، لكنك لا تزال تشعر بأن راتبك الحالي أقل من السوق.',
        newInfoTitle: 'موسم التقييم السنوي',
        newInfoDetail:
          'حان موعد التقييم السنوي في شركتك.',
        promptQuestion: 'كيف تستعد لاجتماع التقييم؟',
        options: [
          {
            id: 'daily_01_c1',
            label: 'إعداد ملف بأثر مشاريعك المالي ومقارنة معيارية هادئة لرواتب السوق لطلب تعديل مستحق',
            philosophy: 'التفاوض المبني على الأدلة والقيمة المضافة',
            decisionQualityScore: 86,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 85,
              alternative_generation: 84,
              consequence_foresight: 85,
              stakeholder_empathy: 86,
              cognitive_flexibility: 84,
            },
            strengthPoint: 'تحركت بإيجابية لتحسين دخلك بالحجة المهنية.',
            improvementNote: 'لا تنتظر وصول عروض خارجية لتوثق قيمتك وإنجازاتك.',
            endingKey: 'E1',
          },
          {
            id: 'daily_01_c2',
            label: 'السكوت عن طلب الزيادة والاكتفاء بالتذمر مع الزملاء',
            philosophy: 'السلبية المهنية',
            decisionQualityScore: 46,
            outcomeQualityScore: 48,
            skillImpacts: {
              logical_analysis: 48,
              critical_thinking: 45,
              alternative_generation: 42,
              consequence_foresight: 45,
              stakeholder_empathy: 50,
              cognitive_flexibility: 45,
            },
            strengthPoint: 'تجنبت حرج الطلب.',
            improvementNote: 'من لا يطالب بحقه المهني بلغة الأرقام والإنجاز يظل في آخر قائمة الأولويات.',
            endingKey: 'E3',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'daily_01_e1',
        title: 'نمو مالي ومهني متزن دون الوقوع في الفخ البراق',
        summary:
          'تجنبت الشركة المضطربة التي سرحت فريقها بعد خمسة أشهر، وحققت في الوقت نفسه زيادة مالية وترقية مستحقة في بيئة تحترم وقتك وكرامتك.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 94,
        outcomeQuality: 93,
        decisionVsOutcomeExplanation:
          'النظر لما وراء الرقم الاسمي للراتب (ساعات العمل، الاستقرار، أجر الساعة) حمى مستقبلك المهني.',
        longTermImpact: 'تقدم وظيفي مستقر وسمعة مهنية رصينة.',
        stakeholderReactions: [
          { stakeholder: 'إدارتك الحالية', reaction: 'تقدير لولائك ومهنيتك في عرض إنجازاتك.' },
        ],
      },
      E2: {
        id: 'daily_01_e2',
        title: 'احتراق وظيفي وفقدان للاستقرار',
        summary:
          'أدى الانبهار بزيادة الراتب الاسمية دون فحص البيئة إلى شهور من الإرهاق الشديد انتهت بتقليص الفريق والبحث المضطر عن عمل جديد.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 42,
        outcomeQuality: 35,
        decisionVsOutcomeExplanation:
          'الاستعجال تحت ضغط المهلة القصيرة أغفل المؤشرات الحمراء الواضحة.',
        longTermImpact: 'انقطاع في المسار الوظيفي واستنزاف نفسي.',
        stakeholderReactions: [
          { stakeholder: 'أنت وأسرتك', reaction: 'ندم على ترك بيئة مستقرة دون تحرٍّ كافٍ.' },
        ],
      },
      E3: {
        id: 'daily_01_e3',
        title: 'أمان وظيفي مع تباطؤ في النمو المالي',
        summary:
          'بقيت في أمان بعيدًا عن المخاطر، لكن التردد في التفاوض المهني أو المبالغة فيه قلل من مكاسبك المالية الممكنة.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 65,
        outcomeQuality: 66,
        decisionVsOutcomeExplanation:
          'الأمان وحده جيد، لكن قرنه بالتفاوض المهني الهادئ يحقق معادلة أفضل.',
        longTermImpact: 'استقرار عام مع حاجة لتطوير مهارات التفاوض.',
        stakeholderReactions: [
          { stakeholder: 'بيئة العمل', reaction: 'استمرار روتيني مستقر.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'حساب العائد المعدل بالمخاطر وأجر الساعة الصافي',
      explanation:
        'لا تقارن الراتب الشهري بالراتب الشهري فقط؛ قارن (الراتب ÷ ساعات العمل والتنقل الفعلي) مضروبًا في معامل استقرار الشركة وجودة التعلم.',
    },
    coreLesson:
      'الضغط الزمني المفتعل (وقع خلال 72 ساعة) أداة تفاوضية لتعطيل تفكيرك النقدي؛ كل عرض حقيقي يتحمل ساعتين من الفحص المرجعي.',
    practicalExercise: {
      question: 'عند تقييم أي فرصة مالية أو مهنية جديدة:',
      reflectionPrompts: [
        'ما التكاليف غير المرئية (وقت، صحة، استقرار) التي لا تظهر في الرقم المعلن؟',
        'من هم الأشخاص الثلاثة الذين يمكنك سؤالهم عن حقيقة البيئة من الداخل قبل التوقيع؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_expected_value', 'acad_cost_benefit'],
  },
  {
    id: 'daily_02',
    worldId: 'daily',
    title: 'السيارة المستعملة وفخ الإصلاحات المتتالية',
    subtitle: 'التحرر من انحياز التكلفة الغارقة في القرارات المالية اليومية',
    difficulty: 2,
    estimatedMinutes: 3,
    decisionType: 'قرارات مالية واستهلاكية',
    targetSkills: ['critical_thinking', 'logical_analysis', 'cognitive_flexibility'],
    patternBreakerFor: 'sunk_cost_rigidity',
    initialSituation:
      'اشتريت سيارة مستعملة قبل عام بـ12 ألف دولار. خلال الأشهر الستة الماضية أنفقت عليها 3,500 دولار في إصلاحات متفرقة. اليوم تعطلت علبة التروس (القير) وأخبرك الميكانيكي أن الإصلاح يكلف 2,500 دولار إضافية، بينما قيمتها السوقية الحالية لو بعتها بحالتها هي 5,500 دولار، وقيمتها بعد الإصلاح لن تتجاوز 7,000 دولار.',
    knownFacts: [
      'إجمالي ما أنفقته سابقًا (3,500 دولار) هو مال ذهب ولن يعود أيًّا كان قرارك اليوم.',
      'إصلاح علبة التروس يكلف 2,500 دولار ويرفع قيمة بيع السيارة بمقدار 1,500 دولار فقط.',
      'فحص المحرك أظهر بداية تآكل قد يكلف 2,000 دولار أخرى خلال ستة أشهر.',
    ],
    missingInformation: [
      'تكلفة البديل المتاح (سيارة اقتصادية موثوقة) مقارنة بنزيف الصيانة المستمر.',
    ],
    hiddenAssumptions: [
      'افتراض أنه «بما أنني أنفقت 3,500 دولار عليها، فبيعها الآن يعني ضياع هذا المبلغ سدى».',
      'افتراض أن هذا الإصلاح سيكون «الإصلاح الأخير» رغم تدهور حالة السيارة.',
    ],
    stakeholders: [
      {
        name: 'ميزانيتك الشهرية',
        role: 'الموارد المالية المحدودة',
        declaredPosition: 'إيقاف النزيف المالي غير المتوقع.',
        hiddenInterest: 'توجيه المدخرات لأصل موثوق لا يستهلك وقتك في الورش.',
      },
      {
        name: 'صاحب الورشة',
        role: 'مقدم خدمة الإصلاح',
        declaredPosition: 'أصلحها الآن وستعود كالجديدة إن شاء الله.',
        hiddenInterest: 'الحصول على أجرة الإصلاح البالغة 2,500 دولار.',
      },
    ],
    conflictingGoals: [
      'تجنب الإقرار النفسي بخسارة صفقة السيارة الأولى.',
      'حماية مالك المستقبلي من النزيف في أصل متهالك.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: قرار الورشة',
      narrative:
        'السيارة مرفوعة في الورشة، والميكانيكي ينتظر موافقتك لطلب قطع الغيار ودفع العربون.',
      promptQuestion: 'ماذا تقرر بشأن السيارة؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: فحص شامل مستقل للمحرك ونظام التبريد قبل دفع فلس واحد',
        revealedText:
          'أظهر الفحص المستقل (بتكلفة 40 دولارًا) أن رأس المحرك يعاني من تهريب داخلي سيحتاج إصلاحًا كبيرًا خلال 3 إلى 4 أشهر بتكلفة لا تقل عن 2,200 دولار.',
        costNote: '40 دولارًا وساعة واحدة من الفحص المحايد.',
        skillBonus: { critical_thinking: 9, logical_analysis: 8 },
      },
      options: [
        {
          id: 'daily_02_o1',
          label: 'الموافقة على الإصلاح بـ2,500 دولار لأنك أنفقت عليها 3,500 دولار سابقًا ولا تريد تضييع ما صرفته',
          philosophy: 'الانقياد لفخ التكلفة الغارقة (Sunk Cost Fallacy)',
          decisionQualityScore: 38,
          outcomeQualityScore: 32,
          skillImpacts: {
            logical_analysis: 35,
            critical_thinking: 35,
            alternative_generation: 40,
            consequence_foresight: 35,
            stakeholder_empathy: 50,
            cognitive_flexibility: 30,
          },
          strengthPoint: 'رغبت في الحفاظ على أصل مملوك.',
          improvementNote: 'الـ3,500 دولار السابقة ذهبت ولن تعود؛ إنفاق 2,500 دولار لرفع قيمة السيارة 1,500 دولار فقط مع محرك متآكل هو خسارة صافية جديدة.',
          unexaminedAssumption: 'افترضت أن الاستمرار في الإنفاق يبرر الإنفاق السابق.',
          patternSignal: 'sunk_cost_rigidity',
          leadsToBranch: 'A',
        },
        {
          id: 'daily_02_o2',
          label: 'رفض الإصلاح، وبيع السيارة بحالتها الراهنة (5,500 دولار) مع إضافة مبلغ الإصلاح (2,500 دولار) لشراء سيارة اقتصادية موثوقة بـ8,000 دولار',
          philosophy: 'التقييم المستقبلي الصرف (Forward-Looking Analysis)',
          decisionQualityScore: 95,
          outcomeQualityScore: 94,
          skillImpacts: {
            logical_analysis: 96,
            critical_thinking: 95,
            alternative_generation: 92,
            consequence_foresight: 94,
            stakeholder_empathy: 85,
            cognitive_flexibility: 96,
          },
          strengthPoint: 'عزلت التكلفة الغارقة تمامًا، وقارنت بين مستقبل البديلين بالأرقام المجردة.',
          improvementNote: 'افحص السيارة البديلة لدى مركز مستقل قبل شرائها.',
          leadsToBranch: 'B',
        },
        {
          id: 'daily_02_o3',
          label: 'تركيب قطعة مستعملة رخيصة بدون ضمان بـ900 دولار لاستخدام السيارة لفترة مؤقتة',
          philosophy: 'الترقيع المؤقت لتأجيل القرار الجذري',
          decisionQualityScore: 64,
          outcomeQualityScore: 58,
          skillImpacts: {
            logical_analysis: 65,
            critical_thinking: 62,
            alternative_generation: 68,
            consequence_foresight: 58,
            stakeholder_empathy: 60,
            cognitive_flexibility: 62,
          },
          strengthPoint: 'قللت حجم المخاطرة المالية الفورية.',
          improvementNote: 'القطعة المستعملة بدون ضمان قد تتعطل خلال أسابيع وتعيدك للمربع الأول بعد خسارة 900 دولار إضافية.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: العطل الجديد بعد ثلاثة أشهر',
        narrative:
          'بعد دفع 2,500 دولار لإصلاح القير، ارتفعت حرارة المحرك بعد ثلاثة أشهر وطلب الميكانيكي 2,200 دولار لتوضيب المحرك.',
        newInfoTitle: 'مجموع النفقات التراكمية',
        newInfoDetail:
          'أصبح مجموع ما أنفقته على الإصلاحات يقارب قيمة السيارة نفسها.',
        promptQuestion: 'هل تتوقف الآن أم تستمر؟',
        options: [
          {
            id: 'daily_02_a1',
            label: 'الاعتراف بالخسارة فورًا، وبيع السيارة كما هي وشراء بديل موثوق',
            philosophy: 'كسر حلقة الاستنزاف متأخرًا',
            decisionQualityScore: 86,
            outcomeQualityScore: 72,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 86,
              alternative_generation: 82,
              consequence_foresight: 85,
              stakeholder_empathy: 80,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'أوقفت النزيف بدل الاستمرار إلى ما لا نهاية.',
            improvementNote: 'قاعدة مهمة: إذا وجدت نفسك في حفرة، فالخطوة الأولى هي التوقف عن الحفر.',
            endingKey: 'E3',
          },
          {
            id: 'daily_02_a2',
            label: 'دفع الـ2,200 دولار للمحرك بحجة أنك أصلحت القير للتو',
            philosophy: 'الانغماس الأعمق في فخ التكلفة الغارقة',
            decisionQualityScore: 30,
            outcomeQualityScore: 25,
            skillImpacts: {
              logical_analysis: 30,
              critical_thinking: 28,
              alternative_generation: 30,
              consequence_foresight: 28,
              stakeholder_empathy: 40,
              cognitive_flexibility: 25,
            },
            strengthPoint: 'لا توجد ميزة اقتصادية في هذا الخيار.',
            improvementNote: 'كل إصلاح جديد يصبح ذريعة نفسية للإصلاح الذي يليه في أصل متهالك.',
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: اختيار البديل بفحص مسبق',
        narrative:
          'بعت السيارة المتعطلة بـ5,500 دولار وأضفت إليها الـ2,500 دولار التي وفرتها من الإصلاح، فأصبح بيدك 8,000 دولار نقدًا.',
        newInfoTitle: 'خيارات الشراء المتاحة',
        newInfoDetail:
          'أمامك سيارتان بـ8,000 دولار: الأولى فارهة قديمة عالية الصيانة، والثانية اقتصادية يابانية موثوقة بسجل صيانة كامل.',
        promptQuestion: 'أي الخيارين تختار؟',
        options: [
          {
            id: 'daily_02_b1',
            label: 'شراء السيارة الاقتصادية الموثوقة بعد فحصها الشامل لضمان انخفاض تكلفة الملكية الكلية',
            philosophy: 'التركيز على تكلفة الملكية الكلية (Total Cost of Ownership)',
            decisionQualityScore: 96,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 96,
              critical_thinking: 95,
              alternative_generation: 92,
              consequence_foresight: 96,
              stakeholder_empathy: 88,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'تعلّمت الدرس كاملًا: العبرة ليست بسعر الشراء فقط بل بتكلفة التشغيل والاعتمادية.',
            improvementNote: 'خصص صندوق صيانة دورية وقائية صغيرًا.',
            endingKey: 'E1',
          },
          {
            id: 'daily_02_b2',
            label: 'شراء السيارة الفارهة القديمة لرغبتك في مظهرها الخارجي',
            philosophy: 'تغليب المظهر على الاعتمادية التشغيلية',
            decisionQualityScore: 52,
            outcomeQualityScore: 48,
            skillImpacts: {
              logical_analysis: 50,
              critical_thinking: 48,
              alternative_generation: 52,
              consequence_foresight: 45,
              stakeholder_empathy: 55,
              cognitive_flexibility: 50,
            },
            strengthPoint: 'حصلت على مظهر جذاب.',
            improvementNote: 'خرجت من حفرة صيانة لتدخل في حفرة صيانة أغلى ثمنًا.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: بيع السيارة قبل العطل القادم',
        narrative:
          'عملت القطعة المستعملة بشكل مقبول، لكن صوت المحرك بدأ يظهر بوضوح.',
        newInfoTitle: 'عرض شراء فوري',
        newInfoDetail:
          'جاءك مشترٍ يعرض 6,500 دولار بعد أن علم بحالة المحرك وعلبة التروس المستعملة بشفافية.',
        promptQuestion: 'هل تبيع الآن؟',
        options: [
          {
            id: 'daily_02_c1',
            label: 'البيع الفوري بشفافية تامة بمبلغ 6,500 دولار والانتقال لسيارة موثوقة',
            philosophy: 'الخروج المنظم بأقل الخسائر',
            decisionQualityScore: 86,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 85,
              alternative_generation: 84,
              consequence_foresight: 86,
              stakeholder_empathy: 88,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'خرجت في التوقيت المناسب مع الأمانة الكاملة في البيع.',
            improvementNote: 'إغلاق الملفات المستنزفة يمنحك راحة ذهنية ومالية.',
            endingKey: 'E1',
          },
          {
            id: 'daily_02_c2',
            label: 'رفض البيع والانتظار لعلها تصمد عامًا آخر',
            philosophy: 'المراهنة ضد الاحتمالات الميكانيكية',
            decisionQualityScore: 48,
            outcomeQualityScore: 42,
            skillImpacts: {
              logical_analysis: 48,
              critical_thinking: 45,
              alternative_generation: 45,
              consequence_foresight: 42,
              stakeholder_empathy: 50,
              cognitive_flexibility: 45,
            },
            strengthPoint: 'أجلت عناء البحث عن بديل.',
            improvementNote: 'الأعطال الميكانيكية المتراكمة تتفاقم ولا تختفي بالتمني.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'daily_02_e1',
        title: 'تحرر ذكي من التكلفة الغارقة واستقرار مالي',
        summary:
          'أوقفت نزيف الإصلاحات في الوقت الصحيح، وانتقلت إلى مركبة اقتصادية موثوقة وفرت عليك آلاف الدولارات وعشرات الساعات الضائعة في الورش.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 95,
        outcomeQuality: 94,
        decisionVsOutcomeExplanation:
          'تجاهل المال الغارق (الذي صُرف في الماضي) وبناء القرار على التدفقات المستقبلية فقط هو قمة العقلانية الاقتصادية.',
        longTermImpact: 'استقرار الميزانية الشهرية وراحة البال.',
        stakeholderReactions: [
          { stakeholder: 'ميزانيتك الشخصية', reaction: 'توقف النزيف الطارئ وانتظام الادخار الشهري.' },
        ],
      },
      E2: {
        id: 'daily_02_e2',
        title: 'دوامة استنزاف مالي بسبب التمسك بالماضي',
        summary:
          'أنفقت ما يفوق قيمة السيارة في إصلاحات متتالية لم تمنع تعطلها مجددًا، لتخسر المال والوقت معًا.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 36,
        outcomeQuality: 30,
        decisionVsOutcomeExplanation:
          'محاولة «إنقاذ» مال ضاع في الماضي عبر رمي مال جيد خلفه هي جوهر مغالطة التكلفة الغارقة.',
        longTermImpact: 'تآكل المدخرات وإحباط مستمر.',
        stakeholderReactions: [
          { stakeholder: 'ميزانيتك الشخصية', reaction: 'عجز مالي متكرر بسبب مصاريف غير مجدية.' },
        ],
      },
      E3: {
        id: 'daily_02_e3',
        title: 'خروج متأخر بعد دفع ضريبة التعلم',
        summary:
          'تخلصت من الأصل المستنزف في المرحلة الثانية، واستعدت توازنك المالي بعد تحمل تكلفة التأخر.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 70,
        decisionVsOutcomeExplanation:
          'التوقف في منتصف الطريق الخاطئ أفضل دائمًا من الاستمرار فيه للنهاية.',
        longTermImpact: 'وعي مالي أعلى في قرارات الشراء القادمة.',
        stakeholderReactions: [
          { stakeholder: 'أنت', reaction: 'ارتياح نفسي كبير بعد التخلص من عبء الورشة.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'اختبار الصفحة البيضاء (Zero-Based Decision Test)',
      explanation:
        'اسأل نفسك: لو لم أكن أملك هذه السيارة اليوم، ومعي 8,000 دولار نقدًا، هل كنت سأشتري هذه السيارة المتعطلة؟ إذا كانت الإجابة لا، فبعها فورًا.',
    },
    coreLesson:
      'الأموال والجهود التي أُنفقت في الماضي ولا يمكن استردادها يجب ألا تدخل أبدًا في معادلة قرارك للمستقبل.',
    practicalExercise: {
      question: 'فكر في اشتراك، أو مشروع، أو عادة تستمر فيها فقط لأنك بدأت بها منذ زمن:',
      reflectionPrompts: [
        'لو بدأت اليوم من الصفر، هل كنت ستختار الدخول فيها؟',
        'ما الذي تمنعك هذه التكلفة الغارقة من استثماره في بديل أفضل؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_cognitive_biases', 'acad_opportunity_cost'],
  },
  {
    id: 'daily_03',
    worldId: 'daily',
    title: 'تزاحم ثلاثة التزامات حرجة في أمسية واحدة',
    subtitle: 'ترتيب الأولويات وإدارة التوقعات عندما يستحيل تنفيذ كل شيء',
    difficulty: 1,
    estimatedMinutes: 3,
    decisionType: 'إدارة وقت وأولويات',
    targetSkills: ['alternative_generation', 'logical_analysis', 'stakeholder_empathy'],
    initialSituation:
      'في الساعة الرابعة عصرًا، اكتشفت تصادم ثلاثة التزامات اليوم بين الساعة 6 و8 مساءً: (1) تسليم عرض تقديمي لعميل مهم غدًا صباحًا يحتاج ساعتين من العمل، (2) حضور حفل تكريم طفلك في المدرسة الساعة 6:30 مساءً لمدة ساعة، (3) استقبال ضيف عزيز وصل من السفر ويمر بمدينتك الليلة فقط الساعة 7:30 مساءً.',
    knownFacts: [
      'حفل تكريم طفلك لحظة غير قابلة للتعويض أو التأجيل بالنسبة له.',
      'العرض التقديمي يُسلّم الساعة 9 صباح الغد (أي أن المساء ليس الوقت الوحيد الممكن).',
      'الضيف المسافر سيبقى في فندقه حتى الساعة 10 مساءً.',
    ],
    missingInformation: [
      'إمكانية تفويض تنسيق الشرائح لزميل أو إنجاز العرض بين الساعة 8:30 و10:30 مساءً أو صباحًا باكرًا.',
    ],
    hiddenAssumptions: [
      'افتراض أن الالتزامات الثلاثة جامدة في توقيتها بنفس الدرجة.',
      'افتراض أن عليك إما التضحية بواحد منها بالكامل أو محاولة حضورها كلها بتوتر وسطحيّة.',
    ],
    stakeholders: [
      {
        name: 'طفلك',
        role: 'صاحب اللحظة العاطفية غير المتكررة',
        declaredPosition: 'ينتظر رؤيتك بين الآباء عند استلام جائزته الساعة 6:30.',
        hiddenInterest: 'الشعور بأهميته لديك.',
      },
      {
        name: 'العميل والعمل',
        role: 'المسؤولية المهنية',
        declaredPosition: 'الحصول على عرض متقن الساعة 9 صباح الغد.',
        hiddenInterest: 'جودة النتيجة صباحًا لا الساعة التي كُتب فيها العرض مساءً.',
      },
    ],
    conflictingGoals: [
      'عدم تفويت لحظة طفلك الفارقة.',
      'تسليم العمل المهني بجودة عالية والوفاء بواجب الضيافة.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: إعادة هندسة الجدول الزمني',
      narrative:
        'الساعة الآن 4:15 عصرًا، وأمامك ساعتان قبل بدء حفل المدرسة.',
      promptQuestion: 'كيف ترتب هذه الأمسية؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: فحص مرونة الضيف وإمكانية إنجاز هيكل العرض الآن',
        revealedText:
          'إذا أنجزت هيكل العرض الرئيسي الآن بين 4:30 و6:00 عصرًا، يمكنك حضور حفل طفلك كاملًا (6:30–7:30)، ثم لقاء ضيفك على العشاء الساعة 8:15 بعد إخباره مسبقًا، ومراجعة العرض نصف ساعة صباحًا!',
        costNote: '5 دقائق من التخطيط الهادئ والاتصال بالضيف.',
        skillBonus: { alternative_generation: 9, logical_analysis: 8 },
      },
      options: [
        {
          id: 'daily_03_o1',
          label: 'الاعتذار عن حفل المدرسة والبقاء في المكتب لإنهاء العرض ثم الذهاب للضيف',
          philosophy: 'التضحية بالالتزام الأسري غير القابل للتعويض لصالح مهمة قابلة للجدولة',
          decisionQualityScore: 44,
          outcomeQualityScore: 40,
          skillImpacts: {
            logical_analysis: 45,
            critical_thinking: 42,
            alternative_generation: 38,
            consequence_foresight: 40,
            stakeholder_empathy: 32,
            cognitive_flexibility: 45,
          },
          strengthPoint: 'ضمنت إنهاء العرض مبكرًا.',
          improvementNote: 'خلطت بين «المهم الثابت زمنيًا» (حفل الطفل الساعة 6:30) و«المهم المرن زمنيًا» (إعداد العرض قبل 9 صباح الغد).',
          unexaminedAssumption: 'افترضت أن العرض لا يمكن إنجازه إلا بين 6 و8 مساءً.',
          leadsToBranch: 'A',
        },
        {
          id: 'daily_03_o2',
          label: 'إنجاز 75% من العرض الآن (4:30–6:00)، حضور حفل طفلك كاملًا (6:30–7:30)، وتأخير موعد الضيف بالاتفاق معه إلى 8:15 مساءً',
          philosophy: 'التمييز بين الالتزامات الثابتة والمرنة وإعادة الجدولة الذكية',
          decisionQualityScore: 95,
          outcomeQualityScore: 94,
          skillImpacts: {
            logical_analysis: 95,
            critical_thinking: 92,
            alternative_generation: 96,
            consequence_foresight: 94,
            stakeholder_empathy: 94,
            cognitive_flexibility: 94,
          },
          strengthPoint: 'رتبت المهام حسب درجة مرونتها الزمنية، فحققت الأهداف الثلاثة بحضور ذهني كامل.',
          improvementNote: 'أغلق إشعارات الهاتف أثناء التسعين دقيقة الأولى لإنجاز العرض بتركيز.',
          leadsToBranch: 'B',
        },
        {
          id: 'daily_03_o3',
          label: 'الذهاب للحفل 15 دقيقة فقط، ثم المرور بالضيف 20 دقيقة، والعمل على العرض بعد منتصف الليل دون إخبار أحد مسبقًا',
          philosophy: 'التشتت ومحاولة التواجد الشكلي في كل مكان',
          decisionQualityScore: 58,
          outcomeQualityScore: 54,
          skillImpacts: {
            logical_analysis: 55,
            critical_thinking: 55,
            alternative_generation: 60,
            consequence_foresight: 52,
            stakeholder_empathy: 58,
            cognitive_flexibility: 60,
          },
          strengthPoint: 'حاولت عدم إلغاء أي التزام.',
          improvementNote: 'الخروج المبكر قبل تكريم طفلك والجلوس المتوتر مع الضيف والعمل المرهق ليلًا يفقدك جودة الأداء في الثلاثة معًا.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: خيبة أمل الطفل',
        narrative:
          'أنهيت العرض الساعة 7:00 مساءً، وأرسلت لك زوجتك صورة طفلك على المسرح وهو يبحث عنك بين الحضور بحزن.',
        newInfoTitle: 'فرصة تدارك جزئية',
        newInfoDetail:
          'الحفل ينتهي بفقرة التقاط الصور الساعة 7:30 والمدرسة تبعد 12 دقيقة.',
        promptQuestion: 'ماذا تفعل الآن؟',
        options: [
          {
            id: 'daily_03_a1',
            label: 'الاعتذار للضيف عن تأخر نصف ساعة، والانطلاق فورًا للمدرسة لمشاركة طفلك نهاية الحفل والاحتفال به',
            philosophy: 'تصحيح الأولويات وإنقاذ الأثر العاطفي',
            decisionQualityScore: 86,
            outcomeQualityScore: 76,
            skillImpacts: {
              logical_analysis: 84,
              critical_thinking: 84,
              alternative_generation: 85,
              consequence_foresight: 84,
              stakeholder_empathy: 90,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'أدركت الخطأ في ترتيب الأولويات ولحقت بنهاية المناسبة.',
            improvementNote: 'الأحداث المرتبطة بوقت محدد وغير متكررة تأتي دائمًا قبل المهام المرنة.',
            endingKey: 'E3',
          },
          {
            id: 'daily_03_a2',
            label: 'المضي إلى الفندق في الموعد والاكتفاءبوعد الطفل بهدية غدًا',
            philosophy: 'تعويض الغياب العاطفي بمقابل مادي',
            decisionQualityScore: 45,
            outcomeQualityScore: 40,
            skillImpacts: {
              logical_analysis: 48,
              critical_thinking: 44,
              alternative_generation: 40,
              consequence_foresight: 42,
              stakeholder_empathy: 35,
              cognitive_flexibility: 40,
            },
            strengthPoint: 'التزمت بموعد الضيف بالدقيقة.',
            improvementNote: 'الضيف كان سيتفهم تأخر 45 دقيقة لو أخبرته أنك في حفل تكريم طفلك.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: اللمسة النهائية للعرض',
        narrative:
          'أنجزت هيكل العرض قبل السادسة، وحضرت تكريم طفلك بسعادة غامرة، ثم التقيت ضيفك الساعة 8:15 بعد أن رحب بتعديل الموعد.',
        newInfoTitle: 'تجويد العرض الصباحي',
        newInfoDetail:
          'تبقى مراجعة بصرية لمدة 25 دقيقة للشرائح.',
        promptQuestion: 'متى تجري المراجعة النهائية وأنت في قمة تركيزك؟',
        options: [
          {
            id: 'daily_03_b1',
            label: 'النوم مبكرًا بعد لقاء الضيف، وتخصيص 35 دقيقة الساعة 7:30 صباحًا لمراجعة العرض بذهن صافٍ قبل الاجتماع',
            philosophy: 'إدارة الطاقة الذهنية إلى جانب إدارة الوقت',
            decisionQualityScore: 96,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 95,
              critical_thinking: 94,
              alternative_generation: 95,
              consequence_foresight: 96,
              stakeholder_empathy: 94,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'أدرت وقتك وطاقتك الذهنية ببراعة، فخرج العرض متقنًا بعد نوم كافٍ.',
            improvementNote: 'مثال ممتاز للتفرقة بين المهام الثابتة والمرنة.',
            endingKey: 'E1',
          },
          {
            id: 'daily_03_b2',
            label: 'السهر حتى الثانية فجرًا لإعادة تصميم الشرائح بالكامل من جديد',
            philosophy: 'الكمالية المرهقة على حساب التركيز في الاجتماع',
            decisionQualityScore: 62,
            outcomeQualityScore: 66,
            skillImpacts: {
              logical_analysis: 64,
              critical_thinking: 60,
              alternative_generation: 60,
              consequence_foresight: 58,
              stakeholder_empathy: 65,
              cognitive_flexibility: 62,
            },
            strengthPoint: 'حرصت على جمال الشرائح.',
            improvementNote: 'حضور اجتماع العميل وأنت مرهق من قلة النوم يضعف أداءك الإقناعي أكثر مما تفيدك الزخرفة البصرية.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: إرباك الأمسية',
        narrative:
          'خرجت من الحفل قبل أن ينادوا اسم طفلك بـ5 دقائق، ووصلت للضيف متوترًا تنظر في ساعتك كل دقيقة.',
        newInfoTitle: 'ملاحظة الضيف',
        newInfoDetail:
          'شعر الضيف بانشغال بالك واقترح عليك التفرغ لالتزامك الأهم.',
        promptQuestion: 'كيف تستدرك بقية الليلة؟',
        options: [
          {
            id: 'daily_03_c1',
            label: 'مصارحة الضيف بلطف، وإكمال جلستك معه بهدوء لمدة ساعة، ثم إنهاء العرض والاعتذار الصادق لطفلك',
            philosophy: 'وقف التشتت وإعطاء كل موقف حقه المتبقي',
            decisionQualityScore: 80,
            outcomeQualityScore: 74,
            skillImpacts: {
              logical_analysis: 80,
              critical_thinking: 80,
              alternative_generation: 78,
              consequence_foresight: 80,
              stakeholder_empathy: 84,
              cognitive_flexibility: 84,
            },
            strengthPoint: 'توقفت عن القفز المتوتر بين المهام.',
            improvementNote: 'التنسيق المسبق في الساعة الرابعة كان سيمنحك حضورًا كاملًا في كل محطة.',
            endingKey: 'E3',
          },
          {
            id: 'daily_03_c2',
            label: 'البقاء متوترًا على الهاتف طوال العشاء للعمل على الشرائح أثناء حديث الضيف',
            philosophy: 'تعدد المهام المخل بالحضور (Multitasking Illusion)',
            decisionQualityScore: 44,
            outcomeQualityScore: 42,
            skillImpacts: {
              logical_analysis: 45,
              critical_thinking: 44,
              alternative_generation: 42,
              consequence_foresight: 42,
              stakeholder_empathy: 38,
              cognitive_flexibility: 45,
            },
            strengthPoint: 'حاولت كسب الوقت.',
            improvementNote: 'العمل على الهاتف أمام الضيف لا ينجز عملًا متقنًا ولا يحقق إكرام الضيف.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'daily_03_e1',
        title: 'تناغم كامل عبر التمييز بين الثابت والمرن',
        summary:
          'حضرت تكريم طفلك كاملًا، واستقبلت ضيفك بذهن حاضر، وقدمت عرضًا متقنًا صباح الغد بفضل إعادة الجدولة الذكية.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 95,
        outcomeQuality: 95,
        decisionVsOutcomeExplanation:
          'فحص مرونة كل التزام بدل التعامل معها كقوالب صماء مكنك من تحقيق الثلاثة دون صدام.',
        longTermImpact: 'ثقة عالية في إدارة الضغوط اليومية.',
        stakeholderReactions: [
          { stakeholder: 'طفلك وأسرتك', reaction: 'فرحة غامرة بمشاركتك الكاملة لحظة التكريم.' },
          { stakeholder: 'الضيف والعميل', reaction: 'تقدير لاحترافيتك وحضورك الذهني.' },
        ],
      },
      E2: {
        id: 'daily_03_e2',
        title: 'تشتت وخسارة للحظة الإنسانية الأهم',
        summary:
          'فاتتك لحظة تكريم طفلك أو قضيت الأمسية في توتر أفقدك متعة اللقاء وجودة العمل.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 44,
        outcomeQuality: 40,
        decisionVsOutcomeExplanation:
          'التعامل مع جميع المهام وكأنها متساوية في القابلية للتأجيل يؤدي للتضحية بما لا يُعوض.',
        longTermImpact: 'شعور بالندم وإجهاد ذهني.',
        stakeholderReactions: [
          { stakeholder: 'طفلك', reaction: 'شعور بالخذلان لغيابك عن لحظته المميزة.' },
        ],
      },
      E3: {
        id: 'daily_03_e3',
        title: 'إنجاز مقبول بعد تدارك الارتباك الأول',
        summary:
          'تمت المهام الأساسية وعولج جزء من التقصير، مع درس واضح في أهمية التخطيط المسبق فور ظهور التعارض.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 72,
        decisionVsOutcomeExplanation:
          'التدارك خفف الأثر السلبي، لكن إعادة الجدولة المبكرة كانت أيسر.',
        longTermImpact: 'تحسن في مهارة التواصل الاستباقي لإعادة جدولة المواعيد.',
        stakeholderReactions: [
          { stakeholder: 'الأطراف', reaction: 'تفهم بعد التوضيح.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'مصفوفة المرونة الزمنية (Time-Elasticity Sorting)',
      explanation:
        'صنف المهام المتزاحمة إلى: (1) حدث ثابت زمنيًا لا يتكرر، (2) موعد بشري قابل للإزاحة باتصال استباقي، (3) عمل فردي يمكن تجزئته قبل وبعد الحدث.',
    },
    coreLesson:
      'إدارة الأولويات ليست اختيار مهمة وإلغاء البقية دائمًا، بل فهم أي المهام «مرتبط بلحظة ثابتة» وأيها «مرتبط بموعد تسليم لاحق».',
    practicalExercise: {
      question: 'عندما تتصادم ثلاثة التزامات في يومك:',
      reflectionPrompts: [
        'أي الالتزامات لا يمكن تعويضه لو فاتت ساعته المحددة؟',
        'هل جربت الاتصال المبكر لإزاحة موعد مرن ساعة واحدة بدل إلغائه أو الحضور متوترًا؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_opportunity_cost', 'acad_first_principles'],
  },
  {
    id: 'daily_04',
    worldId: 'daily',
    title: 'شريك السكن وتراكم التنازلات اليومية الصغيرة',
    subtitle: 'الحزم الهادئ وبناء القواعد المشتركة قبل انفجار الخلاف',
    difficulty: 1,
    estimatedMinutes: 3,
    decisionType: 'حدود يومية وعلاقات مشتركة',
    targetSkills: ['stakeholder_empathy', 'alternative_generation', 'critical_thinking'],
    initialSituation:
      'تتقاسم شقة سكنية مع صديقك «كريم». كريم شخص طيب الخلق، لكنه منذ شهرين يترك المطبخ غير نظيف، ويتأخر أسبوعين في تحويل حصته من الإيجار والفواتير، ويستقبل أصدقاءه بصوت مرتفع ليلًا قبل أيام عملك المهمة.',
    knownFacts: [
      'أنت لم تصارحه بقواعد مكتوبة منذ بداية السكن المشترك.',
      'تلميحاتك العابرة («المطبخ مزدحم اليوم») لم تغير سلوكه.',
      'عقد الإيجار المشترك يمتد لثمانية أشهر قادمة.',
    ],
    missingInformation: [
      'سبب تأخر تحويلاته المالية، وهل يدرك أصلًا أن السهر الليلي يوقظك.',
    ],
    hiddenAssumptions: [
      'افتراض أن التلميح غير المباشر كافٍ لتغيير عادات شخص آخر.',
      'افتراض أن المصارحة بوضع قواعد سكنية ستفسد الصداقة.',
    ],
    stakeholders: [
      {
        name: 'أنت',
        role: 'الشريك المتضرر',
        declaredPosition: 'أريد بيئة هادئة ومنظمة والتزامًا ماليًا في موعده.',
        hiddenInterest: 'الحفاظ على راحة منزلك دون خسارة صديقك.',
      },
      {
        name: 'كريم',
        role: 'شريك السكن',
        declaredPosition: 'نحن أصدقاء والأمور تسير ببساطة وعفوية.',
        hiddenInterest: 'تعود على نمط معيشي فوضوي ولا ينتبه لأثره ما لم يُصارح بوضوح.',
      },
    ],
    conflictingGoals: [
      'فرض نظام واضح للإيجار والنظافة والهدوء الليلي.',
      'الحفاظ على الود وتجنب تحويل السكن إلى ساحة شجار.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: اختيار أسلوب المعالجة',
      narrative:
        'الليلة أيضًا ترك كريم أطباق العشاء في الحوض، وغدًا موعد سداد الإيجار ولم يحول حصته بعد.',
      promptQuestion: 'كيف تتعامل مع هذا الوضع المتكرر؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: مراجعة تواريخ نزول راتب كريم مقارنة بموعد الإيجار',
        revealedText:
          'تذكرت أن شركة كريم تصرف الرواتب يوم 10 من الشهر بينما الإيجار يستحق يوم 1، وهو ما يفسر تأخره الدائم عشرة أيام دون أن يرتب دفعة مقدمة!',
        costNote: 'ملاحظة سريعة فكت لغز التأخر المالي.',
        skillBonus: { critical_thinking: 8, stakeholder_empathy: 6 },
      },
      options: [
        {
          id: 'daily_04_o1',
          label: 'دعوته لجلسة قهوة هادئة لوضع «ميثاق سكن واضح» من 3 نقاط: تحويل آلي للإيجار يوم راتبه، قاعدة تنظيف فوري، وهدوء بعد الـ11 مساءً أيام الأسبوع',
          philosophy: 'المصارحة البناءة وتصميم القواعد والأنظمة',
          decisionQualityScore: 94,
          outcomeQualityScore: 92,
          skillImpacts: {
            logical_analysis: 92,
            critical_thinking: 90,
            alternative_generation: 95,
            consequence_foresight: 92,
            stakeholder_empathy: 92,
            cognitive_flexibility: 90,
          },
          strengthPoint: 'استبدلت التذمر الصامت بنظام واضح يعالج جذور المشكلات الثلاث دون هجوم شخصي.',
          improvementNote: 'اجعل القواعد مكتوبة ومشتركة على الطرفين بالتساوي.',
          leadsToBranch: 'B',
        },
        {
          id: 'daily_04_o2',
          label: 'معاملته بالمثل: ترك أطباقك متسخة وتأخير سداد فاتورة الإنترنت لإشعاره بالمشكلة',
          philosophy: 'العدوان السلبي (Passive-Aggressive Escalation)',
          decisionQualityScore: 38,
          outcomeQualityScore: 30,
          skillImpacts: {
            logical_analysis: 38,
            critical_thinking: 35,
            alternative_generation: 35,
            consequence_foresight: 32,
            stakeholder_empathy: 30,
            cognitive_flexibility: 38,
          },
          strengthPoint: 'لا توجد نقطة قوة في مضاعفة الفوضى.',
          improvementNote: 'العدوان السلبي لا يوصل الرسالة بل يضاعف قذارة المنزل ويقطع الإنترنت عنك أنت أيضًا!',
          leadsToBranch: 'A',
        },
        {
          id: 'daily_04_o3',
          label: 'الاستمرار في التنظيف خلفه ودفع الإيجار عنه بصمت حتى ينتهي العقد بعد 8 أشهر',
          philosophy: 'التحمل السلبي المولد للضغينة',
          decisionQualityScore: 50,
          outcomeQualityScore: 45,
          skillImpacts: {
            logical_analysis: 48,
            critical_thinking: 48,
            alternative_generation: 42,
            consequence_foresight: 45,
            stakeholder_empathy: 58,
            cognitive_flexibility: 48,
          },
          strengthPoint: 'تجنبت المواجهة اللحظية.',
          improvementNote: 'ثمانية أشهر من الكبت ستجعلك تنفجر في لحظة تافهة وتخسر صديقك وراحتك معًا.',
          patternSignal: 'risk_aversion',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: تدهور بيئة الشقة',
        narrative:
          'تحولت الشقة إلى فوضى عارمة بعد أسبوع من المعاملة بالمثل، وتصاعد التوتر الصامت بينكما.',
        newInfoTitle: 'مبادرة لكسر الحلقة',
        newInfoDetail:
          'سألك كريم بضيق عن سبب تغير معاملتك وانقطاع الإنترنت.',
        promptQuestion: 'كيف تخرج من هذه الدوامة؟',
        options: [
          {
            id: 'daily_04_a1',
            label: 'المصارحة المباشرة والاعتراف بأن التلميح والمعاملة بالمثل كانا خطأ، وطرح اتفاق واضح للنقاط الثلاث',
            philosophy: 'تصحيح أسلوب التواصل وبناء نظام صريح',
            decisionQualityScore: 86,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 84,
              alternative_generation: 86,
              consequence_foresight: 84,
              stakeholder_empathy: 88,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'أنهيت لعبة الرسائل المبطنة وانتقلت للحوار الصريح.',
            improvementNote: 'الوضوح المباشر منذ البداية يوفر الكثير من الاستنزاف.',
            endingKey: 'E1',
          },
          {
            id: 'daily_04_a2',
            label: 'الدخول في مشادة كلامية حادة وتهديده بفسخ العقد فورًا',
            philosophy: 'التصعيد الانفعالي',
            decisionQualityScore: 42,
            outcomeQualityScore: 36,
            skillImpacts: {
              logical_analysis: 42,
              critical_thinking: 40,
              alternative_generation: 38,
              consequence_foresight: 38,
              stakeholder_empathy: 32,
              cognitive_flexibility: 38,
            },
            strengthPoint: 'عبرت عن غضبك.',
            improvementNote: 'فسخ العقد يكلفكما شرطًا جزائيًا باهظًا لمشكلة كان يحلها اتفاق تنظيمي بسيط.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: أتمتة الالتزام وتقليل الاحتكاك',
        narrative:
          'تقبل كريم الحديث بصدر رحب، واعتذر لأنه لم ينتبه لإزعاج السهر، وأوضح أن راتبه ينزل يوم 10 فعلًا.',
        newInfoTitle: 'حل عملي للمدفوعات والنظافة',
        newInfoDetail:
          'اقترح كريم جدولة أمر تحويل بنكي آلي يوم 10 من كل شهر وتقاسم تكلفة عامل تنظيف أسبوعي بـ20 دولارًا لكل منكما.',
        promptQuestion: 'كيف تعتمد هذا الترتيب؟',
        options: [
          {
            id: 'daily_04_b1',
            label: 'اعتماد التحويل الآلي، والاشتراك في التنظيف الأسبوعي مع قاعدة غسل الأطباق اليومية، وتخصيص السهر لعطلة نهاية الأسبوع فقط',
            philosophy: 'استبدال الاعتماد على الذاكرة والإرادة بأنظمة آلية',
            decisionQualityScore: 96,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 95,
              critical_thinking: 94,
              alternative_generation: 96,
              consequence_foresight: 96,
              stakeholder_empathy: 94,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'حولت نقاط الاحتكاك المتكررة إلى نظام آلي لا يحتاج لتذكير أو جدال.',
            improvementNote: 'تصميم الأنظمة أذكى دائمًا من لوم الأفراد.',
            endingKey: 'E1',
          },
          {
            id: 'daily_04_b2',
            label: 'رفض فكرة عامل التنظيف والإصرار على جدول عقوبات مالية بينكما على كل طبق يترك في الحوض',
            philosophy: 'البيروقراطية العقابية بين الأصدقاء',
            decisionQualityScore: 58,
            outcomeQualityScore: 60,
            skillImpacts: {
              logical_analysis: 62,
              critical_thinking: 58,
              alternative_generation: 55,
              consequence_foresight: 56,
              stakeholder_empathy: 52,
              cognitive_flexibility: 58,
            },
            strengthPoint: 'حرصت على الانضباط.',
            improvementNote: 'الغرامات اليومية داخل السكن تحول العلاقة بين صديقين إلى علاقة شرطي ومخالف.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: لحظة الانفجار المتأخر',
        narrative:
          'بعد شهر إضافي من الكبت، عدت مرهقًا من العمل لتجد أصدقاء كريم يسهرون بصوت عالٍ، فشعرت بأنك على وشك الانفجار أمامهم.',
        newInfoTitle: 'خيار ضبط النفس والمصارحة غدًا',
        newInfoDetail:
          'إحراج كريم أمام ضيوفه سيحول الأمر إلى عداء شخصي.',
        promptQuestion: 'كيف تتصرف الآن؟',
        options: [
          {
            id: 'daily_04_c1',
            label: 'إرسال رسالة خاصة لكريم تطلب خفض الصوت لأن لديك اجتماعًا باكرًا، ثم الجلوس معه غدًا لوضع ميثاق السكن الواضح',
            philosophy: 'ضبط الانفعال اللحظي والمصارحة المنظمة في الغد',
            decisionQualityScore: 88,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 86,
              alternative_generation: 88,
              consequence_foresight: 88,
              stakeholder_empathy: 90,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'حميت كرامة صديقك أمام ضيوفه، وحسمت الأمر جذريًا في اليوم التالي.',
            improvementNote: 'لا تؤجل وضع القواعد في أي شراكة قادمة.',
            endingKey: 'E1',
          },
          {
            id: 'daily_04_c2',
            label: 'الخروج للصراخ في وجهه وطرد الضيوف أمام الجميع',
            philosophy: 'الانفجار بعد طول الكبت',
            decisionQualityScore: 36,
            outcomeQualityScore: 30,
            skillImpacts: {
              logical_analysis: 38,
              critical_thinking: 35,
              alternative_generation: 32,
              consequence_foresight: 32,
              stakeholder_empathy: 28,
              cognitive_flexibility: 35,
            },
            strengthPoint: 'أوقفت الإزعاج في تلك الليلة.',
            improvementNote: 'الانتقال المفاجئ من الصمت التام إلى الانفجار المدمر يفقدك حقك ويدمر العلاقة.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'daily_04_e1',
        title: 'سكن مريح ومنظم وصداقة محمية بالقواعد الواضحة',
        summary:
          'انتظم تحويل الإيجار آليًا، واستقرت نظافة الشقة وهدوء الليل، وبقيت صداقتكما قوية وخالية من الضغائن المكتومة.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 94,
        outcomeQuality: 94,
        decisionVsOutcomeExplanation:
          'المصارحة الهادئة مقرونة بحلول تنظيمية آلية (تحويل بنكي، تنظيف أسبوعي، ساعات هدوء) أزالت أسباب الاحتكاك من جذورها.',
        longTermImpact: 'بيئة منزلية مريحة تدعم تركيزك وصحتك النفسية.',
        stakeholderReactions: [
          { stakeholder: 'كريم', reaction: 'شكر وضوحك والتزم بالنظام الجديد بارتياح.' },
        ],
      },
      E2: {
        id: 'daily_04_e2',
        title: 'بيئة سكنية مشحونة وخسارة صديق',
        summary:
          'أدى العدوان السلبي أو الانفجار المتأخر إلى قطيعة بينكما وتحول المنزل إلى مكان ثقيل وموتر.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 39,
        outcomeQuality: 33,
        decisionVsOutcomeExplanation:
          'تجنب المصارحة المبكرة بحجة اللطف ينتهي غالبًا بقسوة مضاعفة لاحقًا.',
        longTermImpact: 'خسارة الصداقة وتكلفة البحث عن سكن بديل.',
        stakeholderReactions: [
          { stakeholder: 'كريم', reaction: 'شعور بالإهانة والغدر لأنك لم تصارحه قبل الانفجار.' },
        ],
      },
      E3: {
        id: 'daily_04_e3',
        title: 'تعايش مشروط ببعض الاحتكاك الإداري',
        summary:
          'تحسنت الأوضاع جزئيًا، لكن غياب الأتمتة المرنة أبقى حاجة مستمرة للتذكير والمتابعة.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 65,
        outcomeQuality: 65,
        decisionVsOutcomeExplanation:
          'القواعد وُضعت لكنها كانت تحتاج لتصميم أيسر في التنفيذ.',
        longTermImpact: 'استقرار نسبي حتى نهاية العقد.',
        stakeholderReactions: [
          { stakeholder: 'الطرفان', reaction: 'التزام مقبول مع بعض التحفظ.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'المصارحة المبكرة + أتمتة الالتزامات المتكررة',
      explanation:
        'في أي شراكة يومية، لا تعتمد على التلميحات؛ ضع قواعد واضحة ومحددة، وحوّل الالتزامات المتكررة (كالدفع والتنظيف) إلى إجراءات آلية.',
    },
    coreLesson:
      'معظم الخلافات اليومية لا تنشأ من سوء النية، بل من غياب الاتفاق الصريح والأنظمة التي تقلل الحاجة للتذكير اليومي.',
    practicalExercise: {
      question: 'فكر في إزعاج متكرر تواجهه في المنزل أو المكتب:',
      reflectionPrompts: [
        'هل صارحت الطرف الآخر بمطلوب محدد وقابل للقياس، أم اكتفيت بالتلميح والتذمر؟',
        'ما الإجراء الآلي البسيط الذي يمكن أن يلغي الحاجة للعتاب المتكرر؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_systems_thinking', 'acad_root_cause'],
  },
  {
    id: 'daily_05',
    worldId: 'daily',
    title: 'فرصة الاستثمار السريع عبر توصية الأصدقاء',
    subtitle: 'مقاومة الخوف من فوات الفرصة (FOMO) ودليل النجاة في القرارات المالية',
    difficulty: 3,
    estimatedMinutes: 4,
    decisionType: 'تقييم مخاطر وفرص مالية',
    targetSkills: ['critical_thinking', 'logical_analysis', 'consequence_foresight'],
    initialSituation:
      'في جلسة أصدقاء، أخبرك صديقك «فيصل» بحماس شديد أنه حقق ربحًا بنسبة 40% خلال شهرين من المساهمة في صندوق تجاري خاص يديره شخص يُدعى «أبو طلال» يستورد بضائع موسمية. ثلاثة من أصدقائك قرروا الدخول الليلة بمبالغ كبيرة، وأخبروك أن باب المساهمة يُغلق غدًا ظهرًا.',
    knownFacts: [
      'العائد المعلن (40% في شهرين) يعادل أكثر من 240% سنويًا، وهو رقم غير اعتيادي في التجارة النظامية.',
      'صديقك فيصل استلم أرباحًا فعلية في الجولة الأولى، مما عزز ثقة المجموعة.',
      'لا توجد قوائم مالية مدققة أو ترخيص رسمي للصندوق، بل سندات قبض شخصية.',
    ],
    missingInformation: [
      'مصدر الأرباح التي وُزعت على فيصل: هل هي من مبيعات حقيقية أم من أموال المساهمين الجدد (مخطط بونزي)؟',
      'الوضع القانوني والترخيص النظامي لجمع الأموال.',
    ],
    hiddenAssumptions: [
      'افتراض أن تحقيق صديقك لربح في الجولة الأولى يثبت سلامة واستدامة المشروع.',
      'افتراض أن إجماع مجموعة الأصدقاء يقلل من احتمالية الخطر.',
    ],
    stakeholders: [
      {
        name: 'أنت ومدخراتك',
        role: 'المستثمر المحتمل',
        declaredPosition: 'الرغبة في تنمية المدخرات دون خسارة رأس المال.',
        hiddenInterest: 'الشعور بالانتماء للمجموعة وعدم الظهور بمظهر المتردد الخائف.',
      },
      {
        name: 'فيصل والأصدقاء',
        role: 'المساهمون المتحمسون',
        declaredPosition: 'الفرصة مضمونة وقد جربناها بأنفسنا.',
        hiddenInterest: 'تأكيد صواب قرارهم عبر دخول مزيد من الأصدقاء معهم (انحياز التأكيد الجماعي).',
      },
    ],
    conflictingGoals: [
      'الحصول على عائد مالي سريع ومرتفع.',
      'حماية رأس المال من مخاطر الاحتيال أو الانهيار غير المرخص.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: لحظة الإغراء الجماعي',
      narrative:
        'الأصدقاء يفتحون تطبيق البنك الآن لتحويل المبالغ، ويسألونك: «كم ستحول معنا الليلة قبل أن يُغلق الباب غدًا؟»',
      promptQuestion: 'ما قرارك في هذه اللحظة؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: التحقق من سجل الترخيص التجاري وطلب فواتير الاستيراد الفعلية',
        revealedText:
          'رفض الوسيط إرسال أي بيان جمركي أو سجل ترخيص مالي بحجة «سرية الصفقات»، وظهر في استعلام وزارة التجارة أن السجل التجاري المذكور مجرد مؤسسة فردية صغيرة برأس مال 5,000 دولار!',
        costNote: '15 دقيقة من التحقق النظامي.',
        skillBonus: { critical_thinking: 10, logical_analysis: 8 },
      },
      options: [
        {
          id: 'daily_05_o1',
          label: 'تحويل مبلغ كبير معهم فورًا ثقةً بتجربة فيصل وحتى لا تفوتك الفرصة',
          philosophy: 'الانقياد للدليل الاجتماعي والخوف من فوات الفرصة (FOMO)',
          decisionQualityScore: 34,
          outcomeQualityScore: 25,
          skillImpacts: {
            logical_analysis: 32,
            critical_thinking: 28,
            alternative_generation: 35,
            consequence_foresight: 30,
            stakeholder_empathy: 50,
            cognitive_flexibility: 35,
          },
          strengthPoint: 'سايرت حماس المجموعة.',
          improvementNote: 'في عالم المال، توزيع أرباح أولى عالية بدون قوائم مالية وترخيص هو الطعم الكلاسيكي لمخططات الاحتيال الهرمية.',
          unexaminedAssumption: 'افترضت أن صدق نية صديقك فيصل يضمن نزاهة وكفاءة الشخص الذي يدير المال.',
          patternSignal: 'rushed_closure',
          leadsToBranch: 'A',
        },
        {
          id: 'daily_05_o2',
          label: 'الامتناع الحازم عن الدخول لغياب الترخيص والبيانات المدققة، وتنبيه أصدقائك بهدوء لمؤشرات الخطر القانونية',
          philosophy: 'الاحتكام للمبادئ المالية الأساسية ومقاومة ضغط الجماعة',
          decisionQualityScore: 95,
          outcomeQualityScore: 94,
          skillImpacts: {
            logical_analysis: 96,
            critical_thinking: 96,
            alternative_generation: 88,
            consequence_foresight: 95,
            stakeholder_empathy: 90,
            cognitive_flexibility: 90,
          },
          strengthPoint: 'حكمت على الفرصة بمعايير العقل والنظام لا بحماس المجلس، وقدمت النصح لأصدقائك.',
          improvementNote: 'اعرض الأدلة النظامية لأصدقائك بهدوء دون سخرية من قرارهم.',
          leadsToBranch: 'B',
        },
        {
          id: 'daily_05_o3',
          label: 'الدخول بمبلغ صغير (2,000 دولار) كـ«تجربة» دون فحص قانوني لإرضاء الأصدقاء',
          philosophy: 'المسايرة الجزئية لتقليل الحرج الاجتماعي',
          decisionQualityScore: 54,
          outcomeQualityScore: 46,
          skillImpacts: {
            logical_analysis: 55,
            critical_thinking: 50,
            alternative_generation: 52,
            consequence_foresight: 50,
            stakeholder_empathy: 60,
            cognitive_flexibility: 55,
          },
          strengthPoint: 'وضعت سقفًا للخسارة المحتملة.',
          improvementNote: 'المساهمة في كيان غير مرخص يفتقر للشفافية تظل قرارًا خاطئًا منهجيًا حتى لو صغر المبلغ، وقد تغريك أرباح الجولة الأولى بضخ مدخراتك لاحقًا.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: إغراء الجولة الثانية قبل الانهيار',
        narrative:
          'بعد شهرين، أرسل لك «أبو طلال» رسالة تفيد بأن ربحك 40% جاهز، لكنه يعرض عليك «مضاعفة الربح» إذا تركت رأس المال والأرباح لدورة إضافية.',
        newInfoTitle: 'إشارة تحذير حرجة',
        newInfoDetail:
          'أحد المساهمين الذين طلبوا سحب أصل أموالهم نقدًا يتعرض للمماطلة منذ أسبوعين.',
        promptQuestion: 'ماذا تفعل في هذه اللحظة؟',
        options: [
          {
            id: 'daily_05_a1',
            label: 'المطالبة الفورية بسحب أصل رأس مالك كاملًا وعدم تركه ليوم إضافي',
            philosophy: 'إدراك الإشارة التحذيرية والانسحاب الفوري',
            decisionQualityScore: 84,
            outcomeQualityScore: 68,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 86,
              alternative_generation: 78,
              consequence_foresight: 86,
              stakeholder_empathy: 75,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'قرأت مؤشر شح السيولة وتداركت الموقف قبل الانهيار الكامل.',
            improvementNote: 'حتى لو استرددت جزءًا من مالك، فإن الدخول الأول كان مقامرة عالية الخطورة.',
            endingKey: 'E3',
          },
          {
            id: 'daily_05_a2',
            label: 'ترك المبلغ والأرباح وإضافة مدخرات جديدة طمعًا في المضاعفة',
            philosophy: 'الطمع المفرط وتجاهل مؤشرات الانهيار',
            decisionQualityScore: 25,
            outcomeQualityScore: 18,
            skillImpacts: {
              logical_analysis: 25,
              critical_thinking: 22,
              alternative_generation: 25,
              consequence_foresight: 20,
              stakeholder_empathy: 30,
              cognitive_flexibility: 22,
            },
            strengthPoint: 'لا توجد نقطة قوة.',
            improvementNote: 'الأرباح الدفترية الوهمية هي الأداة الرئيسية لمنع الضحايا من سحب أموالهم حتى ينهار المخطط.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: توظيف المدخرات في بديل نظامي',
        narrative:
          'اقتنع أحد أصدقائك بكلامك وتراجع عن التحويل، بينما مضى الآخران. وأصبحت تفكر في كيفية استثمار مدخراتك بطريقة سليمة.',
        newInfoTitle: 'بدائل استثمارية مرخصة',
        newInfoDetail:
          'تتوفر صناديق استثمارية مرخصة ومتنوعة المخاطر بعوائد سنوية منطقية وشفافية كاملة.',
        promptQuestion: 'كيف تدير مدخراتك وعلاقتك بأصدقائك؟',
        options: [
          {
            id: 'daily_05_b1',
            label: 'توزيع المدخرات في قنوات استثمارية مرخصة وشفافة، وعدم الشماتة بأصدقائك عند تعثر الصندوق الوهمي لاحقًا',
            philosophy: 'الانضباط المالي والنبل الأخلاقي مع الأصدقاء',
            decisionQualityScore: 96,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 96,
              critical_thinking: 96,
              alternative_generation: 92,
              consequence_foresight: 96,
              stakeholder_empathy: 94,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'حميت مالك ومال صديقك الذي استمع للدليل، وحفظت المودة مع الجميع.',
            improvementNote: 'استمر في تطبيق قاعدة: لا استثمار بلا ترخيص وفهم لنموذج الربح.',
            endingKey: 'E1',
          },
          {
            id: 'daily_05_b2',
            label: 'الندم وتغيير رأيك للدخول معهم بعد سماعك أنهم استلموا دفعة أولى',
            philosophy: 'الانهيار أمام إغراء النتائج قصيرة الأجل',
            decisionQualityScore: 38,
            outcomeQualityScore: 30,
            skillImpacts: {
              logical_analysis: 38,
              critical_thinking: 35,
              alternative_generation: 38,
              consequence_foresight: 32,
              stakeholder_empathy: 45,
              cognitive_flexibility: 35,
            },
            strengthPoint: 'لا توجد نقطة قوة في التخلي عن المعايير السليمة بسبب نتيجة مؤقتة.',
            improvementNote: 'نجاح المقامر في الجولة الأولى لا يجعل المقامرة قرارًا سليمًا؛ هذا خلط خطير بين النتيجة والقرار.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: اختبار الطمع بعد الربح الصغير',
        narrative:
          'استلمت 800 دولار كربح على مبلغك التجريبي، وألحّ عليك الأصدقاء أن ترفع مساهمتك إلى 20 ألف دولار في الجولة الجديدة.',
        newInfoTitle: 'غياب أي مستندات حقيقية',
        newInfoDetail:
          'لا يزال المشغل يرفض تقديم أي قوائم مالية أو عقود نظامية.',
        promptQuestion: 'كيف تتصرف بعد استلام الربح الأول؟',
        options: [
          {
            id: 'daily_05_c1',
            label: 'سحب أصل الـ2,000 دولار فورًا والخروج النهائي لثبوت غياب الشفافية والترخيص',
            philosophy: 'عدم الانخداع بالنتيجة المحظوظة الأولى',
            decisionQualityScore: 88,
            outcomeQualityScore: 86,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 90,
              alternative_generation: 84,
              consequence_foresight: 88,
              stakeholder_empathy: 82,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'تغلبت على طعم الربح الأول وفصلت بين الحظ المؤقت وسلامة المنهج.',
            improvementNote: 'تجنب الدخول التجريبي في الكيانات غير النظامية مستقبلًا.',
            endingKey: 'E1',
          },
          {
            id: 'daily_05_c2',
            label: 'ضخ 20 ألف دولار من مدخراتك الأساسية بعد أن «تأكدت بالتجربة» من نزول الأرباح',
            philosophy: 'الوقوع في فخ الاستقراء الساذج (تعميم الجولة الأولى)',
            decisionQualityScore: 32,
            outcomeQualityScore: 22,
            skillImpacts: {
              logical_analysis: 30,
              critical_thinking: 28,
              alternative_generation: 32,
              consequence_foresight: 25,
              stakeholder_empathy: 40,
              cognitive_flexibility: 28,
            },
            strengthPoint: 'لا توجد نقطة قوة.',
            improvementNote: 'ابتلعت الطعم تمامًا كما صممه المحتال: دفع ربح على مبلغ صغير لاجتذاب المدخرات الكبيرة.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'daily_05_e1',
        title: 'نجاة رأس المال وبصيرة تميز بين الحظ والمنهج',
        summary:
          'بعد أربعة أشهر توقف «أبو طلال» عن الدفع واختفى بأموال المساهمين، بينما بقيت مدخراتك آمنة وتنمو في قنوات نظامية مرخصة.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 95,
        outcomeQuality: 95,
        decisionVsOutcomeExplanation:
          'رفض الفرصة رغم تحقيقها ربحًا مؤقتًا للآخرين في البداية يثبت أنك تقيم «جودة القرار ومخاطره البنيوية» لا «النتيجة الظرفية المؤقتة».',
        longTermImpact: 'حماية ثروتك الشخصية واكتساب مناعة ضد الفقاعات المالية.',
        stakeholderReactions: [
          { stakeholder: 'صديقك الذي استمع لنصيحتك', reaction: 'امتنان عميق لأن فحصك النظامي أنقذ مدخرات عمره.' },
        ],
      },
      E2: {
        id: 'daily_05_e2',
        title: 'خسارة المدخرات في مخطط غير نظامي',
        summary:
          'تبخرت الأموال المودعة بعد توقف تدفق المساهمين الجدد، ودخل المشاركون في نزاعات قضائية طويلة بلا ضمانات.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 32,
        outcomeQuality: 22,
        decisionVsOutcomeExplanation:
          'الاعتماد على حماس الأصدقاء والأرباح الأولى بدل الفحص القانوني والمالي هو الطريق الأسرع لخسارة المدخرات.',
        longTermImpact: 'خسارة مالية قاسية تستغرق سنوات لتعويضها.',
        stakeholderReactions: [
          { stakeholder: 'المجموعة', reaction: 'صدمة وندم بعد اكتشاف أن الأرباح الأولى دفعت من أموال الجدد.' },
        ],
      },
      E3: {
        id: 'daily_05_e3',
        title: 'استرداد جزئي بشق الأنفس بعد درس قاسٍ',
        summary:
          'تمكنت من استرداد جزء من رأس مالك قبل الإغلاق النهائي بأيام، وخرجت بدرس لا يُنسى في فحص الشرعية المالية.',
        outcomeType: 'weak_decision_good_outcome',
        decisionQuality: 60,
        outcomeQuality: 70,
        decisionVsOutcomeExplanation:
          'مثال كلاسيكي على أن النجاة الجزئية بالحظ أو الهروب المبكر لا تعني أن قرار الدخول الأصلي كان قرارًا جيدًا!',
        longTermImpact: 'توبة مالية من الاستثمارات غير المرخصة.',
        stakeholderReactions: [
          { stakeholder: 'أنت', reaction: 'إدراك عميق للفرق بين القرار الجيد والنتيجة المحظوظة.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'قائمة الفحص الثلاثي قبل أي استثمار (الترخيص · نموذج العمل · الاستدامة)',
      explanation:
        'لا تسأل «من ربح في الشهر الماضي؟» بل اسأل: (1) هل الكيان مرخص نظاميًا لجمع الأموال؟ (2) من أين يتولد العائد اقتصاديًا؟ (3) لماذا يدفعون 240% سنويًا للأفراد لو كان بإمكانهم التمويل من البنوك بـ8%؟',
    },
    coreLesson:
      'النتيجة الجيدة المؤقتة (ربح الجولة الأولى) لا تجعل القرار السيئ قرارًا جيدًا؛ الخلط بين النتيجة وجودة القرار هو أخطر فخ في التفكير المالي.',
    practicalExercise: {
      question: 'تذكر قرارًا اتخذه شخص حولك بطريقة متهورة لكنه نجح بالصدفة:',
      reflectionPrompts: [
        'لماذا يميل الناس لتقليد «الناجحين بالحظ» وتجاهل المخاطر التي كادت تدمرهم؟',
        'ما السؤال الاقتصادي البسيط الذي يكشف زيف العوائد المبالغ فيها؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_probabilistic', 'acad_logical_fallacies'],
  },
];

export const DAILY_SCENARIOS: Scenario[] = dailyBlueprints.map(
  buildScenarioFromBlueprint
);
