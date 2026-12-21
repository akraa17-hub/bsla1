import { Scenario } from '../../types/bousalah';
import { buildScenarioFromBlueprint, ScenarioBlueprint } from './scenarioBuilder';

const familyBlueprints: ScenarioBlueprint[] = [
  {
    id: 'fam_01',
    worldId: 'family',
    title: 'طلب قرض عائلي لمشروع غير مدروس',
    subtitle: 'رسم الحدود المالية مع الأقارب دون كسر الروابط العائلية',
    difficulty: 2,
    estimatedMinutes: 4,
    decisionType: 'حدود شخصية ومصالح متعارضة',
    targetSkills: ['stakeholder_empathy', 'alternative_generation', 'consequence_foresight'],
    patternBreakerFor: 'stakeholder_blindness',
    initialSituation:
      'طلب منك شقيقك الأصغر «عمر» مبلغًا يعادل 60% من مدخراتك الطارئة لافتتاح مقهى مختص مع صديقه خلال أسبوعين. عمر متحمس جدًا ويعتبر دعمك دليل ثقة أخوية، لكنك لاحظت أنه لم يُجرِ أي دراسة جدوى، ولم يقرأ بنود عقد الإيجار التجاري، وقد خسر مشروعًا مشابهًا قبل عامين.',
    knownFacts: [
      'المبلغ المطلوب يمس صندوق الطوارئ الخاص بأسرتك.',
      'عمر يفتقر للخبرة المحاسبية والتشغيلية في قطاع المقاهي.',
      'الرفض الحاد المباشر قد يفسره عمر والوالدان بأنه تخلٍّ عنه في لحظة طموحه.',
    ],
    missingInformation: [
      'تفاصيل عقد الإيجار الذي يوشك عمر على توقيعه، وهل فيه شرط جزائي مجحف.',
      'حجم مساهمة شريكه الفعلي في رأس المال والمخاطرة.',
    ],
    hiddenAssumptions: [
      'افتراض أن الدعم الأخوي محصور في تسليم المال نقدًا فورًا أو القطيعة.',
      'افتراض أن إعطاء المال لشخص غير مستعد سيساعده، بينما قد يورطه في التزامات أكبر.',
    ],
    stakeholders: [
      {
        name: 'عمر (الشقيق الأصغر)',
        role: 'صاحب المبادرة الطموحة',
        declaredPosition: 'أحتاج السيولة هذا الأسبوع حتى لا يضيع الموقع المميز.',
        hiddenInterest: 'يبحث عن إثبات ذاته المهنية وشعور بأن عائلته تؤمن بقدراته.',
      },
      {
        name: 'أسرتك المباشرة',
        role: 'المعتمدون على مدخرات الطوارئ',
        declaredPosition: 'الحفاظ على الأمان المالي للبيت.',
        hiddenInterest: 'عدم الدخول في نزاع مالي عائلي طويل الأمد.',
      },
    ],
    conflictingGoals: [
      'حماية المدخرات الأساسية لأسرتك وعدم تمويل مشروع عالي المخاطر.',
      'الحفاظ على علاقة أخوية دافئة ودعم عمر بطرق نافعة حقيقية.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: الرد الأول على طلب القرض',
      narrative:
        'يتصل بك عمر مساءً ليخبرك أن مالك العقار يمهله 48 ساعة فقط لتوقيع العقد ودفع العربون، وينتظر منك تحويل المبلغ غدًا.',
      promptQuestion: 'كيف تستجيب لطلب عمر تحت هذا الاستعجال؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: طلب الاطلاع على مسودة عقد الإيجار وهيكل الشراكة أولًا',
        revealedText:
          'عند قراءة العقد، اكتشفت أن الشريك لن يدفع شيئًا من رأس المال بل سيشارك «بالإدارة فقط»، وأن العقد يلزم عمر وحده بدفع إيجار سنتين كاملتين حتى لو أُغلق المقهى!',
        costNote: 'ساعة مراجعة هادئة مع عمر على طاولة القهوة.',
        skillBonus: { critical_thinking: 9, consequence_foresight: 7 },
      },
      options: [
        {
          id: 'fam_01_o1',
          label: 'تحويل المبلغ كاملًا تجنبًا لإحراجه أو إغضاب الوالدين',
          philosophy: 'المجاملة العاطفية على حساب التحوط المالي',
          decisionQualityScore: 42,
          outcomeQualityScore: 35,
          skillImpacts: {
            logical_analysis: 40,
            critical_thinking: 38,
            alternative_generation: 35,
            consequence_foresight: 35,
            stakeholder_empathy: 60,
            cognitive_flexibility: 45,
          },
          strengthPoint: 'تجنبت لحظة التوتر العائلي المؤقتة.',
          improvementNote: 'تمويل مشروع غير مدروس لا ينقذ قريبك، بل يجمع بين خسارة المال وتوتر العلاقة عند التعثر.',
          unexaminedAssumption: 'افترضت أن قول «نعم» يحمي العلاقة، بينما الديون العائلية المتعثرة هي أكبر مدمر للعلاقات.',
          patternSignal: 'risk_aversion',
          leadsToBranch: 'A',
        },
        {
          id: 'fam_01_o2',
          label: 'الاعتذار بوضوح عن المساهمة من مدخرات الأسرة، مع عرض مراجعة العقد ودراسة الجدوى معه وتمويل استشارة محاسبية كهدية غير مستردة',
          philosophy: 'فصل الحدود المالية عن الدعم الأخوي الصادق',
          decisionQualityScore: 93,
          outcomeQualityScore: 90,
          skillImpacts: {
            logical_analysis: 92,
            critical_thinking: 90,
            alternative_generation: 95,
            consequence_foresight: 92,
            stakeholder_empathy: 90,
            cognitive_flexibility: 90,
          },
          strengthPoint: 'حميت أمانك المالي، وفي الوقت نفسه قدمت لعمر ما يحتاجه فعلًا: الحماية من عقد مجحف ودعم معرفي.',
          improvementNote: 'استخدم لغة تعبر عن حرصك على نجاحه لا التشكيك في كفاءته.',
          leadsToBranch: 'B',
        },
        {
          id: 'fam_01_o3',
          label: 'رفض الطلب بلهجة حادة وتذكيره بفشل مشروعه السابق أمام العائلة',
          philosophy: 'الصدمة المباشرة والرفض الجارح',
          decisionQualityScore: 46,
          outcomeQualityScore: 40,
          skillImpacts: {
            logical_analysis: 55,
            critical_thinking: 52,
            alternative_generation: 38,
            consequence_foresight: 45,
            stakeholder_empathy: 28,
            cognitive_flexibility: 40,
          },
          strengthPoint: 'حميت مدخراتك المالية.',
          improvementNote: 'خلطت بين حقك المشروع في رفض الإقراض وبين جرح كرامة شقيقك وتعييره بالماضي.',
          patternSignal: 'stakeholder_blindness',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: تعثر المشروع بعد أربعة أشهر',
        narrative:
          'بعد 4 أشهر، انسحب شريك عمر وتراكمت إيجارات المقهى، وعاد عمر ليطلب منك مبلغًا إضافيًا لإنقاذ المبلغ الأول الذي أقرضته إياه.',
        newInfoTitle: 'فخ التكلفة الغارقة العائلي',
        newInfoDetail:
          'المحاسب يؤكد أن موقع المقهى خاسر تشغيليًا وأن ضخ مال إضافي لن يغير النتيجة.',
        promptQuestion: 'كيف تتصرف الآن؟',
        options: [
          {
            id: 'fam_01_a1',
            label: 'إيقاف أي ضخ مالي إضافي، ومساعدة عمر قانونيًا على التفاوض لإنهاء عقد الإيجار بأقل خسارة وجدولة أصل الدين بهدوء',
            philosophy: 'وقف الخسارة (Stop-Loss) والفصل بين العاطفة والواقع المالي',
            decisionQualityScore: 86,
            outcomeQualityScore: 72,
            skillImpacts: {
              logical_analysis: 88,
              critical_thinking: 85,
              alternative_generation: 82,
              consequence_foresight: 86,
              stakeholder_empathy: 84,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'رفضت الوقوع في فخ التكلفة الغارقة وساعدته على الخروج الآمن.',
            improvementNote: 'كان فحص العقد قبل الإقراض الأول سيجنبكما هذه الخسارة.',
            endingKey: 'E3',
          },
          {
            id: 'fam_01_a2',
            label: 'إعطاؤه بقية مدخراتك أملًا في استرداد المبلغ الأول',
            philosophy: 'ملاحقة الخسارة بمال إضافي',
            decisionQualityScore: 34,
            outcomeQualityScore: 28,
            skillImpacts: {
              logical_analysis: 32,
              critical_thinking: 30,
              alternative_generation: 35,
              consequence_foresight: 28,
              stakeholder_empathy: 45,
              cognitive_flexibility: 30,
            },
            strengthPoint: 'رغبة عاطفية في الإنقاذ.',
            improvementNote: 'استنزاف كامل صندوق الطوارئ في مشروع خاسر تشغيليًا يضاعف الكارثة على العائلتين.',
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: اكتشاف الفخ التعاقدي',
        narrative:
          'عندما جلست مع عمر والمستشار لمراجعة العقد، صُدم عمر حين اكتشف أن شريكه حمّله وحده المسؤولية القانونية الكاملة لإيجار السنتين.',
        newInfoTitle: 'تغير موقف عمر',
        newInfoDetail:
          'شكر عمر تدخلك الذي أنقذه من توقيع عقد مدمر، وسألك عن نصيحتك لخطوته القادمة.',
        promptQuestion: 'ما البديل العملي الذي تقترحه عليه؟',
        options: [
          {
            id: 'fam_01_b1',
            label: 'اقتراح أن يبدأ بنموذج صغير منخفض المخاطر (ركن قهوة في فعالية أو شراكة متوازنة موثقة) مع منحه هدية رمزية لتغطية الاستشارة القانونية',
            philosophy: 'التجريب منخفض التكلفة والدعم الممكِّن',
            decisionQualityScore: 95,
            outcomeQualityScore: 94,
            skillImpacts: {
              logical_analysis: 94,
              critical_thinking: 92,
              alternative_generation: 96,
              consequence_foresight: 94,
              stakeholder_empathy: 95,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'جمعت بين الحزم المالي والحكمة الأخوية، فأنقذت شقيقك وحفظت مالك وعلاقتكما.',
            improvementNote: 'استمر في تشجيعه على التعلم التدريجي.',
            endingKey: 'E1',
          },
          {
            id: 'fam_01_b2',
            label: 'نصحه بالتخلي نهائيًا عن فكرة العمل الحر والبحث عن وظيفة فقط',
            philosophy: 'تثبيط الطموح بدافع الحذر',
            decisionQualityScore: 66,
            outcomeQualityScore: 70,
            skillImpacts: {
              logical_analysis: 68,
              critical_thinking: 65,
              alternative_generation: 58,
              consequence_foresight: 66,
              stakeholder_empathy: 62,
              cognitive_flexibility: 64,
            },
            strengthPoint: 'حميته من المخاطرة الحالية.',
            improvementNote: 'المشكلة لم تكن في طموح العمل الحر ذاته بل في غياب الدراسة والعقد المتوازن.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: القطيعة والاندفاع العاطفي',
        narrative:
          'بعد رفضك الجارح، انقطع عمر عن التواصل معك وقرر بدافع التحدي الاقتراض بفائدة مرتفعة لتوقيع العقد فورًا وإثبات أنك مخطئ.',
        newInfoTitle: 'تدخل الوالدين',
        newInfoDetail:
          'اتصلت بك والدتك قلقة لأن عمر على وشك توقيع التزامات بنكية خطيرة اليوم.',
        promptQuestion: 'كيف ترمم الموقف قبل أن يورط نفسه؟',
        options: [
          {
            id: 'fam_01_c1',
            label: 'زيارته فورًا والاعتذار الصادق عن أسلوب الحديث الجارح، ثم عرض فحص عقد الإيجار معه لحمايته من شروط الشريك',
            philosophy: 'فصل الاعتذار عن الأسلوب عن الموقف المالي السليم',
            decisionQualityScore: 86,
            outcomeQualityScore: 82,
            skillImpacts: {
              logical_analysis: 84,
              critical_thinking: 85,
              alternative_generation: 86,
              consequence_foresight: 85,
              stakeholder_empathy: 90,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'تداركت الخطأ التواصلي وأنقذت شقيقك من قرار انتقامي متهور.',
            improvementNote: 'الحزم في الحدود المالية لا يتطلب أبدًا القسوة في الكلمات.',
            endingKey: 'E1',
          },
          {
            id: 'fam_01_c2',
            label: 'الإصرار على عدم التدخل وتركه يتحمل نتيجة عناده',
            philosophy: 'القطيعة العقابية',
            decisionQualityScore: 45,
            outcomeQualityScore: 38,
            skillImpacts: {
              logical_analysis: 50,
              critical_thinking: 45,
              alternative_generation: 40,
              consequence_foresight: 42,
              stakeholder_empathy: 30,
              cognitive_flexibility: 38,
            },
            strengthPoint: 'بقيت بعيدًا عن الخسارة المالية المباشرة.',
            improvementNote: 'إغفال الأثر العاطفي لكلماتك دفع شقيقك لقرار أسوأ سينعكس أثره على العائلة كلها.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'fam_01_e1',
        title: 'حماية المدخرات وإنقاذ الشقيق من فخ تعاقدي',
        summary:
          'حافظت على مدخرات أسرتك، وساعدت عمر على اكتشاف الخلل في عقد الشراكة قبل التوقيع، فبدأ لاحقًا بمشروع مصغر مدروس وزاد تقديره لحكمتك.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 93,
        outcomeQuality: 92,
        decisionVsOutcomeExplanation:
          'رسم حدود مالية واضحة بلغة محبة مع تقديم دعم استشاري حقيقي حقق أفضل نتيجة للطرفين.',
        longTermImpact: 'علاقة أخوية مبنية على الاحترام والنضج المالي.',
        stakeholderReactions: [
          { stakeholder: 'عمر', reaction: 'شعر بأنك سند حقيقي حماه من التسرع دون أن يجرح كرامته.' },
          { stakeholder: 'الوالدان والأسرة', reaction: 'ارتياح كبير لتفادي الخسارة وبقاء الود الأخوي.' },
        ],
      },
      E2: {
        id: 'fam_01_e2',
        title: 'خسارة مالية وتصدع في العلاقة العائلية',
        summary:
          'سواء بسبب الإقراض العاطفي غير المدروس أو الرفض الجارح الذي دفعه للتهور، انتهى المشروع بديون ثقيلة وتوتر طويل داخل الأسرة.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 41,
        outcomeQuality: 34,
        decisionVsOutcomeExplanation:
          'المجاملة المالية العمياء والقسوة اللفظية وجهان لعملة واحدة: كلاهما يفشل في الجمع بين الحزم والرحمة.',
        longTermImpact: 'حساسية مستمرة في اللقاءات العائلية وضغط مالي.',
        stakeholderReactions: [
          { stakeholder: 'العائلة', reaction: 'حزن لتضرر العلاقة الأخوية بسبب غياب المصارحة الحكيمة.' },
        ],
      },
      E3: {
        id: 'fam_01_e3',
        title: 'احتواء الخسائر بعد درس مكلف',
        summary:
          'تم إيقاف النزيف المالي في المرحلة الثانية والحفاظ على أصل العلاقة، وإن كان ذلك بعد خسارة جزء من الموارد أو الفرص.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 74,
        outcomeQuality: 70,
        decisionVsOutcomeExplanation:
          'التدخل القانوني والتحليلي اللاحق منع تفاقم الأزمة.',
        longTermImpact: 'اتفاق عائلي واضح على عدم الخلط بين المدخرات الأساسية والمشاريع غير المدروسة.',
        stakeholderReactions: [
          { stakeholder: 'عمر', reaction: 'تعلّم درسًا عمليًا في قراءة العقود قبل الاندفاع.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'حزم في الحدود المالية + سخاء في الدعم المعرفي والبدائل',
      explanation:
        'لا تقرض من صندوق طوارئ أسرتك؛ اعتذر بلطف وحزم، واعرض مراجعة العقد أو إهداء مبلغ صغير غير مسترد لاستشارة متخصصة.',
    },
    coreLesson:
      'الحدود الصحية لا تدمّر العلاقات، بل تحميها من التوقعات الغامضة والديون التي تحول الأخوّة إلى خصومة.',
    practicalExercise: {
      question: 'فكر في موقف عائلي أو اجتماعي وافقت فيه على شيء ضد قناعتك بدافع الإحراج:',
      reflectionPrompts: [
        'هل أدت الموافقة المحرجة إلى تقوية العلاقة طويلًا أم أورثت ضيقًا مكتومًا؟',
        'كيف تصيغ عبارة تجمع بين «لا للطلب» و«نعم للعلاقة»؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_opportunity_cost', 'acad_second_order'],
  },
  {
    id: 'fam_02',
    worldId: 'family',
    title: 'اختيار التخصص الجامعي للابن بين الشغف وسوق العمل',
    subtitle: 'إدارة التوقعات الوالدية وتمكين الأبناء من اتخاذ قرارات مسؤولة',
    difficulty: 2,
    estimatedMinutes: 4,
    decisionType: 'تربية وتوجيه أسري',
    targetSkills: ['stakeholder_empathy', 'critical_thinking', 'alternative_generation'],
    initialSituation:
      'حصل ابنك «ريان» على معدل مرتفع يؤهله لدراسة هندسة البرمجيات أو الطب، لكنه أعلن فجأة رغبته في دراسة «التصميم البصري والرسوم المتحركة». أنت تخشى عليه من هشاشة الدخل في هذا المجال، بينما يرى ريان أن إجباره على تخصص لا يحبه سيجعله طالبًا فاشلًا وتعيسًا.',
    knownFacts: [
      'ريان يقضي 4 ساعات يوميًا منذ عامين في تعلم التصميم الرقمي ذاتيًا وله أعمال واعدة.',
      'آخر موعد لتثبيت الرغبات الجامعية بعد 5 أيام.',
      'الصدام الحاد معه جعله يغلق باب غرفته ويرفض النقاش.',
    ],
    missingInformation: [
      'طبيعة المناهج في الكليات المتاحة، وهل يوجد تخصص يجمع بين التصميم الرقمي وتقنيات واجهات المستخدم (UI/UX & Interactive Media).',
      'مدى معرفة ريان بواقع العمل الفعلي للمصممين المحترفين وتحدياته.',
    ],
    hiddenAssumptions: [
      'افتراض أن الوظائف التقليدية وحدها تضمن الأمان المالي في اقتصاد المستقبل.',
      'افتراض أن شغف المراهق إما نزوة عابرة بالكامل أو خطة ناضجة بالكامل.',
    ],
    stakeholders: [
      {
        name: 'ريان (الابن)',
        role: 'صاحب المستقبل الدراسي',
        declaredPosition: 'أريد دراسة ما أبدع فيه لا ما يختاره المجتمع لي.',
        hiddenInterest: 'يحتاج إلى شعور بالاستقلالية واحترام هويته ومهاراته.',
      },
      {
        name: 'الوالدان',
        role: 'الموجهون والداعمون',
        declaredPosition: 'نريد لريان مستقبلًا مهنيًا مستقرًا ومضمونًا.',
        hiddenInterest: 'القلق الأبوي من ندم الابن بعد التخرج.',
      },
    ],
    conflictingGoals: [
      'ضمان قابلية التوظيف والاستقرار الاقتصادي للابن.',
      'الحفاظ على دافعية الابن الداخلية وصحته النفسية.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: فتح قنوات الحوار قبل إغلاق التسجيل',
      narrative:
        'تبقى 4 أيام على إغلاق بوابة القبول، والتوتر يخيم على المنزل.',
      promptQuestion: 'أي نهج تتبعه مع ريان في هذه المرحلة؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: فحص الخطط الدراسية وترتيب لقاء لريان مع مدير تصميم محترف',
        revealedText:
          'أظهر اللقاء مع خبير الصناعة أن تخصص «تصميم التفاعل وتجربة المستخدم الرقمية» يجمع بين موهبة ريان البصرية وبين البرمجة التفاعلية المطلوبة بشدة في شركات التقنية.',
        costNote: 'اتصال لمدة 40 دقيقة مع مختص في المجال.',
        skillBonus: { alternative_generation: 9, critical_thinking: 7 },
      },
      options: [
        {
          id: 'fam_02_o1',
          label: 'إلزامه بتسجيل هندسة البرمجيات، واشتراط ذلك لاستمرار دعمه المالي الدراسي',
          philosophy: 'الوصاية الأبوية الحاسمة',
          decisionQualityScore: 44,
          outcomeQualityScore: 38,
          skillImpacts: {
            logical_analysis: 50,
            critical_thinking: 42,
            alternative_generation: 35,
            consequence_foresight: 42,
            stakeholder_empathy: 30,
            cognitive_flexibility: 38,
          },
          strengthPoint: 'انطلقت من حرص صادق على أمانه الوظيفي.',
          improvementNote: 'الإكراه في قرار مصيري يسلب الابن شعوره بالمسؤولية؛ فإن تعثر لامك، وإن نجح شعر بالاغتراب.',
          unexaminedAssumption: 'افترضت أن دخول الكلية يساوي النجاح فيها حتى مع انعدام الدافعية.',
          leadsToBranch: 'A',
        },
        {
          id: 'fam_02_o2',
          label: 'الاتفاق معه على استكشاف مسار مشترك (تصميم التفاعل الرقمي / هندسة الواجهات) بعد إجراء مقابلتين مع محترفين في السوق',
          philosophy: 'التوجيه التشاركي المبني على البيانات والبدائل الهجينة',
          decisionQualityScore: 94,
          outcomeQualityScore: 92,
          skillImpacts: {
            logical_analysis: 90,
            critical_thinking: 92,
            alternative_generation: 96,
            consequence_foresight: 92,
            stakeholder_empathy: 94,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'حولت الخلاف من صراع إرادات إلى رحلة بحث مشتركة، واكتشفت مسارًا يجمع الإبداع البصري بالقيمة السوقية.',
          improvementNote: 'ضع معه معايير واضحة لتقييم تقدمه بعد السنة الأولى.',
          leadsToBranch: 'B',
        },
        {
          id: 'fam_02_o3',
          label: 'تركه يسجل أي تخصص يريده دون أي نقاش أو تدخل منك ليتحمل مسؤوليته وحده',
          philosophy: 'التخلي عن دور التوجيه تحت شعار الحرية المطلقة',
          decisionQualityScore: 62,
          outcomeQualityScore: 60,
          skillImpacts: {
            logical_analysis: 58,
            critical_thinking: 56,
            alternative_generation: 60,
            consequence_foresight: 55,
            stakeholder_empathy: 72,
            cognitive_flexibility: 70,
          },
          strengthPoint: 'احترمت استقلالية قراره.',
          improvementNote: 'الشاب في الثامنة عشرة يحتاج إلى «مستشار» يوسع أفقه بمعلومات السوق، لا إلى وصي متسلط ولا إلى متفرج صامت.',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: تعثر السنة التحضيرية',
        narrative:
          'دخل ريان هندسة البرمجيات مكرهًا، وفي نهاية الفصل الأول رسب في مادتين وأصيب بفتور شديد وعزلة.',
        newInfoTitle: 'تقرير المرشد الأكاديمي',
        newInfoDetail:
          'المرشد يوضح أن قدرات ريان الذهنية ممتازة لكن دافعيته منعدمة، وأن بإمكانه التحويل إلى مسار «الوسائط التفاعلية وتصميم تجربة المستخدم» داخل نفس الكلية.',
        promptQuestion: 'كيف تتعامل مع هذا المنعطف؟',
        options: [
          {
            id: 'fam_02_a1',
            label: 'الموافقة على التحويل لمسار تصميم تجربة المستخدم والوسائط التفاعلية ودعمه لاستعادة ثقته بنفسه',
            philosophy: 'مراجعة الافتراضات وتصحيح المسار قبل فوات الأوان',
            decisionQualityScore: 88,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 86,
              alternative_generation: 88,
              consequence_foresight: 86,
              stakeholder_empathy: 90,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'تخليت عن العناد الأبوي حين ظهرت نتائج الواقع، وفتحت بابًا يجمع شغفه بالتقنية.',
            improvementNote: 'لو تم هذا الاستكشاف قبل التسجيل لوفركما فصلًا دراسيًا من الإحباط.',
            endingKey: 'E1',
          },
          {
            id: 'fam_02_a2',
            label: 'تشديد الرقابة عليه وإلزامه بدروس تقوية للاستمرار في المسار نفسه',
            philosophy: 'مضاعفة الضغط في المسار القسري',
            decisionQualityScore: 38,
            outcomeQualityScore: 30,
            skillImpacts: {
              logical_analysis: 40,
              critical_thinking: 35,
              alternative_generation: 32,
              consequence_foresight: 35,
              stakeholder_empathy: 28,
              cognitive_flexibility: 30,
            },
            strengthPoint: 'حاولت منعه من الاستسلام السريع.',
            improvementNote: 'الضغط الإضافي عندما تكون المشكلة في «الملاءمة والدافعية» يؤدي إلى الاحتراق النفسي.',
            patternSignal: 'sunk_cost_rigidity',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: بناء الالتزام العملي',
        narrative:
          'تحمس ريان بشدة لمسار «تصميم التفاعل وتجربة المستخدم» بعد لقائه بالخبير، وبدأ بإعداد ملف أعماله الأول.',
        newInfoTitle: 'فرصة تدريب صيفي مبكر',
        newInfoDetail:
          'عرض الخبير على ريان تدريبًا صيفيًا لمدة شهر قبل بدء الجامعة ليرى بيئة العمل الحقيقية.',
        promptQuestion: 'كيف تستثمر هذه الفرصة لبناء نضجه المهني؟',
        options: [
          {
            id: 'fam_02_b1',
            label: 'تشجيعه على خوض التدريب الصيفي والاتفاق على خطة مهارات تقنية وبصرية يطورها خلال سنوات الدراسة',
            philosophy: 'ربط الشغف بالانضباط المهني الواقعي',
            decisionQualityScore: 95,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 94,
              critical_thinking: 92,
              alternative_generation: 95,
              consequence_foresight: 95,
              stakeholder_empathy: 95,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'حولت الحماس العاطفي إلى التزام مهني مختبر في أرض الواقع.',
            improvementNote: 'استمر في دور المستشار الداعم.',
            endingKey: 'E1',
          },
          {
            id: 'fam_02_b2',
            label: 'الاكتفاء بالتسجيل الجامعي وتأجيل أي احتكاك بسوق العمل لما بعد التخرج',
            philosophy: 'الفصل التقليدي بين الدراسة والعمل',
            decisionQualityScore: 68,
            outcomeQualityScore: 74,
            skillImpacts: {
              logical_analysis: 68,
              critical_thinking: 65,
              alternative_generation: 64,
              consequence_foresight: 65,
              stakeholder_empathy: 72,
              cognitive_flexibility: 68,
            },
            strengthPoint: 'ضمنت استقراره الأكاديمي.',
            improvementNote: 'التجربة المبكرة في سوق العمل هي أفضل معلم للشباب لفهم متطلبات المهنة.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: الحيرة أمام متطلبات السوق',
        narrative:
          'سجل ريان في قسم فنون تقليدي عام، وبعد فصل دراسي شعر بأن المناهج نظرية وقديمة ولا تؤهله لسوق التصميم الرقمي الحديث.',
        newInfoTitle: 'طلب المشورة',
        newInfoDetail:
          'جاءك ريان بنفسه يطلب رأيك حول كيفية ربط دراسته بمجال التقنية الحديث.',
        promptQuestion: 'كيف تستجيب لمبادرته؟',
        options: [
          {
            id: 'fam_02_c1',
            label: 'الترحيب بمبادرته دون لوم، ومساعدته على التحويل لمسار التصميم الرقمي التفاعلي مع دورات تقنية مساندة',
            philosophy: 'الاحتواء والتوجيه البناء عند طلب المشورة',
            decisionQualityScore: 88,
            outcomeQualityScore: 86,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 85,
              alternative_generation: 88,
              consequence_foresight: 88,
              stakeholder_empathy: 92,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'تجنبت عبارة «قلت لك ذلك سابقًا» واستثمرت لحظة استعداده للتعلم.',
            improvementNote: 'المرافقة الاستشارية المبكرة كانت ستختصر عليه هذا الفصل.',
            endingKey: 'E1',
          },
          {
            id: 'fam_02_c2',
            label: 'تذكيره بأنه من اختار هذا المسار وعليه أن يكمله كما هو',
            philosophy: 'التشفي التربوي',
            decisionQualityScore: 42,
            outcomeQualityScore: 40,
            skillImpacts: {
              logical_analysis: 45,
              critical_thinking: 40,
              alternative_generation: 38,
              consequence_foresight: 40,
              stakeholder_empathy: 32,
              cognitive_flexibility: 35,
            },
            strengthPoint: 'حاولت تعليمه تحمل عواقب الاختيار.',
            improvementNote: 'معاقبة الابن على مراجعة قراره تغلق باب استشارتك مستقبلًا وتبقيه في مسار ضعيف.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'fam_02_e1',
        title: 'تكامل الشغف مع القيمة السوقية وعلاقة ثقة ناضجة',
        summary:
          'درس ريان تصميم التفاعل وتجربة المستخدم الرقمية بتفوق وشغف، وبنى ملف أعمال قويًا أهّله للعمل في شركات التقنية قبل تخرجه.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 94,
        outcomeQuality: 93,
        decisionVsOutcomeExplanation:
          'تجاوز ثنائية (الطب/الهندسة التقليدية مقابل الفن غير الوظيفي) إلى تخصص هجين حديث حقق السعادة النفسية والأمان المهني.',
        longTermImpact: 'استقلالية مهنية مبكرة للابن وعلاقة حوارية متينة مع الوالدين.',
        stakeholderReactions: [
          { stakeholder: 'ريان', reaction: 'شعور بالامتنان لأن والديه ساعداه على تبلور موهبته بدل قمعها.' },
        ],
      },
      E2: {
        id: 'fam_02_e2',
        title: 'اغتراب دراسي وفجوة ثقة بين الجيلين',
        summary:
          'أدى الإكراه أو التخلي التام إلى تعثر دراسي وشعور عميق بالاغتراب وضعف التواصل داخل الأسرة.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 41,
        outcomeQuality: 35,
        decisionVsOutcomeExplanation:
          'التعامل مع مستقبل الأبناء بعقلية الإملاء أو اللامبالاة يغفل حاجتهم للتوجيه التشاركي.',
        longTermImpact: 'سنوات دراسية ضائعة وتوتر في العلاقة الأسرية.',
        stakeholderReactions: [
          { stakeholder: 'ريان', reaction: 'انطواء وفقدان للحماس الأكاديمي.' },
        ],
      },
      E3: {
        id: 'fam_02_e3',
        title: 'مسار مقبول يحتاج إلى جسور عملية إضافية',
        summary:
          'استمر ريان في دراسته بهدوء، لكنه احتاج لاحقًا إلى جهد إضافي لربط دراسته بمتطلبات السوق الفعلية.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 70,
        outcomeQuality: 72,
        decisionVsOutcomeExplanation:
          'القرار حفظ الهدوء الأسري لكنه لم يستثمر كامل فرص الاحتكاك المبكر بالسوق.',
        longTermImpact: 'تخرج طبيعي مع حاجة لتأهيل مهني إضافي بعد الجامعة.',
        stakeholderReactions: [
          { stakeholder: 'الأسرة', reaction: 'رضا عام مع إدراك أهمية التدريب العملي المبكر.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'الاستكشاف المشترك والتخصصات البينية (Interdisciplinary)',
      explanation:
        'بدل الصدام بين رغبة الابن وخوف الأب، ابحثا معًا عن التقاطعات الحديثة التي تدمج موهبته بحاجات السوق المتنامية، واختبراها بلقاء محترفين.',
    },
    coreLesson:
      'أفضل القرارات الأسرية تنتقل من «فرض الوصاية» إلى «بناء البصيرة» عبر تعريض الأبناء لحقائق الواقع ومساعدتهم على صياغة بدائل ذكية.',
    practicalExercise: {
      question: 'عندما تختلف مع شخص أصغر سنًا حول قرار مستقبلي:',
      reflectionPrompts: [
        'هل معلوماتك عن سوق العمل مبنية على واقع اليوم أم واقع ما قبل عشرين عامًا؟',
        'كيف تساعده على اختبار فكرته عمليًا في أسبوعين بدل الجدال النظري لشهور؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_first_principles', 'acad_critical_thinking'],
  },
  {
    id: 'fam_03',
    worldId: 'family',
    title: 'سوء الفهم في مجموعة العائلة الرقمية',
    subtitle: 'إدارة الانفعالات والتأويلات الخاطئة في التواصل النصي',
    difficulty: 1,
    estimatedMinutes: 3,
    decisionType: 'إدارة خلافات وسوء فهم',
    targetSkills: ['critical_thinking', 'stakeholder_empathy', 'cognitive_flexibility'],
    initialSituation:
      'في مجموعة التواصل العائلية، نشرت أختك الكبرى «سارة» خبرًا عن تكريم ابنها، فكتبتَ أنت تعليقًا سريعًا أثناء انشغالك في العمل: «مبارك، عقبال ما يهتم بدراسته الجامعية بنفس الحماس». قصدتَ دعابة لطيفة، لكن سارة فهمتها كتقليل من إنجاز ابنها أمام العائلة، فردت برسالة عتاب حادة وغادرت المجموعة.',
    knownFacts: [
      'النص المكتوب يفتقر لنبرة الصوت وتعابير الوجه، مما يسهل إساءة تأويله.',
      'سارة تمر بفترة ضغط بسبب قلقها أصلًا على درجات ابنها الجامعية.',
      'بقية أفراد العائلة في المجموعة صامتون ويترقبون ردك.',
    ],
    missingInformation: [
      'ما إذا كان ابن أختك قد واجه مشكلة دراسية حديثة لم تكن تعلم بها حين كتبت التعليق.',
    ],
    hiddenAssumptions: [
      'افتراض أن الآخرين يحاسبوننا على «نياتنا الداخلية» لا على «وقع كلماتنا الظاهر».',
      'افتراض أن شرح النية في نقاش نصي علني سيحل سوء الفهم بدل أن يوسعه.',
    ],
    stakeholders: [
      {
        name: 'سارة (الأخت الكبرى)',
        role: 'الأم الفخورة والقلقة',
        declaredPosition: 'تعليقك أحرج ابني وأفسد فرحتنا أمام العائلة.',
        hiddenInterest: 'تريد حماية ثقة ابنها بنفسه والشعور بالتقدير العائلي.',
      },
      {
        name: 'بقية أفراد العائلة',
        role: 'متابعو المجموعة',
        declaredPosition: 'الرغبة في بقاء المجموعة مساحة ودية.',
        hiddenInterest: 'عدم الانقسام في خلاف عائلي محرج.',
      },
    ],
    conflictingGoals: [
      'توضيح حسن نيتك ودفع تهمة الإساءة المتعمدة.',
      'احتواء مشاعر أختك وابنها سريعًا قبل تحول الموقف إلى قطيعة.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: الاستجابة الأولى بعد مغادرة سارة للمجموعة',
      narrative:
        'الرسالة الحادة من سارة ما زالت آخر رسالة في المجموعة، وهاتفك بيدك.',
      promptQuestion: 'ما خطوتك الأولى الآن؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: الاستفسار هاتفيًا من والدتك عن سبب حساسية سارة الشديدة حول الدراسة',
        revealedText:
          'علمت من والدتك أن ابن سارة تلقى إنذارًا أكاديميًا الأسبوع الماضي وكان مكتئبًا، وأن هذا التكريم الرياضي كان أول شيء يرفع معنوياته، فجاء تعليقك — دون قصد منك — على الجرح تمامًا!',
        costNote: 'اتصال مدته 3 دقائق قبل كتابة أي حرف.',
        skillBonus: { stakeholder_empathy: 10, critical_thinking: 6 },
      },
      options: [
        {
          id: 'fam_03_o1',
          label: 'كتابة رد طويل في المجموعة يثبت أن نيتك كانت سليمة وأن سارة بالغت في الحساسية وصعدت الأمر بلا مبرر',
          philosophy: 'الدفاع العلني عن الذات وتجريم ردة فعل الطرف الآخر',
          decisionQualityScore: 40,
          outcomeQualityScore: 34,
          skillImpacts: {
            logical_analysis: 45,
            critical_thinking: 40,
            alternative_generation: 38,
            consequence_foresight: 35,
            stakeholder_empathy: 28,
            cognitive_flexibility: 38,
          },
          strengthPoint: 'حاولت الدفاع عن سلامة نيتك.',
          improvementNote: 'الجدال النصي العلني وتخطئة مشاعر الغاضب يصب الزيت على النار ويحول الهفوة إلى معركة كرامة.',
          patternSignal: 'stakeholder_blindness',
          leadsToBranch: 'A',
        },
        {
          id: 'fam_03_o2',
          label: 'الاتصال هاتفيًا بسارة وابنها فورًا للاعتذار الصادق عن الصياغة غير الموفقة، ثم كتابة تهنئة خالصة وإيجابية في المجموعة',
          philosophy: 'الانتقال من النص إلى الصوت، والاعتذار عن الأثر لا النية',
          decisionQualityScore: 95,
          outcomeQualityScore: 94,
          skillImpacts: {
            logical_analysis: 90,
            critical_thinking: 92,
            alternative_generation: 92,
            consequence_foresight: 95,
            stakeholder_empathy: 98,
            cognitive_flexibility: 94,
          },
          strengthPoint: 'أدركت أن سوء الفهم النصي لا يُحل بنص آخر، وركزت على جبر خاطر المتضرر قبل الدفاع عن نفسك.',
          improvementNote: 'تجنب المزاح المزدوج في المنصات النصية الجماعية مستقبلًا.',
          leadsToBranch: 'B',
        },
        {
          id: 'fam_03_o3',
          label: 'حذف تعليقك بصمت وعدم التواصل مع سارة حتى تهدأ من تلقاء نفسها',
          philosophy: 'الانسحاب الصامت وتجاهل الجرح العاطفي',
          decisionQualityScore: 56,
          outcomeQualityScore: 52,
          skillImpacts: {
            logical_analysis: 55,
            critical_thinking: 52,
            alternative_generation: 50,
            consequence_foresight: 52,
            stakeholder_empathy: 50,
            cognitive_flexibility: 58,
          },
          strengthPoint: 'امتنعت عن التصعيد اللفظي.',
          improvementNote: 'الصمت بعد حدوث جرح علني يُفسر غالبًا كاستخفاف أو برود، فيطيل أمد الجفاء.',
          patternSignal: 'risk_aversion',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: اتساع الخلاف العائلي',
        narrative:
          'أوصل أحد الأقارب رسالتك الدفاعية لسارة فازدادت غضبًا، وتدخلت والدتكما مستاءة من تحول فرحة الحفيد إلى شجار.',
        newInfoTitle: 'انكشاف السياق الخفي',
        newInfoDetail:
          'علمت الآن فقط أن ابن سارة كان يمر بأزمة دراسية حقيقية وأن تعليقك لمس جرحًا حساسًا لديه.',
        promptQuestion: 'كيف تنهي هذا الاحتقان بعد معرفة المعلومة الجديدة؟',
        options: [
          {
            id: 'fam_03_a1',
            label: 'زيارة سارة وابنها بهدية رمزية، والاعتراف بأنك لم تكن تعلم بظرفه الدراسي والاعتذار عن التعليق والرد الدفاعي',
            philosophy: 'الشجاعة في التراجع وجبر الخاطر العملي',
            decisionQualityScore: 88,
            outcomeQualityScore: 82,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 86,
              alternative_generation: 85,
              consequence_foresight: 86,
              stakeholder_empathy: 92,
              cognitive_flexibility: 94,
            },
            strengthPoint: 'امتلكت المرونة للتراجع الكامل فور معرفة السياق الحقيقي.',
            improvementNote: 'لو اتصلت قبل كتابة الرد الدفاعي لوفرت على العائلة هذا التوتر.',
            endingKey: 'E1',
          },
          {
            id: 'fam_03_a2',
            label: 'التمسك بأنك لم تكن تعلم، وبالتالي لا يلزمك اعتذار',
            philosophy: 'المحاكمات المنطقية الجافة في العلاقات الإنسانية',
            decisionQualityScore: 38,
            outcomeQualityScore: 32,
            skillImpacts: {
              logical_analysis: 45,
              critical_thinking: 38,
              alternative_generation: 35,
              consequence_foresight: 35,
              stakeholder_empathy: 25,
              cognitive_flexibility: 30,
            },
            strengthPoint: 'تمسكت ببراءة نيتك.',
            improvementNote: 'إذا دُست على قدم شخص دون قصد، فإنك تعتذر لأن قدمه تألمت لا لأنك تعمدت إيذاءه.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: أثر المكالمة الصوتية الدافئة',
        narrative:
          'ما إن سمعت سارة صوتك الدافئ واعتذارك الصادق حتى هدأت تمامًا، وأخبرتك بظرف ابنها الدراسي وشكرت تفهمك.',
        newInfoTitle: 'فرصة دعم إيجابية',
        newInfoDetail:
          'ابن أختك يدرس مادة قريبة من مجال خبرتك ويمكنك مساعدته فيها.',
        promptQuestion: 'كيف تختتم الموقف؟',
        options: [
          {
            id: 'fam_03_b1',
            label: 'إعادة سارة للمجموعة برضاها، وإرسال رسالة فخر بابنها، وعرض جلسة مراجعة ودية معه في المادة التي يستصعبها',
            philosophy: 'تحويل سوء الفهم العابر إلى تقارب ودعم فعلي',
            decisionQualityScore: 96,
            outcomeQualityScore: 96,
            skillImpacts: {
              logical_analysis: 94,
              critical_thinking: 94,
              alternative_generation: 95,
              consequence_foresight: 96,
              stakeholder_empathy: 98,
              cognitive_flexibility: 95,
            },
            strengthPoint: 'حولت لحظة سوء فهم كادت تسبب قطيعة إلى فرصة لتعميق المودة ودعم الشاب عمليًا.',
            improvementNote: 'هذا النموذج التواصلي يستحق التعميم في كل خلاف نصي.',
            endingKey: 'E1',
          },
          {
            id: 'fam_03_b2',
            label: 'الاكتفاء بانتهاء المكالمة وعدم كتابة شيء إضافي في المجموعة',
            philosophy: 'الاكتفاء بالحل الخاص دون ترميم الأثر العلني',
            decisionQualityScore: 74,
            outcomeQualityScore: 76,
            skillImpacts: {
              logical_analysis: 74,
              critical_thinking: 72,
              alternative_generation: 70,
              consequence_foresight: 74,
              stakeholder_empathy: 78,
              cognitive_flexibility: 75,
            },
            strengthPoint: 'حللت أصل الخلاف مع سارة.',
            improvementNote: 'إضافة كلمة طيبة في المجموعة تُنهي حرج بقية أفراد العائلة وتعيد سارة بكرامة.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: الجفاء الصامت',
        narrative:
          'مر أسبوعان من الفتور الصامت بينكما، واقترب موعد اللقاء العائلي الأسبوعي.',
        newInfoTitle: 'معرفة السبب متأخرًا',
        newInfoDetail:
          'عرفت بقصة الإنذار الأكاديمي لابنها قبل اللقاء العائلي بيوم.',
        promptQuestion: 'كيف تكسر الجليد قبل اللقاء؟',
        options: [
          {
            id: 'fam_03_c1',
            label: 'الاتصال بسارة قبل اللقاء للاعتذار اللطيف وتأكيد اعتزازك بابنها',
            philosophy: 'المبادرة المتأخرة خير من استمرار الجفاء',
            decisionQualityScore: 84,
            outcomeQualityScore: 80,
            skillImpacts: {
              logical_analysis: 82,
              critical_thinking: 82,
              alternative_generation: 80,
              consequence_foresight: 84,
              stakeholder_empathy: 88,
              cognitive_flexibility: 86,
            },
            strengthPoint: 'منعت تحول الجفاء المؤقت إلى حاجز دائم.',
            improvementNote: 'المبادرة في الساعة الأولى أسهل وأعمق أثرًا من المبادرة بعد أسبوعين.',
            endingKey: 'E3',
          },
          {
            id: 'fam_03_c2',
            label: 'حضور اللقاء والتصرف وكأن شيئًا لم يكن دون أي إشارة للموضوع',
            philosophy: 'التجاهل المستمر',
            decisionQualityScore: 52,
            outcomeQualityScore: 50,
            skillImpacts: {
              logical_analysis: 52,
              critical_thinking: 50,
              alternative_generation: 48,
              consequence_foresight: 50,
              stakeholder_empathy: 48,
              cognitive_flexibility: 50,
            },
            strengthPoint: 'تجنبت فتح نقاش مباشر.',
            improvementNote: 'العتب غير المصفى يبقى كحاجز خفي يقلل من دفء العلاقة.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'fam_03_e1',
        title: 'صفاء عائلي أعمق وتحول الهفوة إلى جسر مودة',
        summary:
          'عادت سارة إلى المجموعة بروح طيبة، وشعر ابنها بدعمك وتشجيعك، وتعلم الجميع كيف يُحتوى سوء الفهم النصي بالحوار الصوتي المباشر.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 95,
        outcomeQuality: 95,
        decisionVsOutcomeExplanation:
          'التمييز بين «سلامة النية» و«سوء الأثر» والانتقال الفوري للمكالمة الصوتية أنهى الخلاف في مهده.',
        longTermImpact: 'مناعة عائلية ضد الخلافات النصية العابرة.',
        stakeholderReactions: [
          { stakeholder: 'سارة وابنها', reaction: 'محبة مضاعفة وتقدير لنبلك وسرعة مبادرتك.' },
        ],
      },
      E2: {
        id: 'fam_03_e2',
        title: 'قطيعة باردة بسبب جملة عابرة',
        summary:
          'تحولت دعابة غير مقصودة من سبع كلمات إلى جفاء عائلي امتد لشهور بسبب الإصرار على الدفاع الذاتي بدل فهم ألم الطرف الآخر.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 42,
        outcomeQuality: 36,
        decisionVsOutcomeExplanation:
          'معاملة العلاقات الأسرية بمنطق المحاكمات القضائية (إثبات براءة النية) يربح الجدال ويخسر الإنسان.',
        longTermImpact: 'حذر وتوتر في التواصل العائلي.',
        stakeholderReactions: [
          { stakeholder: 'العائلة', reaction: 'أسف لتحول مناسبة فرح إلى خلاف طويل.' },
        ],
      },
      E3: {
        id: 'fam_03_e3',
        title: 'عودة الهدوء بعد فترة فتور',
        summary:
          'انتهى الخلاف تدريجيًا وعادت الأمور لطبيعتها، وإن كان التدارك المتأخر قد استهلك طاقة نفسية كان يمكن توفيرها.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 76,
        outcomeQuality: 75,
        decisionVsOutcomeExplanation:
          'الخطوة التصحيحية نجحت في إنهاء التوتر.',
        longTermImpact: 'حرص أكبر في صياغة الرسائل المكتوبة.',
        stakeholderReactions: [
          { stakeholder: 'سارة', reaction: 'تقبلت المبادرة وعادت المياه لمجاريها.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'قاعدة: الخلاف النصي لا يُحل بنص، والاعتذار يكون عن الأثر',
      explanation:
        'عندما يُساء فهم رسالة نصية، ارفع سماعة الهاتف فورًا؛ نبرة الصوت الصادقة تحل في دقيقتين ما تعجز عنه عشرون رسالة دفاعية.',
    },
    coreLesson:
      'نحن نقيم أنفسنا بنوايانا، بينما يقيمنا الآخرون بأثر كلماتنا عليهم؛ الذكاء العاطفي يجسر هذه الفجوة بالاعتذار عن الأثر غير المقصود.',
    practicalExercise: {
      question: 'تذكر خلافًا نشأ بسبب رسالة واتساب أو بريد إلكتروني:',
      reflectionPrompts: [
        'كم رسالة استغرق الجدال النصي، وكم دقيقة كان سيستغرق لو تحول إلى اتصال صوتي؟',
        'ما المعلومة الغائبة عن ظروف الطرف الآخر التي فسرت ردة فعله الحادة؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_cognitive_biases', 'acad_critical_thinking'],
  },
  {
    id: 'fam_04',
    worldId: 'family',
    title: 'توزيع مسؤولية رعاية الوالد المسن بين الإخوة',
    subtitle: 'العدالة التشاركية وإدارة الأعباء العائلية طويلة الأمد',
    difficulty: 3,
    estimatedMinutes: 5,
    decisionType: 'مسؤوليات مشتركة وتفاوض عائلي',
    targetSkills: ['alternative_generation', 'stakeholder_empathy', 'logical_analysis'],
    initialSituation:
      'بعد وعكة صحية لوالدك المسن، أصبح يحتاج إلى متابعة يومية ومرافقة طبية ثلاث مرات أسبوعيًا. أنت تسكن قربه فحملت العبء وحدك طوال الشهرين الماضيين حتى أُنهكت مهنيًا وأسريًا، بينما يكتفي شقيقاك (أحدهما ميسور ماديًا ومشغول جدًا، والآخر موظف يسكن في طرف المدينة) بالزيارة الخاطفة يوم الجمعة.',
    knownFacts: [
      'استمرار الوضع الحالي يعرضك لخطر الاحتراق النفسي والتقصير في عملك وبيتك.',
      'والدك يرتاح لوجودك ويرفض فكرة دار الرعاية تمامًا.',
      'لم يسبق لك أن جلست مع شقيقيك لوضع جدول واضح، بل كنت تتوقع منهما المبادرة تلقائيًا.',
    ],
    missingInformation: [
      'ما الذي يستطيع كل شقيق تقديمه (وقت، أم مال لتوفير ممرض منزلي، أم مهام إدارية وطبية محددة).',
    ],
    hiddenAssumptions: [
      'افتراض أن الإخوة يدركون حجم إنهاكك اليومي دون أن تصرح به لأنك تبدو متماسكًا.',
      'افتراض أن المشاركة العادلة تعني بالضرورة التساوي في نفس نوع الجهد (عدد الساعات البدنية فقط).',
    ],
    stakeholders: [
      {
        name: 'أنت (الشقيق الأقرب سكنًا)',
        role: 'المتحمل الرئيسي للرعاية اليومية',
        declaredPosition: 'أريد بر والدي لكنني لم أعد أتحمل العبء وحدي.',
        hiddenInterest: 'تخشى أن يُفهم طلبك للمساعدة على أنه تبرم من خدمة الوالد.',
      },
      {
        name: 'الشقيقان الآخران',
        role: 'شركاء المسؤولية',
        declaredPosition: 'نحن نقدر جهودك ومستعدون للمساعدة، لكن ظروفنا صعبة.',
        hiddenInterest: 'الاعتياد المريح على قيامك بالمهمة دون تكليف محدد لهم.',
      },
    ],
    conflictingGoals: [
      'توفير أفضل رعاية كريمة ومستقرة للوالد.',
      'حماية توازنك الصحي والمهني والأسري وتوزيع العبء بعدالة.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: كسر دائرة الصمت والاحتقان',
      narrative:
        'شعرت اليوم بإرهاق شديد بعد ثالث موعد طبي هذا الأسبوع، وتفكر في كيفية مفاتحة شقيقيك.',
      promptQuestion: 'كيف تبادر لمعالجة هذا الخلل في توزيع المسؤولية؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: حصر المهام الأسبوعية الفعلية وتكلفة الرعاية التمريضية المساندة',
        revealedText:
          'عند كتابة قائمة المهام، تبين أن 50% من العبء يمكن أن يقوم به ممرض منزلي صباحي بتكلفة 600 دولار شهريًا، والباقي يتوزع بين مواعيد طبية، وتأمين أدوية، ومؤانسة مسائية.',
        costNote: 'نصف ساعة لتفصيل الاحتياجات بدقة.',
        skillBonus: { logical_analysis: 8, alternative_generation: 8 },
      },
      options: [
        {
          id: 'fam_04_o1',
          label: 'الانفجار غضبًا في وجههما يوم الجمعة واتهامهما بالعقوق والأنانية',
          philosophy: 'التفريغ الانفعالي بعد الكبت الطويل',
          decisionQualityScore: 44,
          outcomeQualityScore: 38,
          skillImpacts: {
            logical_analysis: 42,
            critical_thinking: 40,
            alternative_generation: 38,
            consequence_foresight: 38,
            stakeholder_empathy: 35,
            cognitive_flexibility: 42,
          },
          strengthPoint: 'كسرت حاجز الصمت أخيرًا.',
          improvementNote: 'الاتهام الأخلاقي المباشر يدفع الطرف الآخر للدفاع عن نفسه وإنكار تقصيره بدل التعاون في الحل.',
          patternSignal: 'rushed_closure',
          leadsToBranch: 'A',
        },
        {
          id: 'fam_04_o2',
          label: 'دعوتهما لاجتماع هادئ بعرض قائمة المهام الأسبوعية، واقتراح صيغة تكاملية (تمويل ممرض مساند + توزيع المواعيد والمهام المحددة)',
          philosophy: 'تحويل الشكوى العامة إلى هندسة مسؤوليات متكاملة',
          decisionQualityScore: 95,
          outcomeQualityScore: 93,
          skillImpacts: {
            logical_analysis: 94,
            critical_thinking: 92,
            alternative_generation: 96,
            consequence_foresight: 94,
            stakeholder_empathy: 92,
            cognitive_flexibility: 92,
          },
          strengthPoint: 'وضعت أمامهما مهام محددة قابلة للتوزيع وفق قدرة كل فرد (وقت، مال، متابعة)، فجعلت التعاون سهلًا وواضحًا.',
          improvementNote: 'اتفقوا على مراجعة الجدول كل شهرين.',
          leadsToBranch: 'B',
        },
        {
          id: 'fam_04_o3',
          label: 'الاستمرار في الصمت وتحمل العبء وحدك احتسابًا للأجر وتفاديًا لأي خلاف',
          philosophy: 'التضحية الذاتية غير المستدامة',
          decisionQualityScore: 52,
          outcomeQualityScore: 45,
          skillImpacts: {
            logical_analysis: 48,
            critical_thinking: 50,
            alternative_generation: 42,
            consequence_foresight: 44,
            stakeholder_empathy: 65,
            cognitive_flexibility: 48,
          },
          strengthPoint: 'حافظت على هدوء العلاقة الظاهري.',
          improvementNote: 'الرعاية طويلة الأمد ماراثون وليست سباق سرعة؛ انهيارك الصحي سيضر والدك نفسه قبل أي شخص آخر.',
          patternSignal: 'risk_aversion',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: الدفاعية والتوتر بين الإخوة',
        narrative:
          'بعد المواجهة الحادة، شعر شقيقاك بالإهانة، وعلل كل منهما تقصيره بأنه ظن أن الأمور ميسرة لديك.',
        newInfoTitle: 'استعداد مشروط',
        newInfoDetail:
          'أبدى الشقيق الأكبر استعداده لتحمل التكلفة المالية لممرض منزلي إذا وُضعت خطة واضحة بعيدًا عن التراشق.',
        promptQuestion: 'كيف تحول مسار النقاش من اللوم إلى العمل؟',
        options: [
          {
            id: 'fam_04_a1',
            label: 'الاعتذار عن حدة الانفعال بسبب الإرهاق، وطرح جدول مهام واضح يتكفل فيه الشقيق الميسور بتكلفة الممرض والآخر بمواعيد نهاية الأسبوع',
            philosophy: 'الانتقال من اللوم الماضي إلى التصميم المستقبلي',
            decisionQualityScore: 88,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 85,
              alternative_generation: 88,
              consequence_foresight: 86,
              stakeholder_empathy: 88,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'تجاوزت لحظة الغضب وصغت اتفاقًا عمليًا مستدامًا.',
            improvementNote: 'طلب المشاركة قبل الوصول لحافة الإنهاك يمنع الانفجار العاطفي.',
            endingKey: 'E1',
          },
          {
            id: 'fam_04_a2',
            label: 'رفض مساهمتهما المالية بدافع الكبرياء والقطيعة',
            philosophy: 'المعاقبة الذاتية',
            decisionQualityScore: 36,
            outcomeQualityScore: 30,
            skillImpacts: {
              logical_analysis: 35,
              critical_thinking: 35,
              alternative_generation: 30,
              consequence_foresight: 32,
              stakeholder_empathy: 30,
              cognitive_flexibility: 28,
            },
            strengthPoint: 'لا توجد مصلحة في رفض الحل بعد طلبه.',
            improvementNote: 'الكبرياء هنا يحرم والدك من رعاية أفضل ويبقيك في دائرة الإنهاك.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: تثبيت النظام التشاركي',
        narrative:
          'تفاعل شقيقاك بإيجابية كبيرة حين رأيا القائمة المفصلة؛ تكفل الشقيق الأكبر براتب الممرض المنزلي الصباحي، والتزم الآخر بمرافقة الوالد يومي الأربعاء والسبت.',
        newInfoTitle: 'راحة الوالد النفسية',
        newInfoDetail:
          'سعد الوالد كثيرًا لأنه أصبح يرى أبناءه الثلاثة بانتظام دون أن يشعر بأنه عبء ثقيل على واحد منهم فقط.',
        promptQuestion: 'كيف تضمن استدامة هذا الترتيب دون فتور؟',
        options: [
          {
            id: 'fam_04_b1',
            label: 'إنشاء تقويم عائلي مشترك للمواعيد الطبية والزيارات مع مراجعة شهرية ودية',
            philosophy: 'مأسسة التعاون العائلي بأدوات بسيطة وواضحة',
            decisionQualityScore: 96,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 95,
              critical_thinking: 92,
              alternative_generation: 95,
              consequence_foresight: 96,
              stakeholder_empathy: 95,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'حولت النوايا الطيبة إلى نظام مستدام يحفظ كرامة الوالد وتماسك الإخوة.',
            improvementNote: 'استمر في المرونة عند حدوث ظروف طارئة لأي شقيق.',
            endingKey: 'E1',
          },
          {
            id: 'fam_04_b2',
            label: 'ترك التنفيذ يعتمد على التذكير الهاتفي اليومي منك لشقيقيك',
            philosophy: 'بقاء العبء الذهني والتنسيقي عليك وحدك',
            decisionQualityScore: 66,
            outcomeQualityScore: 70,
            skillImpacts: {
              logical_analysis: 68,
              critical_thinking: 65,
              alternative_generation: 64,
              consequence_foresight: 62,
              stakeholder_empathy: 70,
              cognitive_flexibility: 68,
            },
            strengthPoint: 'خففت العبء البدني.',
            improvementNote: 'العبء الذهني في ملاحقة وتذكير الآخرين يوميًا مرهق أيضًا؛ التقويم المشترك ينقل الملكية للجميع.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: الإنهاك الصحي المفاجئ',
        narrative:
          'بعد شهر آخر من الصمت، أصبت بوعكة صحية ألزمتك الفراش أسبوعًا، فارتبك شقيقاك لعدم معرفتهما بتفاصيل أدوية الوالد ومواعيده.',
        newInfoTitle: 'يقظة الإخوة',
        newInfoDetail:
          'أدرك شقيقاك حجم ما كنت تتحمله بصمت وطلبا منك وضع نظام دائم يتشاركون فيه.',
        promptQuestion: 'كيف تستثمر هذه اللحظة؟',
        options: [
          {
            id: 'fam_04_c1',
            label: 'توثيق ملف الوالد الطبي وتوزيع المسؤوليات المالية والزمنية بينكم الثلاثة بشكل دائم',
            philosophy: 'التحول من المركزية الفردية إلى الشراكة المستدامة',
            decisionQualityScore: 86,
            outcomeQualityScore: 82,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 84,
              alternative_generation: 86,
              consequence_foresight: 86,
              stakeholder_empathy: 88,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'أسست نظامًا مستدامًا يحمي الوالد حتى في غيابك.',
            improvementNote: 'طلب المساندة مبكرًا فضيلة وليس ضعفًا.',
            endingKey: 'E1',
          },
          {
            id: 'fam_04_c2',
            label: 'العودة لتحمل كل شيء وحدك فور تعافيك بحجة أنك الأدرى بالتفاصيل',
            philosophy: 'احتكار المسؤولية',
            decisionQualityScore: 45,
            outcomeQualityScore: 42,
            skillImpacts: {
              logical_analysis: 45,
              critical_thinking: 42,
              alternative_generation: 40,
              consequence_foresight: 40,
              stakeholder_empathy: 50,
              cognitive_flexibility: 38,
            },
            strengthPoint: 'حرص عالٍ على دقة الرعاية.',
            improvementNote: 'احتكار المعرفة والمسؤولية يجعل رعاية والدك هشة ومرتبطة بصحتك الفردية فقط.',
            endingKey: 'E2',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'fam_04_e1',
        title: 'رعاية كريمة مستدامة وتكامل أخوي متوازن',
        summary:
          'حصل الوالد على رعاية تمريضية وعائلية ممتازة، واستعدتَ توازنك المهني والأسري، وزادت الألفة بين الإخوة الثلاثة لتشاركهم في البر كلٌّ بحسب استطاعته.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 94,
        outcomeQuality: 93,
        decisionVsOutcomeExplanation:
          'تحويل العبء الغامض إلى مهام محددة وموزعة بين المال والوقت والجهد حقق العدالة التشاركية.',
        longTermImpact: 'استقرار صحي للوالد وللقائمين على رعايته.',
        stakeholderReactions: [
          { stakeholder: 'الوالد', reaction: 'سعادة برؤية أبنائه متعاونين ومجتمعين حوله دون إرهاق.' },
          { stakeholder: 'الإخوة', reaction: 'شعور بالرضا للمساهمة الواضحة والمنظمة.' },
        ],
      },
      E2: {
        id: 'fam_04_e2',
        title: 'احتراق نفسي وتصدع في العلاقات الأخوية',
        summary:
          'أدى الكبت الطويل ثم الانفجار أو احتكار المسؤولية إلى إرهاق شديد وتوتر دائم بين الإخوة انعكس سلبًا على أجواء رعاية الوالد.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 44,
        outcomeQuality: 38,
        decisionVsOutcomeExplanation:
          'توقع أن يقرأ الآخرون أفكارك دون طلب واضح ومفصل يقود حتمًا إلى الاستياء والاحتراق.',
        longTermImpact: 'إجهاد مستمر وشعور بالمرارة العائلية.',
        stakeholderReactions: [
          { stakeholder: 'الأسرة', reaction: 'توتر وشعور بالذنب المتبادل.' },
        ],
      },
      E3: {
        id: 'fam_04_e3',
        title: 'تحسن جزئي يحتاج إلى تنظيم أوضح',
        summary:
          'خف العبء البدني بفضل المساهمة الجزئية، لكن بقاء التنسيق اليومي غير الموثق تطلب جهدًا إضافيًا.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 70,
        outcomeQuality: 72,
        decisionVsOutcomeExplanation:
          'المشاركة بدأت بالفعل لكنها تحتاج إلى أداة تنظيمية مشتركة لتقليل العبء الذهني.',
        longTermImpact: 'رعاية جيدة مع قابلية للتحسين التنظيمي.',
        stakeholderReactions: [
          { stakeholder: 'الإخوة', reaction: 'تعاون مقبول عند التذكير.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'تفكيك العبء إلى (وقت + مال + إدارة) وتوزيعه بمصارحة هادئة',
      explanation:
        'العدالة العائلية لا تعني أن يفعل الجميع الشيء نفسه، بل أن يسهم كل فرد بما يملكه (المال للمشغول، والوقت للقريب) ضمن جدول واضح.',
    },
    coreLesson:
      'الصمت عن العبء الزائد ليس فضيلة إذا كان ينتهي بالاحتراق أو الضغينة؛ المصارحة المبكرة والمنظمة تحفظ الود وتديم المعروف.',
    practicalExercise: {
      question: 'فكر في مسؤولية مشتركة (في الأسرة أو العمل) تشعر بأنك تحملها وحدك:',
      reflectionPrompts: [
        'هل طلبت مساهمة محددة وواضحة أم اكتفيت بالتلميح وتوقع المبادرة؟',
        'كيف يمكن تقسيم المسؤولية إلى مهام مختلفة تناسب قدرات كل طرف؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_systems_thinking', 'acad_alternative_generation' as string],
  },
  {
    id: 'fam_05',
    worldId: 'family',
    title: 'السكن قريبًا من العائلة الممتدة أم قرب مقر العمل الجديد',
    subtitle: 'الموازنة بين القرب الاجتماعي وجودة الحياة اليومية للأسرة النووية',
    difficulty: 2,
    estimatedMinutes: 4,
    decisionType: 'توازن مصالح وجودة حياة',
    targetSkills: ['consequence_foresight', 'logical_analysis', 'stakeholder_empathy'],
    initialSituation:
      'انتقلت إلى عمل جديد في شمال المدينة. خيارك الأول: السكن بجوار عملك ومدارس أطفالك (مما يوفر ساعتين ونصف من القيادة يوميًا)، لكنه يبعد 45 دقيقة عن منزل عائلتك الممتدة. خيارك الثاني: البقاء في نفس حي العائلة الممتدة إرضاءً لرغبتهم، مع تحمل ساعتين ونصف من الزحام المروري يوميًا.',
    knownFacts: [
      'القيادة ساعتين ونصف يوميًا تعني 12.5 ساعة أسبوعيًا (أكثر من 50 ساعة شهريًا) تضيع في الزحام.',
      'زيارتك الفعلية للعائلة الممتدة تحدث مرتين أسبوعيًا (غالبًا في المساء ونهاية الأسبوع).',
      'شريك حياتك يفضل السكن قرب العمل والمدارس لتوفير وقت الأسرة اليومي.',
    ],
    missingInformation: [
      'تأثير إرهاق الطريق اليومي على جودة جلوسك مع أطفالك ومع والديك نفسيهما.',
    ],
    hiddenAssumptions: [
      'افتراض أن القرب الجغرافي بالأمتار يساوي تلقائيًا جودة التواصل والبر.',
      'افتراض أن التكلفة اليومية الثابتة (5 أيام عمل) أقل أهمية من تكلفة المشوار الأسبوعي (يومين).',
    ],
    stakeholders: [
      {
        name: 'شريك الحياة والأطفال',
        role: 'الأسرة النووية',
        declaredPosition: 'نريد رؤيتك نشيطًا وحاضرًا معنا كل مساء بدل أن تعود منهكًا من الطريق.',
        hiddenInterest: 'الاستقرار اليومي وقرب المدارس.',
      },
      {
        name: 'العائلة الممتدة (الوالدان)',
        role: 'الأصل العائلي',
        declaredPosition: 'تعودنا على وجودكم في نفس الحي ونخشى أن يقل تواصلكم إذا ابتعدتم.',
        hiddenInterest: 'الاطمئنان النفسي إلى أن الانتقال الجغرافي لا يعني الجفاء العاطفي.',
      },
    ],
    conflictingGoals: [
      'الحفاظ على طاقتك اليومية وجودة وقت أسرتك الصغيرة.',
      'طمأنة الوالدين والحفاظ على صلة وثيقة ومنتظمة بهم.',
    ],
    stage1: {
      stageTitle: 'المرحلة الأولى: حساب المعادلة الزمنية والعاطفية',
      narrative:
        'عقد الإيجار الحالي ينتهي هذا الشهر، وعليك حسم قرار الموقع الجديد.',
      promptQuestion: 'كيف تتخذ قرار السكن؟',
      additionalInfo: {
        buttonLabel: 'أحتاج إلى معلومات إضافية: حساب ميزانية الوقت الأسبوعية للمسارين',
        revealedText:
          'المقارنة الرقمية أظهرت أن السكن قرب العمل يوفر 11 ساعة أسبوعيًا من الزحام، بينما تزيد رحلة زيارتي العائلة الأسبوعيتين بمقدار ساعة ونصف فقط في أوقات غير الذروة (صافي وفر: 9.5 ساعات أسبوعيًا!).',
        costNote: 'حساب بسيط لمدة 10 دقائق.',
        skillBonus: { logical_analysis: 9, consequence_foresight: 7 },
      },
      options: [
        {
          id: 'fam_05_o1',
          label: 'السكن قرب العمل والمدارس لتوفير 10 ساعات أسبوعيًا، مع تثبيت يومين أسبوعيًا مقدسين لزيارة الوالدين واتصال يومي ثابت',
          philosophy: 'تحسين التكرار الأعلى (اليومي) مع ضمان جودة التواصل العائلي',
          decisionQualityScore: 93,
          outcomeQualityScore: 92,
          skillImpacts: {
            logical_analysis: 95,
            critical_thinking: 90,
            alternative_generation: 90,
            consequence_foresight: 94,
            stakeholder_empathy: 90,
            cognitive_flexibility: 90,
          },
          strengthPoint: 'بنيت القرار على حساب التردد الزمني (5 أيام ذروة مقابل يومين غير ذروة)، وعالجت المخاوف العاطفية للوالدين بالتزام عملي.',
          improvementNote: 'أشرك الوالدين في زيارة منزلك الجديد فور الانتقال ليشعرا بألفته.',
          leadsToBranch: 'B',
        },
        {
          id: 'fam_05_o2',
          label: 'البقاء في حي العائلة الممتدة وتحمل ساعتين ونصف من الزحام يوميًا تجنبًا لعتبهم',
          philosophy: 'التضحية بجودة الحياة اليومية لتفادي الحرج اللحظي',
          decisionQualityScore: 52,
          outcomeQualityScore: 46,
          skillImpacts: {
            logical_analysis: 45,
            critical_thinking: 50,
            alternative_generation: 48,
            consequence_foresight: 44,
            stakeholder_empathy: 62,
            cognitive_flexibility: 50,
          },
          strengthPoint: 'تجنبت نقاش الانتقال مع العائلة الممتدة.',
          improvementNote: 'إهدار 50 ساعة شهريًا في الزحام يستنزف صحتك ويجعلك تصل لبيتك ولوالديك مرهقًا وعصبيًا.',
          unexaminedAssumption: 'افترضت أن وجودك المرهق في نفس الحي أفضل من زيارتك النشيطة مرتين أسبوعيًا.',
          leadsToBranch: 'A',
        },
        {
          id: 'fam_05_o3',
          label: 'الانتقال لشمال المدينة بشكل مفاجئ دون تمهيد للوالدين لوضعهم أمام الأمر الواقع',
          philosophy: 'الحسم المادي مع إغفال التهيئة العاطفية',
          decisionQualityScore: 64,
          outcomeQualityScore: 62,
          skillImpacts: {
            logical_analysis: 75,
            critical_thinking: 65,
            alternative_generation: 60,
            consequence_foresight: 62,
            stakeholder_empathy: 42,
            cognitive_flexibility: 60,
          },
          strengthPoint: 'اتخذت القرار الصحيح لوجستيًا.',
          improvementNote: 'المفاجأة الجافة تثير مخاوف الهجر لدى الوالدين، بينما التمهيد الدافئ يزيل 80% من الاعتراض.',
          patternSignal: 'stakeholder_blindness',
          leadsToBranch: 'C',
        },
      ],
    },
    stage2Branches: [
      {
        branchKey: 'A',
        stageTitle: 'المرحلة الثانية: أثر الإرهاق المزمن بعد ثلاثة أشهر',
        narrative:
          'بعد ثلاثة أشهر من القيادة اليومية المرهقة، تراجع تركيزك في العمل، وتذمر شريك حياتك من غيابك الطويل، وحتى زياراتك لوالديك أصبحت قصيرة ومجهدة.',
        newInfoTitle: 'خيار العمل الهجين أو الانتقال',
        newInfoDetail:
          'تتيح شركتك يومي عمل عن بُعد أسبوعيًا، أو يمكنك الانتقال لسكن متوسط المسافة.',
        promptQuestion: 'كيف تعدل هذا الوضع المرهق؟',
        options: [
          {
            id: 'fam_05_a1',
            label: 'تفعيل يومي العمل عن بُعد مع الانتقال لحي أقرب للعمل والمدارس وتوضيح الأثر الصحي للوالدين بصراحة ومحبة',
            philosophy: 'تصحيح المسار بناءً على التجربة الواقعية',
            decisionQualityScore: 86,
            outcomeQualityScore: 82,
            skillImpacts: {
              logical_analysis: 86,
              critical_thinking: 84,
              alternative_generation: 88,
              consequence_foresight: 85,
              stakeholder_empathy: 86,
              cognitive_flexibility: 90,
            },
            strengthPoint: 'استخدمت الدليل العملي لإقناع الجميع وتصحيح القرار.',
            improvementNote: 'حساب تكلفة الوقت اليومية مسبقًا يوفر أشهرًا من الإجهاد.',
            endingKey: 'E1',
          },
          {
            id: 'fam_05_a2',
            label: 'الاستمرار في نفس الوضع وتحمل الصداع والتوتر اليومي',
            philosophy: 'الجمود على قرار مرهق',
            decisionQualityScore: 42,
            outcomeQualityScore: 38,
            skillImpacts: {
              logical_analysis: 42,
              critical_thinking: 40,
              alternative_generation: 38,
              consequence_foresight: 38,
              stakeholder_empathy: 45,
              cognitive_flexibility: 35,
            },
            strengthPoint: 'بقيت في الحي نفسه.',
            improvementNote: 'استنزاف الطاقة اليومية يضر بجميع الأطراف على المدى الطويل.',
            endingKey: 'E2',
          },
        ],
      },
      {
        branchKey: 'B',
        stageTitle: 'المرحلة الثانية: ترسيخ الطمأنينة بعد الانتقال',
        narrative:
          'انتقلت للسكن القريب من العمل فكسبت ساعتين يوميًا مع أطفالك، وفي أول أسبوعين التزمت بزيارة والديك في الموعد المحدد وأنت في كامل نشاطك.',
        newInfoTitle: 'تفاعل الوالدين',
        newInfoDetail:
          'لاحظ والداك أن جلستك معهما أصبحت أطول وأكثر بهجة من السابق لأنك لم تعد تأتيهما منهكًا من الزحام.',
        promptQuestion: 'كيف تعزز هذا النجاح؟',
        options: [
          {
            id: 'fam_05_b1',
            label: 'تخصيص غداء عائلي دوري في منزلك الجديد لاستضافة الوالدين وربط الأحفاد بهما بانتظام',
            philosophy: 'إثبات أن القرب شعور والتزام وليس مجرد مسافة',
            decisionQualityScore: 95,
            outcomeQualityScore: 95,
            skillImpacts: {
              logical_analysis: 94,
              critical_thinking: 92,
              alternative_generation: 94,
              consequence_foresight: 95,
              stakeholder_empathy: 96,
              cognitive_flexibility: 92,
            },
            strengthPoint: 'جمعت بين الكفاءة اللوجستية اليومية والدفء العائلي العميق.',
            improvementNote: 'حافظ على انتظام هذا الإيقاع.',
            endingKey: 'E1',
          },
          {
            id: 'fam_05_b2',
            label: 'تقليل الزيارات تدريجيًا بعد أن استقررت في الحي الجديد',
            philosophy: 'التراخي بعد تحقيق الهدف',
            decisionQualityScore: 58,
            outcomeQualityScore: 60,
            skillImpacts: {
              logical_analysis: 60,
              critical_thinking: 58,
              alternative_generation: 55,
              consequence_foresight: 55,
              stakeholder_empathy: 52,
              cognitive_flexibility: 60,
            },
            strengthPoint: 'ارتحت من عناء التنقل.',
            improvementNote: 'الإخلال بالوعد الذي طمأنت به والديك يثبت مخاوفهما الأولى.',
            endingKey: 'E3',
          },
        ],
      },
      {
        branchKey: 'C',
        stageTitle: 'المرحلة الثانية: معالجة العتب العائلي بعد المفاجأة',
        narrative:
          'عتب عليك والداك لأنك وقعت عقد السكن الجديد دون إشراكهما أو التمهيد لهما.',
        newInfoTitle: 'فرصة جبر الخاطر',
        newInfoDetail:
          'الوالدان لا يعترضان على راحتك، بل آلمهما أسلوب المفاجأة.',
        promptQuestion: 'كيف تعالج هذا العتب؟',
        options: [
          {
            id: 'fam_05_c1',
            label: 'الاعتذار عن عدم التمهيد المسبق، ودعوتهما كأول ضيوف في المنزل الجديد مع الالتزام بجدول زيارة أسبوعي ثابت',
            philosophy: 'ترميم الأثر العاطفي مع الحفاظ على القرار السليم',
            decisionQualityScore: 86,
            outcomeQualityScore: 84,
            skillImpacts: {
              logical_analysis: 85,
              critical_thinking: 84,
              alternative_generation: 85,
              consequence_foresight: 85,
              stakeholder_empathy: 90,
              cognitive_flexibility: 88,
            },
            strengthPoint: 'ميزت بين صحة القرار وخطأ طريقة إعلانه، فصححت الأسلوب.',
            improvementNote: 'في القرارات العائلية، طريقة إعلان القرار لا تقل أهمية عن القرار نفسه.',
            endingKey: 'E1',
          },
          {
            id: 'fam_05_c2',
            label: 'الرد بأن هذا شأن خاص بأسرتك الصغيرة ولا يحق لأحد العتب',
            philosophy: 'الحدة في رسم الحدود',
            decisionQualityScore: 48,
            outcomeQualityScore: 45,
            skillImpacts: {
              logical_analysis: 55,
              critical_thinking: 50,
              alternative_generation: 45,
              consequence_foresight: 45,
              stakeholder_empathy: 35,
              cognitive_flexibility: 45,
            },
            strengthPoint: 'أكدت استقلالية أسرتك.',
            improvementNote: 'يمكنك حماية استقلاليتك الكاملة بكلمات دافئة تحفظ المودة.',
            endingKey: 'E3',
          },
        ],
      },
    ],
    endings: {
      E1: {
        id: 'fam_05_e1',
        title: 'حياة يومية متزنة وصلة عائلية أكثر جودة وبهجة',
        summary:
          'وفرت 10 ساعات أسبوعيًا لأسرتك وصحتك، وأصبحت زياراتك لوالديك أكثر حيوية وحضورًا ذهنيًا، فاطمأن الجميع لقرارك.',
        outcomeType: 'good_decision_good_outcome',
        decisionQuality: 94,
        outcomeQuality: 93,
        decisionVsOutcomeExplanation:
          'تقديم المصلحة اليومية المتكررة (5 أيام أسبوعيًا) مع طمأنة العائلة بالتزام أسبوعي ثابت حقق المعادلة المثلى.',
        longTermImpact: 'استقرار أسري وصحي ورضى الوالدين.',
        stakeholderReactions: [
          { stakeholder: 'الأسرة الصغيرة', reaction: 'سعادة كبيرة بوجودك اليومي المبكر والهادئ.' },
          { stakeholder: 'الوالدان', reaction: 'اطمئنان تام بعد رؤية التزامك المنتظم بالزيارة.' },
        ],
      },
      E2: {
        id: 'fam_05_e2',
        title: 'استنزاف يومي في الطرقات وتراجع جودة الحضور الأسري',
        summary:
          'أدى قضاء ساعتين ونصف يوميًا في الزحام إلى إرهاق مزمن حرم أسرتك الصغيرة ووالديك من حضورك النشيط.',
        outcomeType: 'weak_decision_bad_outcome',
        decisionQuality: 45,
        outcomeQuality: 40,
        decisionVsOutcomeExplanation:
          'إغفال التكلفة التراكمية للقرارات اليومية الصغيرة (ساعات القيادة) يستهلك جودة الحياة.',
        longTermImpact: 'إجهاد بدني وتوتر أسري.',
        stakeholderReactions: [
          { stakeholder: 'الأسرة الصغيرة', reaction: 'شعور بغيابك الفعلي طوال أيام الأسبوع.' },
        ],
      },
      E3: {
        id: 'fam_05_e3',
        title: 'راحة لوجستية مع فتور عاطفي قابل للترميم',
        summary:
          'كسبت قرب العمل والمدارس، لكن غياب التمهيد العاطفي أو التراخي في الزيارات ترك بعض العتب.',
        outcomeType: 'balanced_tradeoff',
        decisionQuality: 68,
        outcomeQuality: 68,
        decisionVsOutcomeExplanation:
          'القرار المادي كان صحيحًا لكن الجانب التواصلي كان يحتاج عناية أكبر.',
        longTermImpact: 'حاجة لمزيد من المبادرات الودية لطمأنة الوالدين.',
        stakeholderReactions: [
          { stakeholder: 'الوالدان', reaction: 'تقبل للواقع مع رغبة في تواصل أدفأ.' },
        ],
      },
    },
    alternativePathSuggestion: {
      title: 'حساب التردد الزمني (Frequency Analysis) + التمهيد العاطفي',
      explanation:
        'رتب سكنك وفق الرحلة التي تتكرر 10 مرات أسبوعيًا (العمل والمدارس)، وعوض المسافة عن العائلة الممتدة بالتزام أسبوعي ثابت ومعلن بمحبة.',
    },
    coreLesson:
      'القرارات المتكررة يوميًا (كالزحام المروري) لها أثر تراكمي ضخم على الصحة والعلاقات يفوق ما نظنه في اللحظة الأولى.',
    practicalExercise: {
      question: 'انظر في جدولك الأسبوعي المعتاد:',
      reflectionPrompts: [
        'ما العادة أو المسار اليومي الذي يستنزف طاقتك بصمت كل يوم؟',
        'كيف تميز بين القرب الشكلي والحضور الحقيقي الفعال في علاقاتك؟',
      ],
    },
    relatedAcademyLessonIds: ['acad_cost_benefit', 'acad_second_order'],
  },
];

export const FAMILY_SCENARIOS: Scenario[] = familyBlueprints.map(
  buildScenarioFromBlueprint
);
