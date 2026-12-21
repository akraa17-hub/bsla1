# الإطار المعرفي المركزي — بوصلة (BOUSALAH 2.0)

> **الإصدار المعرفي (`COGNITIVE_FRAMEWORK_VERSION`):** `1.0.0`  
> **الأمر المرتبط:** Development Order 05  
> **الملف المصدري الوحيد للحقيقة:** `src/core/cognitiveFramework.ts`  
> **ملاحظة فصل الإصدارات:** إصدار الإطار المعرفي (`1.0.0`) مستقل عن `CURRENT_DATA_SCHEMA_VERSION` (`2`)، و`CONTENT_BASELINE_VERSION` (`2026.12.1`)، و`ENGINE_VERSION` (`0.4.0`)، و`ASSESSMENT_RULES_VERSION` (`0.3.1`)، و`APPLICATION_VERSION` (`2.0.0-alpha`).

---

## 1. الغرض والنطاق

يوحّد هذا الإطار التعريفات المعرفية المستخدمة عبر المحركات والخدمات والواجهات داخل سجل مركزي واحد (`src/core/cognitiveFramework.ts`) لضمان:
- عدم تكرار تعريفات المهارات الست أو الأنماط الستة في ملفات متفرقة.
- اتساق لغة العرض التربوية غير السريرية ومنع المصطلحات العصبية أو التشخيصية المبالغ فيها.
- توحيد قواعد حالات القياس (`UNMEASURED`, `PRELIMINARY`, `MEASURED`) وعتبات الثقة التشغيلية المؤقتة.
- التحقق الآلي من سلامة مجموع الأوزان (`1.00`) وصحة الروابط المرجعية مع دروس الأكاديمية والسيناريوهات.

> **تنويه مهم:** تعكس مؤشرات بوصلة الأداء التدريبي داخل السيناريوهات والتمارين فقط، ولا تمثل تشخيصًا نفسيًا أو طبيًا أو اختبار ذكاء معتمدًا.

---

## 2. المهارات المعرفية الست (`COGNITIVE_SKILL_REGISTRY`)

| المعرف (`id`) | الاسم العربي | الوزن المؤقت | التعريف التشغيلي | ما لا تقيسه المهارة | الأنماط المرتبطة | دروس الأكاديمية المرتبطة |
|---|---|---:|---|---|---|---|
| `logical_analysis` | التحليل المنطقي | `0.20` | اتساق الخيار والتبرير مع العلاقات السببية والوقائع المتاحة داخل عقدة القرار. | لا يقيس معدل الذكاء العام (IQ) ولا القدرة الرياضية المجردة خارج سياق القرارات. | `analysis_paralysis`, `sunk_cost_rigidity` | `acad_first_principles`, `acad_root_cause`, `acad_logical_fallacies` |
| `critical_thinking` | التفكير النقدي | `0.20` | طلب معلومات إضافية عند نقص الأدلة، وفحص الافتراضات غير المعلنة، وتجنب المغالطات. | لا يمثّل سمة شخصية ثابتة ولا يقيس الأداء الأكاديمي أو الكفاءة المهنية الكاملة. | `rushed_closure`, `sunk_cost_rigidity` | `acad_critical_thinking`, `acad_cognitive_biases`, `acad_logical_fallacies` |
| `alternative_generation` | توليد البدائل | `0.15` | اختيار مسارات مرحلية أو متوازنة تتجاوز ثنائية القبول المطلق أو الرفض المطلق. | لا يقيس الإبداع الفني أو القدرة على ابتكار أفكار غير مرتبطة بسياق القرار. | `rushed_closure`, `risk_aversion` | `acad_opportunity_cost`, `acad_inversion` |
| `consequence_foresight` | استشراف النتائج | `0.20` | مراعاة الأثر طويل الأمد والمخاطر غير المتماثلة وتداعيات القرار على النظام المحيط. | لا يقيس القدرة على التنبؤ بالغيب أو ضمان النتائج الخارجية للقرارات. | `short_termism`, `risk_aversion` | `acad_second_order`, `acad_probabilistic`, `acad_expected_value`, `acad_uncertainty` |
| `stakeholder_empathy` | فهم الأطراف الأخرى | `0.15` | التمييز بين المواقف المعلنة والمصالح الفعلية وتوقع التفاعلات الدفاعية أو التعاونية. | لا يقيس الذكاء العاطفي السريري أو جودة العلاقات الشخصية في الواقع. | `stakeholder_blindness` | `acad_game_theory`, `acad_systems_thinking` |
| `cognitive_flexibility` | المرونة الذهنية | `0.10` | مراجعة الموقف الأولي عند ظهور معطى متناقض وتقبّل حدود المعرفة وعدم اليقين. | لا يقيس المرونة النفسية السريرية أو القدرة العامة على التكيف العاطفي. | `sunk_cost_rigidity`, `analysis_paralysis` | `acad_uncertainty`, `acad_inversion`, `acad_cost_benefit` |

