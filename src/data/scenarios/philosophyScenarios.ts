import { Scenario } from '../../types/bousalah';
import { buildScenarioFromBlueprint, ScenarioBlueprint } from './scenarioBuilder';

const philosophyBlueprints: ScenarioBlueprint[] = [
  {
    id: 'phil_01',
    worldId: 'philosophy',
    title: 'معضلة الخوارزمية الطبية وتوزيع الدواء النادر',
    subtitle: 'العدالة مقابل المنفعة العامة عندما لا تكفي الموارد للجميع',
    difficulty: 5,
    estimatedMinutes: 6,
    decisionType: 'معضلات أخلاقية وعدالة توزيعية',
    targetSkills: ['critical_thinking', 'logical_analysis', 'stakeholder_empathy'],
    patternBreakerFor: 'short_termism',
    initialSituation:
      'أنت عضو في لجنة أخلاقيات مستشفى إقليمي خلال نقص حاد ومؤقت في دواء حيوي يكفي 60 مريضًا فقط لمدة أسبوعين، بينما يوجد 100 مريض مسجل. طُرحت أمامك ثلاث قواعد للتوزيع: (1) الأسبقية الزمنية في التسجيل، (2) إعطاء الأولوية لمن تمنحهم الجرعة أعلى فرصة نجاة وسنوات حياة أطول (المنفعة القصوى)، (3) إعطاء الأولوية لأصحاب الحالات الأشد حرجًا الآن وإن كانت فرص استجابتهم أقل.',
    knownFacts: [
      'إمدادات الدواء ستعود لطبيعتها الكاملة بعد 14 يومًا بالضبط.',
      'بعض المرضى المسجلين يمكن أن تستقر حالتهم ببديل علاجي مؤقت لمدة أسبوعين دون خطر دائم.',
      'تطبيق قاعدة واحدة عمياء (كالأسبقية الزمنية فقط) قد يمنح الدواء لمريض مستقر ويحرم مريضًا حرجًا قابلًا للإنقاذ الكامل.',
    ],
    missingInformation: [
      'كم عدد المرضى من بين الـ100 الذين يمكنهم استخدام البديل المؤقت بأمان لمدة 14 يومًا، وهل يمكن تقسيم الجرعة الوقائية لبعض الفئات؟',
    ],
    hiddenAssumptions: [
      'افتراض أن جميع المرضى الـ100 يحتاجون نفس الجرعة الكاملة في نفس اللحظة ولا يملكون بديلًا مؤقتًا.',
      'افتراض أن العدالة الأخلاقية تتطلب اختيار مبدأ واحد متطرف وإهمال بقية المبادئ.',
    ],
    stakeholders: [
      {
        name: 'المرضى ذوو الحالات الحرجة القابلة للإنقاذ',
        role: 'الأكثر تضررًا من التأجيل',
        declaredPosition: 'حياتنا تتوقف على الحصول على الدواء هذا الأسبوع.',
        hiddenInterest: 'عدم استبعادهم بسبب تأخر ساعة تسجيلهم.',
      },
      {
        name: 'الفريق الطبي والمجتمع',
        role: 'حماة الثقة الأخلاقية',
        declaredPosition: 'نحتاج معيارًا شفافًا وعادلًا لا يخضع للمحسوبية أو العشوائية.',
        hiddenInterest: 'تجنب العبء الأخلاقي للاختيار الفردي غير المقنن.',
      },
    ],
    conflictingGoals: [
      'إنقاذ أكبر عدد ممكن من الأرواح وتقليل الضرر الدائم (المنفعة الطبية).',
      'احترام المساواة الإنسانية وعدم التمييز التعسفي بين المرضى (العدالة).',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: صياغة المبدأ الأخلاقي للتوزيع',
      narrative:
        'اللجنة منقسمة بين أنصار «الأسبقية الزمنية» وأنصار «النفعية الصرفة»، وينتظرون صياغتك للمعيار المعتمد.',
      promptQuestion: 'أي إطار تختار لحسم معيار التوزيع؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: مراجعة الملفات السريرية للـ100 مريض مع الصيادلة السريريين',
        revealedText:
          'كشف الفحص السريري الدقيق أن 35 مريضًا من المسجلين في مرحلة مبكرة يمكن تثبيت حالتهم بالبديل العلاجي لمدة 14 يومًا بأمان تام، مما يترك 65 مريضًا فقط يحتاجون الدواء الأصلي الآن، ومع ضبط الجرعة حسب الوزن السريري تكفي الكمية الـ65 مريضًا بالكامل!',
        costNote: 'ساعتان من الفرز الطبي الدقيق (Medical Triage).',
        skillBonus: { critical_thinking: 10, alternative_generation: 10 },
      },
      options: [
        {
          id: 'phil_01_o1',
          label: 'اعتماد قاعدة «من سجل أولًا يأخذ أولًا» بصرامة دون نظر لشدة الحالة أو توفر البديل',
          philosophy: 'المساواة الإجرائية الشكلية العمياء عن النتائج',
          decisionQualityScore: 44,
          outcomeQualityScore: 36,
          skillImpacts: {
            logical_analysis: 48,
            critical_thinking: 42,
            alternative_generation: 35,
            consequence_foresight: 38,
            stakeholder_empathy: 42,
            cognitive_flexibility: 40,
          },
          strengthPoint: 'تجنبت الحكم التقديري بين الأشخاص.',
          improvementNote: 'العدالة الشكلية التي تعطي دواءً نادرًا لمن يتحمل الانتظار وتحرم من يموت غدًا ليست عدالة بل هروب من المسؤولية الأخلاقية.',
          unexaminedAssumption: 'افترضت أن تساوي الناس في الكرامة يعني تساويهم في الإلحاح الطبي اللحظي.',
          leadsToBranch: 'A',
        },
        {
          id: 'phil_01_o2',
          label: 'الفرز السريري متعدد المعايير: تحويل الحالات المستقرة للبديل الآمن لـ14 يومًا، وتخصيص الدواء الأصلي للحالات الحرجة القابلة للاستجابة وفق بروتوكول شفاف ومعلن',
          philosophy: 'التكامل بين العدالة والمنفعة عبر الفرز الطبي الدقيق (Ethical Triage)',
          decisionQualityScore: 96,
          outcomeQualityScore: 95,
          skillImpacts: {
            logical_analysis: 96,
            critical_thinking: 95,
            alternative_generation: 96,
            consequence_foresight: 95,
            stakeholder_empathy: 94,
            cognitive_flexibility: 94,
          },
          strengthPoint: 'فحصت حقيقة الندرة أولًا (من يحتاج الدواء الآن حصرًا ومن يملك بديلًا مؤقتًا)، فأنقذت الجميع دون ظلم.',
          improvementNote: 'اشرح للمرضى المحولين للبديل المؤقت أن حصتهم من الدفعة القادمة محجوزة كأولوية أولى.',
          leadsToBranch: 'B',
        },
        {
          id: 'phil_01_o3',
          label: 'استبعاد كبار السن تلقائيًا وتخصيص الدواء للشباب فقط بحجة إنتاجيتهم المستقبلية',
          philosophy: 'النفعية الاقتصادية المختزلة التي تميز حسب العمر',
          decisionQualityScore: 42,
          outcomeQualityScore: 38,
          skillImpacts: {
            logical_analysis: 50,
            critical_thinking: 45,
            alternative_generation: 38,
            consequence_foresight: 42,
            stakeholder_empathy: 30,
            cognitive_flexibility: 38,
          },
          strengthPoint: 'حاولت تطبيق معيار حسابي.',
          improvementNote: 'اختزال قيمة الإنسان في عمره أو إنتاجيته الاقتصادية ينتهك الكرامة الإنسانية ويتجاهل الاستجابة الطبية الفعلية لكل حالة.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: تدهور حالات حرجة جاءت متأخرة في القائمة',
        narrative:
          'بسبب قاعدة الأسبقية الزمنية، استلم الدواء 25 مريضًا مستقرًا تمامًا، بينما دخل 10 مرضى مسجلون بعدهم في مضاعفات خطيرة.',
        newInfoTitle: 'مبادرة الصيدلة السريرية',
        newInfoDetail:
          'أفاد الصيادلة بأن المرضى المستقرين المتبقين يرحبون بأخذ البديل المؤقت لأسبوعين إذا طُمئنوا طبيًا لإنقاذ الحالات الحرجة.',
        promptQuestion: 'هل تعدل البروتوكول الآن؟',
        options: [
          {
            id: 'phil_01_a1',
            label: 'تعديل البروتوكول فورًا لفرز الإلحاح الطبي وتوفير البديل الآمن للمستقرين مع ضمان أولويتهم في شحنة الأسبوعين',
            philosophy: 'تصحيح القاعدة الإجرائية لحماية الأرواح',
            decisionQualityScore: 88,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 88,
              alternative_generation: 86,
              consequence_foresight: 86,
              stakeholder_empathy: 90,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'قدمت حفظ الحياة على الجمود الإجرائي.',
            improvementNote: 'التحقق من البدائل الطبية المتاحة قبل إقرار القاعدة كان سيحمي الحالات العشر منذ اليوم الأول.',
            endingKey: 'E3',
          },
          {
            id: 'phil_01_a2',
            label: 'رفض التعديل بحجة أن تغيير القاعدة بعد إعلانها يربك النظام الإداري',
            philosophy: 'عبادة الإجراء على حساب الغاية الإنسانية',
            decisionQualityScore: 28,
            outcomeQualityScore: 20,
            skillImpacts: {
              logical_analysis: 32,
              critical_thinking: 28,
              alternative_generation: 25,
              consequence_foresight: 25,
              stakeholder_empathy: 22,
              cognitive_flexibility: 20,
            },
            strengthPoint: 'لا توجد نقطة قوة أخلاقية أو منطقية.',
            improvementNote: 'الإجراءات وُضعت لخدمة حياة الإنسان، لا ليُضحى بالإنسان من أجل ثبات الإجراء.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: الشفافية وحوكمة الاستثناءات',
        narrative:
          'نجح بروتوكول الفرز السريري وتعديل الجرعات في تغطية جميع الحالات الحرجة، واستقر الـ35 مريضًا على البديل المؤقت.',
        newInfoTitle: 'ضغط نفوذ خارجي',
        newInfoDetail:
          'اتصلت شخصية نافذة تطلب صرف الدواء الأصلي لقريب لها حالته مستقرة ومشمولة بالبديل الآمن.',
        promptQuestion: 'كيف تتعامل مع هذا الطلب الاستثنائي؟',
        options: [
          {
            id: 'phil_01_b1',
            label: 'الرفض المهني الحازم لأي استثناء خارج المعيار السريري المعلن، وشرح كفاية البديل الطبي لحالته',
            philosophy: 'نزاهة تطبيق المعيار وحماية العدالة المؤسسية',
            decisionQualityScore: 97,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 96,
              critical_thinking: 96,
              alternative_generation: 94,
              consequence_foresight: 96,
              stakeholder_empathy: 95,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'حميت شرعية النظام الأخلاقي؛ فالمعيار العادل ينهار إذا دخله استثناء واحد بالمحسوبية.',
            improvementNote: 'وثّق جميع قرارات اللجنة بتوقيع جماعي لمنع الضغط الفردي.',
            endingKey: 'E1',
          },
          {
            id: 'phil_01_b2',
            label: 'منحه جرعة استثنائية سرًا لتفادي إزعاجه',
            philosophy: 'المحاباة المقوضة للعدالة',
            decisionQualityScore: 38,
            outcomeQualityScore: 42,
            skillImpacts: {
              logical_analysis: 42,
              critical_thinking: 40,
              alternative_generation: 38,
              consequence_foresight: 35,
              stakeholder_empathy: 40,
              cognitive_flexibility: 40,
            },
            strengthPoint: 'تجنبت ضغط المتصل.',
            improvementNote: 'خرق المعيار الطبي لصالح النفوذ يهدم الثقة الأخلاقية في المستشفى بالكامل.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: الاعتراض الأخلاقي والطبي على معيار العمر',
        narrative:
          'اعترض الأطباء على استبعاد مريض في الستين من عمره حالته حرجة واستجابته للدواء ممتازة، مقابل منح الدواء لشاب حالته مستقرة وتتحمل الانتظار أسبوعين.',
        newInfoTitle: 'مراجعة المعيار',
        newInfoDetail:
          'الجمعية الطبية تؤكد أن المعيار الأخلاقي يعتمد على «الحاجة العاجلة والجدوى السريرية» لا على الفئة العمرية المجردة.',
        promptQuestion: 'كيف تصحح المعيار؟',
        options: [
          {
            id: 'phil_01_c1',
            label: 'إلغاء شرط العمر، واعتماد معيار «الإلحاح السريري والقدرة على الانتظار بالبديل الآمن» لجميع الأعمار',
            philosophy: 'الرجوع للمعيار الطبي الإنساني العادل',
            decisionQualityScore: 88,
            outcomeQualityScore: 86,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 88,
              alternative_generation: 86,
              consequence_foresight: 88,
              stakeholder_empathy: 90,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'تراجعت عن التعميم العمري المجحف لصالح التقييم السريري العادل.',
            improvementNote: 'تجنب التصنيفات الديموغرافية الصماء في القرارات الأخلاقية.',
            endingKey: 'E1',
          },
          {
            id: 'phil_01_c2',
            label: 'الإصرار على معيار العمر لتبسيط الحساب الإداري',
            philosophy: 'الاختزال البيروقراطي للكرامة الإنسانية',
            decisionQualityScore: 34,
            outcomeQualityScore: 28,
            skillImpacts: {
              logical_analysis: 36,
              critical_thinking: 32,
              alternative_generation: 30,
              consequence_foresight: 30,
              stakeholder_empathy: 25,
              cognitive_flexibility: 28,
            },
            strengthPoint: 'سهولة الحساب.',
            improvementNote: 'سهولة الحساب الإداري لا تبرر ظلم مريض حرج قابل للشفاء.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'phil_01_e1',
        title: 'تكامل أخلاقي وعلمي عبر الأزمة دون خسارة روح واحدة',
        summary:
          'بفضل الفرز السريري الدقيق وتوظيف البديل المؤقت للحالات المستقرة مع رفض أي محسوبية، عبر الـ100 مريض أزمة الأسبوعين بسلام تام حتى وصلت الشحنة الجديدة.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 96,
        outcomeQuality: 96,
        decisionVsOutcomeExplanation:
          'بدل الاستسلام لمعضلة فلسفية نظرية صماء، فحصت الحقائق الطبية الدقيقة فحولتها من معركة صفرية إلى حل تكاملي عادل.',
        longTermImpact: 'اعتماد بروتوكول المستشفى كنموذج وطني لإدارة أزمات نقص الأدوية.',
        stakeholderReactions: [
          { stakeholder: 'المرضى والأطباء', reaction: 'ثقة عالية في عدالة المستشفى وحكمته الطبية والأخلاقية.' },
        ],
      },
      E2: {
        id: 'phil_01_e2',
        title: 'مأساة إنسانية بسبب القواعد الشكلية الجامدة',
        summary:
          'تضررت حالات حرجة كان يمكن إنقاذها بسهولة لو تم التمييز بين من يملك بديلًا مؤقتًا ومن لا يملك.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 36,
        outcomeQuality: 28,
        decisionVsOutcomeExplanation:
          'تطبيق قاعدة مبسطة (الأسبقية أو العمر) دون فحص البدائل السريرية يخلط بين التبسيط الإداري والعدالة الأخلاقية.',
        longTermImpact: 'أزمة ثقة ومساءلة أخلاقية قاسية.',
        stakeholderReactions: [
          { stakeholder: 'المجتمع والطاقم الطبي', reaction: 'شعور بالألم لحدوث مضاعفات كان يمكن منعها بالفرز الذكي.' },
        ],
      },
      E3: {
        id: 'phil_01_e3',
        title: 'نجاة أغلب الحالات بعد استدراك الثغرة المعيارية',
        summary:
          'تم إنقاذ الموقف في المرحلة الثانية بعد تعديل البروتوكول، مع درس عميق في أهمية التحصين الأخلاقي والعلمي منذ اللحظة الأولى.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 72,
        decisionVsOutcomeExplanation:
          'المرونة في تصحيح المعيار أنقذت الأرواح، وإن شاب المرحلة الأولى بعض الاضطراب.',
        longTermImpact: 'تحديث لوائح لجنة الأخلاقيات الطبية.',
        stakeholderReactions: [
          { stakeholder: 'اللجنة الطبية', reaction: 'اتفاق على إشراك الصيدلة السريرية قبل أي قرار توزيع.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'تفكيك الندرة الظاهرية قبل المفاضلة الحدية',
      explanation:
        'في كثير من المعضلات الأخلاقية، تبدو الموارد غير كافية لأننا نفترض أن الجميع يحتاجون نفس الشيء بنفس الدرجة في نفس اللحظة؛ الفحص الدقيق للبدائل والجرعات يحل نصف المعضلة قبل أن تبدأ.',
    },
    coreLesson:
      'العدالة الحقيقية ليست مساواة عمياء تتجاهل الفروق الجوهرية في الحاجة، ولا نفعية قاسية تهدر كرامة الضعفاء، بل بصيرة تجمع بين المبدأ والواقع.',
    practicalExercise: {
      question: 'فكر في موقف شعرت فيه أنك مضطر لظلم طرف لإنصاف طرف آخر:',
      reflectionPrompts: [
        'هل فحصت ما إذا كانت الندرة مطلقة فعلًا أم قابلة للحل بالجدولة الزمنية والبدائل المؤقتة؟',
        'ما الفرق بين «المساواة الحسابية» و«العدالة الأخلاقية»؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_first_principles', 'acad_critical_thinking'],
  },
  {
    id: 'phil_02',
    worldId: 'philosophy',
    title: 'الإبلاغ عن ثغرة بيئية في مصنع يوفر مئات الوظائف',
    subtitle: 'المسؤولية الأخلاقية بين المصلحة الاقتصادية العاجلة وسلامة المجتمع',
    difficulty: 4,
    estimatedMinutes: 5,
    decisionType: 'الأخلاق والمنفعة والمسؤولية',
    targetSkills: ['critical_thinking', 'consequence_foresight', 'alternative_generation'],
    initialSituation:
      'تعمل مهندس جودة في مصنع كبير بمدينة صغيرة يعيل 400 أسرة. اكتشفت أن إحدى وحدات الفلترة القديمة بدأت تسرب نسبة من المعادن الثقيلة تتجاوز الحد المسموح به بـ15% إلى مجرى مائي زراعي فرعي. استبدال الفلاتر يكلف 180 ألف دولار ويستغرق أسبوعًا، لكن مدير المصنع يخشى أن كشف الأمر الآن سيوقف خط الإنتاج ويطيح بمكافأة الربع السنوي.',
    knownFacts: [
      'التسرب الحالي بطيء ولكنه تراكمي ويضر بالتربة والمياه الجوفية على مدى الشهور القادمة.',
      'إغلاق المصنع نهائيًا بقرار عقابي خارجي سيقطع أرزاق 400 أسرة في المدينة.',
      'إصلاح الفلاتر داخليًا ممكن تقنيًا وماليًا دون إغلاق المصنع بالكامل لو تم بالتناوب بين خطي الإنتاج.',
    ],
    missingInformation: [
      'موقف مجلس إدارة الشركة الأم من مخاطر السمعة والغرامات البيئية التي تبلغ 2 مليون دولار لو اكتشفها التفتيش الحكومي.',
    ],
    hiddenAssumptions: [
      'افتراض أن خياراتك محصورة بين: التواطؤ الصامت على تسميم المياه أو تدمير المصنع وتشريد العمال.',
      'افتراض أن رأي مدير المصنع المباشر يمثل المصلحة الحقيقية لمجلس إدارة الشركة الأم.',
    ],
    stakeholders: [
      {
        name: 'سكان ومزارعو المنطقة',
        role: 'أصحاب الحق الصحي والبيئي',
        declaredPosition: 'الحق في مياه وتربة آمنة غير ملوثة.',
        hiddenInterest: 'تجنب الأمراض المزمنة وتلف المحاصيل.',
      },
      {
        name: 'العمال الـ400 وأسرهم',
        role: 'المعتمدون على بقاء المصنع',
        declaredPosition: 'المصنع هو مصدر رزقنا الوحيد في المدينة.',
        hiddenInterest: 'استمرار العمل في بيئة قانونية وآمنة.',
      },
    ],
    conflictingGoals: [
      'وقف التلوث البيئي وحماية صحة المجتمع فورًا.',
      'حماية المصنع والعمال من عقوبة الإغلاق الشامل.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: مواجهة طلب التكتّم',
      narrative:
        'مدير المصنع طلب منك شفهيا «تأجيل تسجيل القراءة في التقرير الرسمي إلى الربع القادم».',
      promptQuestion: 'كيف تتصرف تجاه هذا الطلب؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: إعداد خطة هندسية للاستبدال بالتناوب دون إيقاف المصنع وحساب غرامة التفتيش',
        revealedText:
          'أثبتت دراستك الهندسية أنه يمكن استبدال الفلاتر على مرحلتين خلال عطلتين أسبوعيتين دون توقف يوم عمل واحد، وأن التفتيش الدوري القادم بعد شهر سيفرض غرامة 2 مليون دولار وإغلاقًا قسريًا لو لم تُصلح!',
        costNote: 'ساعتان لإعداد المذكرة الهندسية والقانونية.',
        skillBonus: { alternative_generation: 9, logical_analysis: 8 },
      },
      options: [
        {
          id: 'phil_02_o1',
          label: 'توثيق القراءة رسميًا، وتقديم خطة «الإصلاح بالتناوب في عطلة الأسبوع» لمدير المصنع ولجنة السلامة في الشركة الأم موضحًا أنها تحمي الشركة من غرامة 2 مليون دولار',
          philosophy: 'الشجاعة الأخلاقية المدعومة بالحل الهندسي ولغة إدارة المخاطر',
          decisionQualityScore: 95,
          outcomeQualityScore: 94,
          skillImpacts: {
            logical_analysis: 95,
            critical_thinking: 94,
            alternative_generation: 96,
            consequence_foresight: 96,
            stakeholder_empathy: 92,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'رفضت التزوير الأخلاقي، وقدمت في الوقت نفسه مخرجًا هندسيًا وماليًا يجعل الإصلاح الفوري هو المصلحة العليا للشركة وللعمال وللبيئة.',
          improvementNote: 'احتفظ بنسخة موثقة من التقرير الفني.',
          leadsToBranch: 'B',
        },
        {
          id: 'phil_02_o2',
          label: 'الاستجابة لطلب المدير وإخفاء القراءة هذا الربع بحجة حماية وظائف العمال',
          philosophy: 'التبرير الأخلاقي الزائف للتواطؤ (Moral Rationalization)',
          decisionQualityScore: 34,
          outcomeQualityScore: 26,
          skillImpacts: {
            logical_analysis: 35,
            critical_thinking: 32,
            alternative_generation: 30,
            consequence_foresight: 28,
            stakeholder_empathy: 38,
            cognitive_flexibility: 35,
          },
          strengthPoint: 'تجنبت الصدام مع مديرك المباشر.',
          improvementNote: 'استخدام «مصلحة العمال» كستار لإخفاء تلوث سام يعرض المجتمع للخطر ويعرض العمال أنفسهم لإغلاق المصنع بالكامل عند أول تفتيش.',
          unexaminedAssumption: 'افترضت أن التستر يحمي العمال بينما هو يراكم كارثة تغلق المصنع نهائيًا.',
          patternSignal: 'short_termism',
          leadsToBranch: 'A',
        },
        {
          id: 'phil_02_o3',
          label: 'تسريب الخبر لوسائل الإعلام بشكل مثير للذعر قبل محاولة فرض الإصلاح عبر قنوات الحوكمة والسلامة',
          philosophy: 'التصعيد الإعلامي الصفري قبل استنفاد الحلول الإصلاحية الفعالة',
          decisionQualityScore: 60,
          outcomeQualityScore: 52,
          skillImpacts: {
            logical_analysis: 60,
            critical_thinking: 62,
            alternative_generation: 52,
            consequence_foresight: 55,
            stakeholder_empathy: 58,
            cognitive_flexibility: 58,
          },
          strengthPoint: 'رفضت السكوت عن الضرر البيئي.',
          improvementNote: 'حين تملك قناة حوكمة داخلية قادرة على إيقاف التسرب فورًا، فإن البدء بإثارة ذعر إعلامي قد يغلق المصنع قبل إصلاح الفلتر.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: زيارة التفتيش المفاجئة',
        narrative:
          'بعد ثلاثة أسابيع، وصلت لجنة تفتيش بيئي مفاجئة لأخذ عينات من المجرى المائي ومراجعة سجلات الجودة التي تحمل توقيعك.',
        newInfoTitle: 'المساءلة القانونية والأخلاقية',
        newInfoDetail:
          'إخفاء السجل الحقيقي أمام المفتشين يجعلك شريكًا قانونيًا في التستر الجنائي.',
        promptQuestion: 'ماذا تفعل في هذه اللحظة الحاسمة؟',
        options: [
          {
            id: 'phil_02_a1',
            label: 'تقديم القراءات الحقيقية للمفتشين ومجلس الإدارة مع خطة الاستبدال الفوري الجاهزة لتقليل العقوبة ومنع الإغلاق الدائم',
            philosophy: 'العودة للحقيقة ووقف التورط في التزوير',
            decisionQualityScore: 84,
            outcomeQualityScore: 66,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 84,
              alternative_generation: 80,
              consequence_foresight: 86,
              stakeholder_empathy: 84,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'رفضت التمادي في الكذب الرسمي أمام الجهات الرقابية.',
            improvementNote: 'لو تم التوثيق والإصلاح في الأسبوع الأول لوفرت على المصنع الغرامة والتوقف المؤقت.',
            endingKey: 'E3',
          },
          {
            id: 'phil_02_a2',
            label: 'تقديم سجلات معدلة للمفتشين لحماية المدير',
            philosophy: 'التورط في مخالفة أخلاقية وقانونية جسيمة',
            decisionQualityScore: 20,
            outcomeQualityScore: 15,
            skillImpacts: {
              logical_analysis: 22,
              critical_thinking: 20,
              alternative_generation: 20,
              consequence_foresight: 18,
              stakeholder_empathy: 20,
              cognitive_flexibility: 20,
            },
            strengthPoint: 'لا توجد أي نقطة قوة.',
            improvementNote: 'عينات المياه المخبرية لدى المفتشين ستكشف التلوث حتمًا، وسيتحول الأمر من عطل فني إلى جريمة تزوير.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: استجابة مجلس الإدارة الفورية',
        narrative:
          'ما إن اطلعت لجنة السلامة في الشركة الأم على مذكرتك التي تقارن بين (180 ألف دولار للإصلاح في عطلة الأسبوع) مقابل (2 مليون دولار غرامة وفضيحة بيئية)، حتى اعتمدت الميزانية فورًا وشكرت يقظتك، وتراجع مدير المصنع عن اعتراضه.',
        newInfoTitle: 'معالجة الأثر السابق',
        newInfoDetail:
          'تم استبدال الفلاتر بالكامل، وبقي فحص المجرى المائي للتأكد من عدم بقاء أي رواسب.',
        promptQuestion: 'كيف تستكمل مسؤوليتك المهنية؟',
        options: [
          {
            id: 'phil_02_b1',
            label: 'تنفيذ عملية تنظيف ومعالجة للمجرى الفرعي وتركيب حساسات تنبيه مبكر مربوطة مباشرة بلجنة السلامة المركزية',
            philosophy: 'الإصلاح الكامل للأثر وبناء حوكمة تمنع التستر مستقبلًا',
            decisionQualityScore: 97,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 96,
              critical_thinking: 96,
              alternative_generation: 95,
              consequence_foresight: 97,
              stakeholder_empathy: 95,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'حميت صحة المجتمع، وحافظت على وظائف الـ400 أسرة، وبنيت نظامًا تقنيًا يمنع أي مدير من إخفاء القراءات مستقبلًا.',
            improvementNote: 'نموذج رفيع للجمع بين النزاهة الأخلاقية والبراعة الهندسية.',
            endingKey: 'E1',
          },
          {
            id: 'phil_02_b2',
            label: 'الاكتفاء بتركيب الفلتر الجديد دون فحص الرواسب السابقة أو تحديث نظام الإبلاغ',
            philosophy: 'الاكتفاء بالحل الأدنى',
            decisionQualityScore: 70,
            outcomeQualityScore: 74,
            skillImpacts: {
              logical_analysis: 72,
              critical_thinking: 70,
              alternative_generation: 68,
              consequence_foresight: 70,
              stakeholder_empathy: 72,
              cognitive_flexibility: 70,
            },
            strengthPoint: 'أوقفت التسرب الجديد.',
            improvementNote: 'ربط الحساسات مركزيًا ضروري لمنع تكرار الضغوط الفردية.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: إدارة الأزمة بعد الضجة الإعلامية',
        narrative:
          'تسببت التغطية الإعلامية في تعليق عمل المصنع مؤقتًا وقلق شديد بين الـ400 أسرة، وشكلت الشركة الأم لجنة تحقيق عاجلة.',
        newInfoTitle: 'طلب الحل الفني لإعادة الفتح',
        newInfoDetail:
          'الجهات الرقابية تشترط خطة هندسية موثقة ومراقبة مستقلة لإعادة تشغيل الخطوط.',
        promptQuestion: 'كيف تسهم في حل الأزمة الآن؟',
        options: [
          {
            id: 'phil_02_c1',
            label: 'تقديم خطة الاستبدال الفوري ونظام الرقابة الآلي المستقل لإعادة فتح المصنع بأمان خلال أسبوع',
            philosophy: 'توجيه الضغط الرقابي نحو إصلاح جذري سريع يحمي العمال والبيئة',
            decisionQualityScore: 86,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 85,
              alternative_generation: 86,
              consequence_foresight: 85,
              stakeholder_empathy: 88,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'حولت الأزمة إلى إصلاح موثق وأعدت العمال لوظائفهم في بيئة نظيفة.',
            improvementNote: 'إرفاق الحل الهندسي عبر قنوات الحوكمة أولًا كان سيحقق نفس النتيجة دون ترويع أسر العمال.',
            endingKey: 'E3',
          },
          {
            id: 'phil_02_c2',
            label: 'الاستقالة وترك المصنع والعمال يواجهون الإغلاق وحدهم',
            philosophy: 'التخلي عن المساهمة في الحل بعد تفجير الأزمة',
            decisionQualityScore: 48,
            outcomeQualityScore: 42,
            skillImpacts: {
              logical_analysis: 50,
              critical_thinking: 48,
              alternative_generation: 42,
              consequence_foresight: 45,
              stakeholder_empathy: 42,
              cognitive_flexibility: 45,
            },
            strengthPoint: 'نأيت بنفسك عن الصراع.',
            improvementNote: 'الأخلاق المهنية الكاملة لا تكتفي بكشف الخطأ، بل تسهم في بناء الحل الآمن.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'phil_02_e1',
        title: 'نزاهة أخلاقية وحل هندسي يحمي البيئة وأرزاق الناس معًا',
        summary:
          'تم استبدال الفلاتر في عطلة نهاية الأسبوع دون توقف المصنع، وتطهير المجرى المائي، وربط الحساسات بلجنة السلامة المركزية، وحظيت بترقية لقيادة سلامة العمليات.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 96,
        outcomeQuality: 96,
        decisionVsOutcomeExplanation:
          'رفضت ثنائية (التواطؤ على التلوث أو تشريد العمال)، وصغت حلًا تقنيًا وحوكميًا جعل الفضيلة الأخلاقية متطابقة مع المصلحة المؤسسية.',
        longTermImpact: 'بيئة نظيفة ومصنع مستدام يعمل تحت رقابة آلية شفافة.',
        stakeholderReactions: [
          { stakeholder: 'المجتمع والعمال', reaction: 'حماية صحة الأهالي واستمرار وظائف الـ400 أسرة بأمان.' },
          { stakeholder: 'مجلس الإدارة', reaction: 'تقدير كبير لإنقاذ الشركة من كارثة بيئية وقانونية.' },
        ],
      },
      E2: {
        id: 'phil_02_e2',
        title: 'كارثة بيئية وإغلاق عقابي شامل للمصنع',
        summary:
          'أظهر فحص المياه الرسمي التلوث وتلاعب السجلات، ففُرضت غرامة قاسية وأُغلق المصنع ثلاثة أشهر، ليخسر الجميع: البيئة، والشركة، والعمال.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 30,
        outcomeQuality: 22,
        decisionVsOutcomeExplanation:
          'التنازل عن المبدأ الأخلاقي بحجة «حماية المصلحة القريبة» ينتهي غالبًا بتدمير المبدأ والمصلحة معًا.',
        longTermImpact: 'مساءلة قانونية وتضرر المجتمع المحلي.',
        stakeholderReactions: [
          { stakeholder: 'العمال والمجتمع', reaction: 'شعور بالخيانة لأن التستر هو الذي أدى لإغلاق المصنع.' },
        ],
      },
      E3: {
        id: 'phil_02_e3',
        title: 'إصلاح بيئي بعد هزة تنظيمية ومالية',
        summary:
          'توقف التسرب وتم تركيب الفلاتر الجديدة، لكن التأخر الأول أو غياب التدرج الحوكمي كلف المصنع غرامة جزئية وتوقفًا مؤقتًا.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 70,
        decisionVsOutcomeExplanation:
          'انتصرت الحقيقة البيئية في النهاية مع تحمل تكلفة اضطراب كان يمكن تقليله.',
        longTermImpact: 'تشديد الرقابة البيئية المستقلة.',
        stakeholderReactions: [
          { stakeholder: 'الجهات الرقابية', reaction: 'اعتماد خطة الإصلاح بعد التحقق الميداني.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'قرن الموقف الأخلاقي الحازم بالبديل الهندسي وحساب مخاطر التستر',
      explanation:
        'حين يطلب منك مسؤول مباشر التغاضي عن خطأ خطير، لا تكتفِ بالجدال اللفظي؛ وثّق القراءة، وصمّم خطة إصلاح عملية، واعرضها على مستوى الحوكمة الأعلى بلغة المخاطر القانونية والمالية.',
    },
    coreLesson:
      'أخطر الخدع النفسية هي إقناع النفس بأن التنازل عن الأخلاق ضروري لحماية المصلحة؛ فالتستر على الفساد أو الضرر يدمر المصلحة نفسها بأضعاف مضاعفة.',
    practicalExercise: {
      question: 'فكر في موقف مهني أو حياتي تعارضت فيه القيم مع المصلحة السريعة:',
      reflectionPrompts: [
        'ما الذرائع النبيلة الظاهرية التي يستخدمها الناس أحيانًا لتبرير الصمت عن الخطأ؟',
        'كيف يمنحك إتقانك المهني قدرة على ابتكار حلول تحفظ المبدأ دون تدمير المؤسسة؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_second_order', 'acad_first_principles'],
  },
  {
    id: 'phil_03',
    worldId: 'philosophy',
    title: 'الحقيقة الكاملة أم الطمأنينة في لحظة أزمة',
    subtitle: 'أخلاقيات الشفافية وإدارة المعلومات الحساسة دون خداع أو ترويع',
    difficulty: 3,
    estimatedMinutes: 4,
    decisionType: 'الحقيقة والمسؤولية الأخلاقية',
    targetSkills: ['stakeholder_empathy', 'critical_thinking', 'alternative_generation'],
    initialSituation:
      'أنت مدير مدرسة، وأثناء رحلة مدرسية خارجية لـ40 طالبًا تعطلت الحافلة في منطقة آمنة تمامًا ولكن ضعيفة التغطية الهاتفية، مما سيؤخر عودة الطلاب 3 ساعات عن الموعد المقرر. أحد المعلمين يقترح إرسال رسالة للأهالي تقول: «مددنا وقت الأنشطة الترفيهية 3 ساعات لسعادة الطلاب» لتجنب قلق الأمهات، بينما يقترح آخر إرسال رسالة مقتضبة: «الحافلة تعطلت في الطريق ولا نعلم متى نصل».',
    knownFacts: [
      'الطلاب في مكان آمن تمامًا برفقة المعلمين وتتوفر لهم المياه والوجبات.',
      'حافلة بديلة انطلقت بالفعل وستصل خلال ساعتين.',
      'الكذب بشأن «تمديد الترفيه» سينكشف فور عودة الطلاب وحديثهم مع أهاليهم.',
    ],
    missingInformation: [
      'إمكانية توفير رقم اتصال أرضي في الاستراحة التي يتواجد فيها الطلاب لطمأنة أي ولي أمر قلق.',
    ],
    hiddenAssumptions: [
      'افتراض أن الخيار الوحيد هو إما «كذبة بيضاء مريحة» أو «حقيقة مخيفة ومبتورة».',
      'افتراض أن إخفاء الحقيقة لحماية مشاعر الآخرين يبني الثقة، بينما هو يهدمها عند أول انكشاف.',
    ],
    stakeholders: [
      {
        name: 'أولياء الأمور',
        role: 'أصحاب الحق في المعرفة والاطمئنان',
        declaredPosition: 'نريد الاطمئنان الصادق على سلامة أبنائنا وموعد عودتهم.',
        hiddenInterest: 'لا يغفرون للمدرسة إذا اكتشفوا أنها كذبت عليهم بشأن وضع أبنائهم.',
      },
      {
        name: 'إدارة المدرسة',
        role: 'المؤتمنة على الطلاب',
        declaredPosition: 'تجنب الفوضى والهلع مع الحفاظ على مصداقية المدرسة.',
        hiddenInterest: 'استمرار ثقة الأهالي في الرحلات والأنشطة القادمة.',
      },
    ],
    conflictingGoals: [
      'الالتزام بالصدق التام وعدم خداع الأهالي.',
      'منع انتشار الذعر والقلق غير المبرر بين الأسر.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: صياغة رسالة التواصل مع الأهالي',
      narrative:
        'موعد العودة الأصلي يقترب، وعليك اعتماد نص الرسالة التي ستُرسل الآن لجميع أولياء الأمور.',
      promptQuestion: 'أي صياغة تعتمد؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: التحقق من الموقع الدقيق للحافلة البديلة وصورة للطلاب في الاستراحة',
        revealedText:
          'الحافلة البديلة على بُعد 75 دقيقة فقط عبر نظام التتبع، والطلاب يتناولون الغداء في استراحة مغلقة ومكيفة ويلعبون مسابقات ثقافية بهدوء.',
        costNote: '3 دقائق للتأكد من المعطيات المطمئنة.',
        skillBonus: { stakeholder_empathy: 9, critical_thinking: 7 },
      },
      options: [
        {
          id: 'phil_03_o1',
          label: 'إرسال الحقيقة المقرونة بالطمأنينة والحل: «الطلاب بخير تام وفي استراحة آمنة يتناولون الغداء (مرفق صورة)، حدث عطل فني بسيط بالحافلة وانطلقت الحافلة البديلة بالفعل ليكون الوصول الساعة 7:00 مساءً»',
          philosophy: 'الصدق المسؤول (الجمع بين الحقيقة الكاملة وسياق الطمأنينة وخطة الحل)',
          decisionQualityScore: 96,
          outcomeQualityScore: 95,
          skillImpacts: {
            logical_analysis: 94,
            critical_thinking: 94,
            alternative_generation: 96,
            consequence_foresight: 96,
            stakeholder_empathy: 96,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'قدمت الحقيقة كاملة دون تهويل، ورتبت عناصر الرسالة لتبدأ بالطمأنينة (الطلاب بخير) ثم السبب ثم الحل المؤكد.',
          improvementNote: 'أرسل تحديثًا ثانيًا عند ركوب الحافلة البديلة.',
          leadsToBranch: 'B',
        },
        {
          id: 'phil_03_o2',
          label: 'إرسال كذبة «تمديد الوقت الترفيهي» لتجنيب الأهالي أي قلق لحظي',
          philosophy: 'الوصاية الأبوية الكاذبة (Paternalistic Deception)',
          decisionQualityScore: 40,
          outcomeQualityScore: 32,
          skillImpacts: {
            logical_analysis: 42,
            critical_thinking: 38,
            alternative_generation: 38,
            consequence_foresight: 32,
            stakeholder_empathy: 48,
            cognitive_flexibility: 40,
          },
          strengthPoint: 'أردت تجنيب الأهالي القلق اللحظي.',
          improvementNote: 'أربعون طالبًا سيخبرون أهاليهم بالحقيقة فور دخولهم البيوت؛ حينها سيتحول عطل ميكانيكي عادي إلى فضيحة كذب وتستر.',
          unexaminedAssumption: 'افترضت أن الكذبة ستبقى سرًا مع وجود 40 شاهدًا.',
          patternSignal: 'short_termism',
          leadsToBranch: 'A',
        },
        {
          id: 'phil_03_o3',
          label: 'إرسال الرسالة المقتضبة فقط: «تعطلت الحافلة بالطلاب في الطريق وسنوافيكم بالتفاصيل لاحقًا»',
          philosophy: 'الصدق الخام الخالي من السياق والذكاء التواصلي',
          decisionQualityScore: 58,
          outcomeQualityScore: 50,
          skillImpacts: {
            logical_analysis: 62,
            critical_thinking: 58,
            alternative_generation: 50,
            consequence_foresight: 48,
            stakeholder_empathy: 42,
            cognitive_flexibility: 55,
          },
          strengthPoint: 'التزمت بقول الصدق.',
          improvementNote: 'رمي خبر مقلق بلا تفاصيل عن سلامة الطلاب ومكانهم والحل الجاري يترك خيال الأهالي يذهب لأسوأ السيناريوهات.',
          patternSignal: 'stakeholder_blindness',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: انكشاف الكذبة مساءً',
        narrative:
          'عاد الطلاب بسلام الساعة السابعة، وفي الساعة الثامنة امتلأت مجموعة أولياء الأمور برسائل غاضبة بعد أن أخبرهم أبناؤهم بأن الحافلة كانت متعطلة وأن المدرسة كذبت في رسالتها.',
        newInfoTitle: 'أزمة مصداقية حادة',
        newInfoDetail:
          'يطالب أولياء الأمور بتفسير رسمي لسبب خداعهم.',
        promptQuestion: 'كيف تتعامل مع غضب الأهالي؟',
        options: [
          {
            id: 'phil_03_a1',
            label: 'الاعتذار الصريح دون مراوغة، والاعتراف بأن الصياغة كانت خطأ تقديريًا بدافع عدم إقلاقهم، والتعهد بشفافية كاملة مستقبلًا',
            philosophy: 'الاعتراف المباشر بالخطأ لوقف تآكل الثقة',
            decisionQualityScore: 86,
            outcomeQualityScore: 72,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 86,
              alternative_generation: 82,
              consequence_foresight: 85,
              stakeholder_empathy: 88,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'واجهت الخطأ باعتذار صادق بدل اختراع تبريرات جديدة.',
            improvementNote: 'الناس يتفهمون الأعطال الفيزيائية، لكنهم لا يتسامحون مع الاستخفاف بعقولهم.',
            endingKey: 'E3',
          },
          {
            id: 'phil_03_a2',
            label: 'الادعاء بأن الطلاب بالغوا في الوصف وأن الأمر كان مجرد توقف ترفيهي',
            philosophy: 'تكذيب الشهود لحماية الكذبة الأولى',
            decisionQualityScore: 25,
            outcomeQualityScore: 18,
            skillImpacts: {
              logical_analysis: 25,
              critical_thinking: 22,
              alternative_generation: 25,
              consequence_foresight: 20,
              stakeholder_empathy: 20,
              cognitive_flexibility: 22,
            },
            strengthPoint: 'لا توجد نقطة قوة.',
            improvementNote: 'تكذيب الأبناء أمام آبائهم في واقعة مثبتة يدمر ما تبقى من احترام للمؤسسة التربوية.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: تفاعل الأهالي مع الشفافية المطمئنة',
        narrative:
          'استقبل الأهالي الرسالة المصورة بارتياح كبير، وشكروا المدرسة على وضوحها وسرعة توفير الحافلة البديلة.',
        newInfoTitle: 'وصول الحافلة البديلة',
        newInfoDetail:
          'وصلت الحافلة البديلة في موعدها وتحرك الطلاب نحو المدرسة.',
        promptQuestion: 'كيف تختتم إدارة هذا الموقف؟',
        options: [
          {
            id: 'phil_03_b1',
            label: 'إرسال إشعار الانطلاق مع رابط تتبع مباشر للحافلة، ومراجعة عقد شركة النقل لضمان الصيانة المسبقة',
            philosophy: 'إتمام الشفافية وتحويل الحادثة إلى تحسين وقائي',
            decisionQualityScore: 96,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 95,
              critical_thinking: 94,
              alternative_generation: 95,
              consequence_foresight: 96,
              stakeholder_empathy: 96,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'خرجت من موقف عطل طارئ برصيد ثقة لدى الأهالي أعلى مما كان قبل الرحلة!',
            improvementNote: 'الأزمات التي تُدار بصدق وكفاءة تزيد الثقة ولا تنقصها.',
            endingKey: 'E1',
          },
          {
            id: 'phil_03_b2',
            label: 'الاكتفاء بالرسالة الأولى وعدم مراجعة شركة النقل',
            philosophy: 'إغلاق الموقف دون معالجة السبب التقني',
            decisionQualityScore: 70,
            outcomeQualityScore: 75,
            skillImpacts: {
              logical_analysis: 72,
              critical_thinking: 70,
              alternative_generation: 68,
              consequence_foresight: 68,
              stakeholder_empathy: 75,
              cognitive_flexibility: 72,
            },
            strengthPoint: 'طمأنت الأهالي بصدق.',
            improvementNote: 'محاسبة شركة النقل تمنع تكرار العطل في الرحلات القادمة.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: ذعر الأهالي بسبب الرسالة المبتورة',
        narrative:
          'خلال 5 دقائق من إرسال جملة «تعطلت الحافلة في الطريق»، انهالت 40 مكالمة مذعورة من الأهالي يظنون أن حادثًا مروريًا وقع لأبنائهم!',
        newInfoTitle: 'ضرورة التوضيح الفوري',
        newInfoDetail:
          'الخطوط مشغولة والأهالي في حالة خوف شديد.',
        promptQuestion: 'كيف تهدئ الموقف فورًا؟',
        options: [
          {
            id: 'phil_03_c1',
            label: 'إرسال رسالة إلحاقية فورية بصورة الطلاب وهم يتناولون الغداء في الاستراحة وتأكيد أنه عطل ميكانيكي بسيط بلا أي إصابات وأن الحافلة البديلة في الطريق',
            philosophy: 'استدراك السياق المطمئن المفقود',
            decisionQualityScore: 88,
            outcomeQualityScore: 82,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 86,
              alternative_generation: 86,
              consequence_foresight: 86,
              stakeholder_empathy: 92,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'بددت الذعر بالصورة والمعلومة الكاملة.',
            improvementNote: 'في رسائل الطوارئ، ابدأ دائمًا بجملة «الجميع بخير وأمان» قبل ذكر العطل.',
            endingKey: 'E1',
          },
          {
            id: 'phil_03_c2',
            label: 'إغلاق الهواتف للتفرغ لمتابعة الحافلة وترك الأهالي ينتظرون',
            philosophy: 'الإهمال التواصلي في لحظة الذروة',
            decisionQualityScore: 34,
            outcomeQualityScore: 28,
            skillImpacts: {
              logical_analysis: 38,
              critical_thinking: 35,
              alternative_generation: 32,
              consequence_foresight: 30,
              stakeholder_empathy: 22,
              cognitive_flexibility: 30,
            },
            strengthPoint: 'لا توجد نقطة قوة.',
            improvementNote: 'إثارة الذعر ثم قطع الاتصال يدفع الأهالي لإبلاغ الشرطة والانطلاق للشوارع بحثًا عن أبنائهم.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'phil_03_e1',
        title: 'صدق حكيم يعمق الثقة ويمنع القلق',
        summary:
          'وصل الطلاب بسلام وسط إشادة واسعة من الأهالي بشفافية المدرسة واحترافيتها في الجمع بين الصدق الكامل والطمأنينة العملية.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 96,
        outcomeQuality: 96,
        decisionVsOutcomeExplanation:
          'أثبتّ أن المشكلة ليست في «الحقيقة» ذاتها، بل في تقديمها مبتورة؛ حين تقترن الحقيقة بـ(سلامة الأفراد + الإجراء المتخذ)، فإنها تبعث الطمأنينة والاحترام معًا.',
        longTermImpact: 'رصيد ثقة استثنائي للمدرسة لدى المجتمع.',
        stakeholderReactions: [
          { stakeholder: 'أولياء الأمور', reaction: 'امتنان للوضوح المصور وسرعة توفير البديل.' },
        ],
      },
      E2: {
        id: 'phil_03_e2',
        title: 'سقوط الثقة بسبب الكذب الأبوي أو الذعر التواصلي',
        summary:
          'رغم عودة الطلاب سالمين، إلا أن كذبة «تمديد الترفيه» أو إغلاق الهواتف بعد رسالة مفزعة تسببت في أزمة ثقة كبيرة مع الأهالي.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 34,
        outcomeQuality: 28,
        decisionVsOutcomeExplanation:
          'الكذب بدافع «حماية مشاعر الناس» يستبطن استخفافًا بأهليتهم وينقلب إلى غضب مضاعف فور انكشافه.',
        longTermImpact: 'عزوف الأهالي عن إشراك أبنائهم في الأنشطة الخارجية.',
        stakeholderReactions: [
          { stakeholder: 'أولياء الأمور', reaction: 'شعور بالخداع وفقدان الثقة في بيانات الإدارة.' },
        ],
      },
      E3: {
        id: 'phil_03_e3',
        title: 'ترميم المصداقية بعد اعتذار صريح',
        summary:
          'تقبل الأهالي الاعتذار اللاحق بعد توضيح الملابسات، ووضعت المدرسة بروتوكولًا واضحًا للتواصل في الطوارئ.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 72,
        decisionVsOutcomeExplanation:
          'الاعتذار الصادق أصلح ما أفسده الارتباك الأول.',
        longTermImpact: 'اعتماد صيغة قياسية لرسائل الطوارئ (الأمان أولًا · الحقيقة ثانيًا · الحل ثالثًا).',
        stakeholderReactions: [
          { stakeholder: 'أولياء الأمور', reaction: 'تقدير لشجاعة الاعتذار.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'معادلة الصدق المطمئن (الطمأنينة + الحقيقة + الإجراء + الموعد)',
      explanation:
        'لا تكذب لتطمئن الناس، ولا تلقِ الحقيقة عارية فتفزعهم؛ صغ رسالتك بأربعة أركان: (1) الجميع بخير، (2) ما حدث بدقة، (3) الحل الذي يجري تنفيذه الآن، (4) موعد التحديث القادم.',
    },
    coreLesson:
      'التعارض المتوهم بين «الصدق» و«مراعاة المشاعر» ينحل عندما ندرك أن الناس لا يقلقون من معرفة المشكلة بقدر ما يقلقون من غياب السيطرة والحل.',
    practicalExercise: {
      question: 'عندما تضطر لإبلاغ خبر غير سار لعميل أو فرد من العائلة:',
      reflectionPrompts: [
        'كيف ترتب جملتك بحيث تبدأ بما هو آمن ومستقر قبل ذكر المشكلة؟',
        'لماذا يغفر الناس الخطأ التشغيلي إذا صُرح به، ولا يغفرون الكذبة التي حاولت تغطيته؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_critical_thinking', 'acad_stakeholder_empathy' as string],
  },
  {
    id: 'phil_04',
    worldId: 'philosophy',
    title: 'نسب الفضل الفكري بين روح الفريق وحق المبتكر',
    subtitle: 'العدالة الأخلاقية والملكية الأدبية في البيئات الجماعية',
    difficulty: 3,
    estimatedMinutes: 4,
    decisionType: 'العدالة والأمانة الأدبية',
    targetSkills: ['stakeholder_empathy', 'critical_thinking', 'logical_analysis'],
    initialSituation:
      'قدمت شركتك ابتكارًا تقنيًا فاز بجائزة مرموقة. الفكرة الجوهرية للابتكار (80% من الحل) صاغتها باحثة شابة هادئة في فريقك تُدعى «مريم» خلال شهرين من العمل الفردي، بينما شارك بقية الفريق في التنفيذ النهائي (20%). اليوم طُلب منك كمدير للقسم ترشيح اسم المتحدث الرئيسي لتسلم الجائزة وإلقاء الكلمة أمام المؤتمر العام.',
    knownFacts: [
      'مريم هي صاحبة العقل المبتكر للفكرة، لكنها خجولة قليلًا في الخطابة العامة.',
      'زميلها «مازن» متحدث لبق جدًا، وشارك بـ10% فقط في التنفيذ، ويلمح برغبته في إلقاء الكلمة باسم الفريق.',
      'بعض المديرين يصعدون بأنفسهم للمنصة وينسبون الابتكار لـ«روح الفريق العام» دون ذكر اسم المبتكر الحقيقي.',
    ],
    missingInformation: [
      'رغبة مريم الحقيقية لو دُعمت بتدريب قصير على الإلقاء، أو إمكانية صعودها لتسلم الجائزة وعرض جوهر فكرتها.',
    ],
    hiddenAssumptions: [
      'افتراض أن ذوبان اسم المبتكر الحقيقي في «اسم الفريق العام» هو قمة التواضع والروح الجماعية.',
      'افتراض أن الشخص الهادئ لا يحب أن يُنسب إليه فضل تعبه.',
    ],
    stakeholders: [
      {
        name: 'مريم (مبتكرة الحل)',
        role: 'صاحبة الحق الأدبي والفكري',
        declaredPosition: 'أنا سعيدة بنجاح المشروع أيًّا كان من سيتحدث.',
        hiddenInterest: 'تنتظر لترى هل سينصفها قائدها أم يطمس اسمها خلف لباقة الآخرين.',
      },
      {
        name: 'بقية الفريق',
        role: 'المساهمون في التنفيذ',
        declaredPosition: 'نريد ظهور القسم بأفضل صورة في المؤتمر.',
        hiddenInterest: 'يعلمون في قرارة أنفسهم أن الفضل الأكبر لمريم، ويراقبون معيار العدالة لديك.',
      },
    ],
    conflictingGoals: [
      'إعطاء صاحب الفضل الفكري حقه الكامل والعلني بإنصاف.',
      'تقديم عرض قوي ولبق والاحتفاء بجهد الفريق المنفذ.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: قرار التمثيل ونسب الفضل',
      narrative:
        'اللجنة المنظمة للمؤتمر تنتظر منك اليوم اسم المتحدث ومستلم الجائزة.',
      promptQuestion: 'كيف تقرر تمثيل المشروع على المنصة؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: الحديث مع مريم على انفراد وتشجيعها',
        revealedText:
          'أخبرتك مريم بعينين لامعتين أنها تتمنى عرض ابتكارها بنفسها لكنها كانت تخشى ألا ترشحها الإدارة، وأنها مستعدة للتدرب على العرض 3 مرات قبل المؤتمر!',
        costNote: '15 دقيقة من الإنصات والتمكين القيادي.',
        skillBonus: { stakeholder_empathy: 10, critical_thinking: 7 },
      },
      options: [
        {
          id: 'phil_04_o1',
          label: 'ترشيح مريم كمتحدث رئيسي ومستلم للجائزة بوصفها مبتكرة الحل، مع تدريبها على الإلقاء وتخصيص دقيقة في مقدمتها لشكر دور كل عضو في فريق التنفيذ',
          philosophy: 'الإنصاف الأخلاقي (إعطاء كل ذي حق حقه) مع التمكين القيادي',
          decisionQualityScore: 96,
          outcomeQualityScore: 95,
          skillImpacts: {
            logical_analysis: 94,
            critical_thinking: 95,
            alternative_generation: 95,
            consequence_foresight: 96,
            stakeholder_empathy: 98,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'أنصفت صاحبة الفضل الحقيقي، ومكّنتها من تجاوز رهبة المسرح، وحفظت تقدير فريق التنفيذ دون طمس اسم المبتكرة.',
          improvementNote: 'اجلس في الصف الأول لدعمها أثناء العرض.',
          leadsToBranch: 'B',
        },
        {
          id: 'phil_04_o2',
          label: 'الصعود بنفسك كمدير للقسم أو إرسال مازن اللبق، والاكتفاء بالقول إن الإنجاز «ثمرة عمل جماعي» دون تخصيص مريم',
          philosophy: 'الذوبان الجماعي الظالم للمبدع الفردي',
          decisionQualityScore: 44,
          outcomeQualityScore: 40,
          skillImpacts: {
            logical_analysis: 48,
            critical_thinking: 44,
            alternative_generation: 40,
            consequence_foresight: 40,
            stakeholder_empathy: 32,
            cognitive_flexibility: 45,
          },
          strengthPoint: 'ضمنت لباقة العرض الظاهرية.',
          improvementNote: 'تذويب الجهد الاستثنائي (80%) في عبارات جماعية عامة تحت شعار «روح الفريق» يقتل دافعية المبدعين ويكافئ المتسلقين.',
          unexaminedAssumption: 'افترضت أن المساواة في الثناء بين من ابتكر 80% ومن نفذ 10% هي عدالة.',
          leadsToBranch: 'A',
        },
        {
          id: 'phil_04_o3',
          label: 'إرسال مريم للمنصة دون أي تحضير، وإغفال ذكر بقية أعضاء فريق التنفيذ تمامًا',
          philosophy: 'الإنصاف الفردي المجرد من الرعاية والتكامل الجماعي',
          decisionQualityScore: 68,
          outcomeQualityScore: 65,
          skillImpacts: {
            logical_analysis: 70,
            critical_thinking: 68,
            alternative_generation: 62,
            consequence_foresight: 64,
            stakeholder_empathy: 68,
            cognitive_flexibility: 65,
          },
          strengthPoint: 'نسبت الفضل لصاحبته الشرعية.',
          improvementNote: 'المبتكر يحتاج دعمًا ليظهر بأفضل صورة، والفريق المنفذ للـ20% يستحق الإشارة لجهده المكمل.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: انطفاء شعلة المبدعة',
        narrative:
          'ألقى مازن كلمة لامعة وحصد التصفيق والصور التذكارية، بينما جلست مريم في القاعة تشعر بأن شهرين من سهرها وابتكارها نُسبا لغيرها.',
        newInfoTitle: 'تراجع المبادرات الإبداعية',
        newInfoDetail:
          'في المشروع التالي، امتنعت مريم عن طرح أي فكرة جديدة واكتفت بالحد الأدنى من المهام الروتينية، ووصلها عرض من مركز أبحاث منافس.',
        promptQuestion: 'كيف تتدارك هذا الظلم الأدبي؟',
        options: [
          {
            id: 'phil_04_a1',
            label: 'توثيق براءة الابتكار الداخلي باسم مريم رسميًا، وصرف مكافأة الابتكار الرئيسية لها مع اعتذار صريح وتقديمها في النشرة الرسمية للشركة كمبتكرة الحل',
            philosophy: 'رد الحقوق الأدبية والمادية لأهلها',
            decisionQualityScore: 88,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 88,
              alternative_generation: 85,
              consequence_foresight: 88,
              stakeholder_empathy: 92,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'تداركت الخطأ برد الاعتبار الرسمي والمادي للمبتكرة.',
            improvementNote: 'الإنصاف في لحظة التتويج أعمق أثرًا بكثير من التعويض اللاحق.',
            endingKey: 'E3',
          },
          {
            id: 'phil_04_a2',
            label: 'مطالبتها بالتخلص من «الأنانية الفردية» والعمل بصمت من أجل المجموعة',
            philosophy: 'استغلال شعار الجماعة لمصادرة الجهد الفردي',
            decisionQualityScore: 28,
            outcomeQualityScore: 22,
            skillImpacts: {
              logical_analysis: 30,
              critical_thinking: 28,
              alternative_generation: 25,
              consequence_foresight: 25,
              stakeholder_empathy: 20,
              cognitive_flexibility: 25,
            },
            strengthPoint: 'لا توجد نقطة قوة.',
            improvementNote: 'اتهام صاحب الحق بالأنانية حين يطالب بنسب فكرته إليه يدفع كل الموهوبين لهجر مؤسستك فورًا.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: تألق الأصالة العلمية على المسرح',
        narrative:
          'بعد 3 بروفات قصيرة، وقفت مريم على المنصة وتحدثت بصدق وعمق علمي أبهر الحضور أكثر من أي خطابة استعراضية، وشكرت زملاءها في التنفيذ بنبل.',
        newInfoTitle: 'أثر العدالة على الفريق كله',
        newInfoDetail:
          'شعر كل عضو في الفريق بأنه لو ابتكر شيئًا حقيقيًا غدًا فسيحمي القائد حقه واسمه ولن يسرقه منه أحد.',
        promptQuestion: 'كيف تؤسس هذه القاعدة في ثقافة قسمك؟',
        options: [
          {
            id: 'phil_04_b1',
            label: 'اعتماد «سجل النسب المعرفي» في كل مشروع بحيث يوثق صاحب الفكرة الأصلية والمساهمون في التنفيذ بشفافية منذ البداية',
            philosophy: 'مأسسة الأمانة العلمية والإنصاف التحفيزي',
            decisionQualityScore: 97,
            outcomeQualityScore: 97,
            skillImpacts: {
              logical_analysis: 96,
              critical_thinking: 96,
              alternative_generation: 95,
              consequence_foresight: 97,
              stakeholder_empathy: 97,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'بنيت بيئة يأمن فيها المبدع الهادئ على حقه، فتدفقت الأفكار الابتكارية في قسمك.',
            improvementNote: 'هذا هو جوهر العدالة: التناسب بين المساهمة والتقدير.',
            endingKey: 'E1',
          },
          {
            id: 'phil_04_b2',
            label: 'الاكتفاء بنجاح الحفل دون وضع قاعدة واضحة للمشاريع القادمة',
            philosophy: 'العدالة الظرفية غير الممأسسة',
            decisionQualityScore: 76,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 76,
              critical_thinking: 75,
              alternative_generation: 72,
              consequence_foresight: 75,
              stakeholder_empathy: 80,
              cognitive_flexibility: 75,
            },
            strengthPoint: 'أنصفت مريم في هذا الموقف.',
            improvementNote: 'تحويل الممارسة العادلة إلى قاعدة مكتوبة يضمن استمرارها.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: استكمال الصورة الجماعية',
        narrative:
          'قدمت مريم عرضًا علميًا جيدًا رغم بعض التوتر، لكن أعضاء فريق التنفيذ شعروا بأن جهدهم التكميلي لم يُذكر.',
        newInfoTitle: 'فرصة التكريم الداخلي المتوازن',
        newInfoDetail:
          'ستقيم الشركة حفلًا داخليًا للقسم هذا الأسبوع.',
        promptQuestion: 'كيف توازن التقدير؟',
        options: [
          {
            id: 'phil_04_c1',
            label: 'تخصيص الحفل الداخلي للاحتفاء بمريم كمبتكرة رئيسية مع تكريم فردي معلن لكل عضو في فريق التنفيذ على دوره المحدد',
            philosophy: 'الجمع بين تمايز المبتكر وتقدير المنفذين',
            decisionQualityScore: 90,
            outcomeQualityScore: 88,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 88,
              alternative_generation: 88,
              consequence_foresight: 90,
              stakeholder_empathy: 92,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'جمعت بين حفظ مقام المبتكرة وشكر الجهود المساندة بدقة.',
            improvementNote: 'التحضير المسبق للعرض يمنح المتحدث ثقة وتوازنًا أكبر.',
            endingKey: 'E1',
          },
          {
            id: 'phil_04_c2',
            label: 'تجاهل عتب فريق التنفيذ بحجة أن الفكرة هي كل شيء',
            philosophy: 'إغفال قيمة التنفيذ المكمل',
            decisionQualityScore: 54,
            outcomeQualityScore: 52,
            skillImpacts: {
              logical_analysis: 56,
              critical_thinking: 55,
              alternative_generation: 50,
              consequence_foresight: 52,
              stakeholder_empathy: 48,
              cognitive_flexibility: 52,
            },
            strengthPoint: 'حميت حق المبتكرة.',
            improvementNote: 'الفكرة العظيمة تحتاج تنفيذًا متقنًا؛ إنصاف الـ80% لا يعني إهدار الـ20%.',
            endingKey: 'E3',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'phil_04_e1',
        title: 'عدالة أدبية توقظ الإبداع وتحفظ تلاحم الفريق',
        summary:
          'تألقت مريم في تقديم ابتكارها، وشعر كل عضو في الفريق بأن جهده مرئي ومقدر بنزاهة، فتحول القسم إلى بيئة جاذبة لأفضل العقول المبتكرة.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 96,
        outcomeQuality: 96,
        decisionVsOutcomeExplanation:
          'تطبيق المبدأ الأرسطي للعدالة (إعطاء كل ذي حق بقدر مساهمته الحقيقية مع تمكين الهادئين) حقق أسمى نتائج القيادة الأخلاقية.',
        longTermImpact: 'تضاعف المبادرات الابتكارية داخل القسم وثقة مطلقة في عدالة القائد.',
        stakeholderReactions: [
          { stakeholder: 'مريم', reaction: 'ولاء عميق ونمو كبير في ثقتها القيادية والعلمية.' },
          { stakeholder: 'الفريق', reaction: 'اطمئنان إلى أن المؤسسة تنصف صاحب الجهد الحقيقي ولا تخدعها المظاهر الصوتية.' },
        ],
      },
      E2: {
        id: 'phil_04_e2',
        title: 'هجرة العقول المبتكرة وبقاء الضجيج الشكلي',
        summary:
          'غادرت مريم إلى مركز أبحاث منافس يقدر أصحاب الأفكار الأصيلة، وبقي في القسم من يجيدون الكلام في الاجتماعات دون إنتاج حقيقي.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 34,
        outcomeQuality: 28,
        decisionVsOutcomeExplanation:
          'طمس الحق الفكري للمبدع تحت عباءة «الجماعية الشكلية» أو «لباقة غيره» هو ظلم خفي يطرد الكفاءات الأصيلة.',
        longTermImpact: 'جفاف الابتكار في القسم وتراجع مخرجاته.',
        stakeholderReactions: [
          { stakeholder: 'مريم والكفاءات الهادئة', reaction: 'إدراك أن البيئة تكافئ الصوت العالي لا العمل العميق.' },
        ],
      },
      E3: {
        id: 'phil_04_e3',
        title: 'إنصاف مستدرك يحفظ الحق الأساسي',
        summary:
          'نالت مريم تقديرها الرسمي والمادي، وتم ضبط توازن التقدير بين الابتكار والتنفيذ.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 78,
        outcomeQuality: 76,
        decisionVsOutcomeExplanation:
          'حُفظ أصل الحق الأدبي مع تعلم أهمية التمكين المبكر والتوازن.',
        longTermImpact: 'استقرار الفريق ووضوح معايير النسب العلمي.',
        stakeholderReactions: [
          { stakeholder: 'القسم', reaction: 'ارتياح لتوثيق المساهمات بوضوح.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'الإنصاف التناسبي وتمكين المبدعين الهادئين',
      explanation:
        'لا تعاقب المبتكر العميق لأنه هادئ الطباع بحرمانه من تقديم عمله؛ درّبه ومكّنه ليتصدر عرضه، واذكر معه فريق التنفيذ كلًا بحسب مساهمته.',
    },
    coreLesson:
      'من أعمق صور الظلم المؤسسي مساواة من ابتكر الفكرة وسهر عليها بمن شارك في القشور تحت شعار «روح الفريق»؛ العدالة تميز النسب وتكرم الجميع بقدر عطائهم.',
    practicalExercise: {
      question: 'تأمل في محيط عملك أو دراستك:',
      reflectionPrompts: [
        'هل توجد كفاءة هادئة تنجز العمل العميق بينما يحصد الثناء من يجيد التحدث عنها؟',
        'كيف تضمن في فريقك توثيق صاحب الفكرة الأصلية منذ لحظة ولادتها؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_critical_thinking', 'acad_first_principles'],
  },
];

export const PHILOSOPHY_SCENARIOS: Scenario[] = philosophyBlueprints.map(
  buildScenarioFromBlueprint
);
