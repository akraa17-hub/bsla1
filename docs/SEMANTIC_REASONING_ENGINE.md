# محرك التحليل الدلالي للتبرير والتفكير — BOUSALAH 2.0 (الأمر 08)

## الهدف والنطاق
تأسيس طبقة متخصصة ونقية لتحليل الاستجابات الكتابية والتبريرات والاستدلالات (في التقييم الأولي المفتوح `bl_ag_01` ومواضع التبرير داخل السيناريوهات مثل `prof_01`)، وتحويل السلوك المعرفي القابل للملاحظة إلى أدلة مرتبطة بالإطار المعرفي المركزي ومعايير `Rubrics` (`LEVEL_0..LEVEL_4`) عبر محرك الأمر 07 (`evidenceScoringEngine.ts`).

## الفصل المعماري (8 طبقات مستقلة)
1. **استقبال الاستجابة**: `GameplayView.tsx` و`BaselineAssessmentModal.tsx` و`ReasoningFeedbackPanel.tsx` مع موافقة صريحة وإمكانية الحفظ المحلي فقط.
2. **تجهيز سياق المهمة**: `buildBaselineOpenTaskReasoningInput` و`buildScenarioDecisionReasoningInput` و`buildScenarioReasoningContext`.
3. **التحليل الدلالي (مزود مستقل)**: `SemanticAnalysisProvider` و`GeminiSemanticAnalysisProvider` (`server/reasoningProvider.ts`) عبر `ai.interactions.create()` (`model: 'gemini-helium'`, `store: false`).
4. **التحقق من مخرجات المحلل**: `validateReasoningProviderOutput` في المحرك النقي `src/engines/semanticReasoningEngine.ts` (مستقل تمامًا عن المزود).
5. **تحديد المؤشرات المؤهلة**: `resolveReasoningObservationOpportunities` قبل استدعاء المحلل (يمنع تقييم المؤشرات الثلاثين جميعها).
6. **إنشاء الأدلة**: `convertValidatedAnalysisToCognitiveEvidence` (مجموعة مصدر واحدة لكل استجابة).
7. **التخزين المحمي**: `profile.reasoningAnalyses` (خارج حدود الحذف FIFO الخاصة بـ `appendWithCap` لمعالجة `BOU-023`).
8. **عرض التغذية الراجعة**: `ReasoningFeedbackPanel.tsx` دون تعطيل متابعة السيناريو عند الانتظار أو الفشل.

## تدقيق محلل التبرير القديم (`evaluateWrittenJustification`)
- **الملف**: `src/engines/scoringEngine.ts` (الأسطر 31–105).
- **الأنماط المفتاحية القديمة (Regex)**:
  1. روابط سببية (`لأن|بسبب|نتيجة|بالتالي|يؤدي إلى|بما أن|لكي|حتى لا`) ← `+5 logical_analysis`, `+3 bonusPoints`.
  2. وعي بالنقص والافتراضات (`افتراض|معلومات|نتأكد|تحقق|قد يكون|احتمال|غير واضح|نقص|دليل`) ← `+6 critical_thinking`, `+4 cognitive_flexibility`, `+4 bonusPoints`.
  3. تعاطف مع الأطراف (`الفريق|الطرف|الآخر|العميل|الأسرة|شعور|ثقة|مصلحة|علاقة|ردة فعل|الجميع`) ← `+6 stakeholder_empathy`, `+3 bonusPoints`.
  4. استشراف (`المستقبل|طويل الأمد|لاحقًا|مخاطر|عواقب|المدى البعيد|تأثير|استدامة`) ← `+6 consequence_foresight`, `+4 bonusPoints`.
  5. بدائل ومقايضات (`بديل|توازن|حل وسط|مرحلي|خيار|مقايضة|بينما|عوضًا عن`) ← `+5 alternative_generation`, `+3 bonusPoints`.
  6. مكافأة طول احتياطية (`text.length >= 20`) ← `+3 logical_analysis`, `+2 bonusPoints`.
- **السقف**: `Math.min(10, bonusPoints)`.
- **الأثر الحالي**: مستبعد تمامًا من `evidenceScoringEngine.ts` ومن جميع أدلة الأمر 08؛ معروض في `GameplayView.tsx` كملاحظة تاريخية غير معرفية فقط عند وجوده.

## تفسير تدقيق تناقض نتائج الأمر 07 (القسم 42)
- **`outcome = 30` مقابل `outcome = 90` في `prof_01_e1`**: في ملف السيناريو الحقيقي `professionalScenarios.ts`، تحمل النهاية `prof_01_e1` قيمة `outcomeQuality = 90` ونوع `good_decision_good_outcome`. القيمة `outcome = 30` في مثال التقرير السابق كانت من نسخة اختبار مصطنعة لمحاكاة حالة «عملية جيدة ونتيجة سلبية».
- **`weak_process_good_outcome` مع `process = 77` في `prof_01_e3`**:
  - درجات الخطوات الفعلية: `prof_01_o2` (`88`) + `prof_01_b2` (`62`) = متوسط `75` (أو `77` مع مكافأة طلب المعلومات `+4` على إحدى الخطوات).
  - درجة القرار المعلنة في النهاية `prof_01_e3`: `decisionQuality = 62` و`outcomeQuality = 65` و`outcomeType = 'weak_decision_good_outcome'`.
  - السبب الجذري: دالة `classifyQuadrant` كانت تمنح الأولوية المطلقة لـ `ending.outcomeType` المعلن متجاوزةً عتبة `>= 70` دون الإفصاح عن التعارض.
  - المعالجة المحدودة المنفذة في الأمر 08: إضافة `endingDecisionQualityLegacy0to100` و`quadrantSource` و`hasQuadrantScoreMismatch` و`quadrantMismatchNote` في `evaluateDecisionProcessVsOutcome` مع اختبار انحدار يمنع إخفاء هذا التباين مستقبلاً.

## الإصدارات المعتمدة
- `SEMANTIC_ANALYSIS_POLICY_VERSION = '1.0.0'`
- `REASONING_PROMPT_VERSION = '1.0.0'`
- `REASONING_OUTPUT_SCHEMA_VERSION = '1.0.0'`
- `CURRENT_DATA_SCHEMA_VERSION = 2` (لم يُرفع المخطط — التعديلات إضافية واختيارية بالكامل).