- **مجموع الأوزان المؤقتة:** `1.00` (تبقى إعادة معايرة الأوزان مؤجلة للأمر `07`).

---

## 3. أنماط التفكير الستة (`THINKING_PATTERN_REGISTRY`)

جميع الأنماط موسومة صراحة بـ `isClinicalDiagnosis: false` وتصف عادات اختيار تدريبية داخل المحاكاة فقط.

| المعرف (`id`) | العنوان العربي | السيناريو الافتراضي | المهارات المرتبطة | دروس الأكاديمية المرتبطة | ما لا يعنيه النمط |
|---|---|---|---|---|---|
| `rushed_closure` | تفضيل الحسم السريع وإغلاق الملفات مبكرًا | `prof_01` | `critical_thinking`, `alternative_generation` | `acad_critical_thinking`, `acad_root_cause` | لا يعني أن المستخدم شخص متهور عمومًا؛ بل يصف اختيارات محددة داخل المحاكاة. |
| `risk_aversion` | التحوط المفرط وتجنب المواجهة أو المخاطرة | `strat_01` | `consequence_foresight`, `alternative_generation` | `acad_expected_value`, `acad_opportunity_cost` | لا يصف اضطراب قلق أو خوفًا مرضيًا، بل ميلًا متكررًا للخيار الأقل تعرضًا للمخاطرة. |
| `stakeholder_blindness` | التركيز على الكفاءة التقنية وإغفال دوافع الأطراف | `fam_01` | `stakeholder_empathy` | `acad_game_theory`, `acad_systems_thinking` | لا يعني نقص التعاطف الإنساني، بل إغفال منظور طرف معيّن في سياق موقف محاكى. |
| `sunk_cost_rigidity` | التمسك بالمسار السابق (فخ التكلفة الغارقة) | `daily_02` | `cognitive_flexibility`, `critical_thinking` | `acad_cognitive_biases`, `acad_cost_benefit` | لا يصف عنادًا شخصيًا ثابتًا؛ بل يشير إلى تمسك بخيار سابق في ضوء معلومات جديدة. |
| `analysis_paralysis` | الإفراط في طلب المعلومات وتأجيل الحسم | `strat_03` | `logical_analysis`, `cognitive_flexibility` | `acad_uncertainty`, `acad_probabilistic` | لا يصف ضعف الحسم في الحياة العامة، بل ميلًا لتأجيل الاختيار عند غموض المعطيات. |
| `short_termism` | تغليب المكسب القريب على الاستدامة البعيدة | `phil_01` | `consequence_foresight` | `acad_second_order`, `acad_systems_thinking` | لا يُعد حكمًا أخلاقيًا على أولويات المستخدم؛ بل رصد لوزن الأفق الزمني في المحاكاة. |

---

## 4. حالات القياس والعتبات التشغيلية المؤقتة

| الحالة | التسمية المعتمدة | الوصف المختصر | القاعدة المؤقتة |
|---|---|---|---|
| `UNMEASURED` | غير مقاس بعد | لا تتوفر أدلة فعلية مسجلة لهذه المهارة حتى الآن. | `0` دليل فعلي مسجل |
| `PRELIMINARY` | قياس أولي | قراءة مبدئية مبنية على أدلة محدودة وقابلة للتغير مع الممارسة. | `1–2` دليل فعلي (قاعدة تشغيلية مؤقتة) |
| `MEASURED` | مقاس بأدلة متكررة | توفرت عدة أدلة تدريبية؛ لا يعني ذلك إتقانًا نهائيًا أو اعتمادًا نفسيًا. | `3` أدلة فعلية أو أكثر (قاعدة تشغيلية مؤقتة) |

### العتبات المؤقتة (`INTERIM_FRAMEWORK_THRESHOLDS`)
- `measuredSkillMinEvidence`: `3`
- `recurringPatternMinOccurrences`: `3` (`نمط متكرر`)
- `stablePatternMinOccurrences`: `5` (`نمط مستقر نسبيًا`)
- `isClinicallyCalibrated`: `false` — بانتظار المعايرة الإحصائية في الأمرين `07` و`09`.

---

## 5. سياسة المصطلحات غير السريرية (`COGNITIVE_TERMINOLOGY`)

- **المصطلحات المعتمدة:**
  - `مؤشر تدريبي مبني على الأدلة`
  - `مستوى الرحلة (تحفيزي)`
  - `ملخص أداء التمارين السريعة`
  - `تحدٍ استكشافي اختياري`
- **العبارات المحظورة (مفحوصة آليًا):**
  - `القشرة الجبهية` (أُزيلت آخر عبارة متبقية في `src/engines/microGameEngine.ts:34`)
  - `التشخيص السلوكي`
  - `القراءة العصبية`
  - `تشخيص نفسي معتمد`
  - `اختبار ذكاء معتمد`

---

## 6. التحقق الآلي والتوافق العكسي

- **التوافق العكسي:** يعيد `src/engines/scoringEngine.ts` تصدير `COGNITIVE_SKILLS`, `SKILL_ORDER`, `getSkillMeasurementStatus`, `getMeasurementStatusLabel` من `src/core/cognitiveFramework.ts`. ويعيد `src/engines/patternEngine.ts` تصدير `PATTERN_METADATA` و`getPatternConfidence` مباشرة من السجل المركزي.
- **تحديث الاستيراد المباشر:** تعتمد `storageService.ts` و`legacyMigrationService.ts` و`evidenceTrackingService.ts` على `src/core/cognitiveFramework.ts` مباشرة.
- **دالة الفحص الذاتي:** `validateCognitiveFrameworkIntegrity(validLessonIds?, validScenarioIds?)` تتحقق من مجموع الأوزان وصحة المراجع وخلو النصوص من العبارات المحظورة و`isClinicalDiagnosis === false`.

---

## 7. ملاحق ووثائق الأمر الاستكمالي 05-A
- `docs/COGNITIVE_INDICATORS.md` — المؤشرات المعرفية الثلاثون (`src/core/cognitiveIndicators.ts`).
- `docs/COGNITIVE_RUBRICS.md` — معايير الأداء الوصفية الثلاثون (`src/core/cognitiveRubrics.ts`).
- `docs/COGNITIVE_EVIDENCE_MAPPING.md` — مصفوفة ربط الأدلة وتصحيح `requestedAssistance` (`src/core/cognitiveEvidenceMatrix.ts`).
- `docs/COGNITIVE_CONTENT_COVERAGE.md` — تدقيق السيناريوهات الـ25، `prof_01`، الدروس الـ14، التدريبات الـ10، الألعاب الثلاث، ومصفوفة التغطية.
- `docs/COGNITIVE_VALIDITY_LIMITATIONS.md` — أنواع الأداء الستة، عوامل الجودة التسعة، التداخلات، الأوزان المؤقتة، الأسس المفاهيمية، وحدود الاحتفاظ.
- `docs/ORDER_05_REQUIREMENTS_TRACEABILITY.md` — تتبع البنود الـ41 الأصلية للأمر `05`.

---

## 8. العناصر المؤجلة خارج نطاق الأمر 05 و05-A

- التقييم الأولي وبناء خط الأساس الفعلي: **الأمر 06**.
- إعادة هندسة معادلات التقييم ومعايرة الأوزان وفصل أثر `impulse_radar` (`BOU-024`): **الأمر 07**.
- تطوير تحليل التبرير الكتابي: **الأمر 08**.
- إعادة هندسة محرك كشف الأنماط ومعايرة الثقة: **الأمر 09**.
- التوأم المعرفي الديناميكي: **الأمر 10**.
- استكمال درسي الأكاديمية الناقصين (`fam_04`, `phil_03` ضمن `BOU-007`): **الأوامر 25–29 (الأكاديمية)**.
- توسيع بنك تحديات الألعاب والمختبر (`BOU-015`) وفصل قياس الألعاب: **الأوامر 30–36**.
- الأرشفة والترحيل لتجاوز حدود الاحتفاظ (`BOU-023`): **الأوامر 54–56**.


## تحديث الأمر 07 — تفعيل Rubrics الثلاثين في المحرك المركزي
- اعتمد `src/engines/evidenceScoringEngine.ts` معايير `LEVEL_0..LEVEL_4` الوصفية المرتبة دون تحويلها إلى نسب مئوية أو متوسطات عشرية.
- بقيت المهارات الست والمؤشرات الثلاثون دون تغيير، مع منع استنتاج `AG-01` أو `AG-05` من أسئلة الاختيار المتعدد (`MISSING_GENERATION_OPPORTUNITY_IN_MCQ`).
