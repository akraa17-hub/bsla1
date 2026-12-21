# تدقيق المحتوى الحالي ومصفوفة التغطية المعرفية — بوصلة (BOUSALAH 2.0)

> **الأمر المرتبط:** Development Order 05-A  
> **المحتوى المدقق فعليًا:** **25 سيناريو** · **14 درسًا أكاديميًا** · **10 تدريبات بمختبر التفكير** · **3 ألعاب مصغرة** (`impulse_radar`, `stakeholder_matrix`, `fact_filter`).  
> **ملاحظة اسمية:** ورد اسم `fact_assumption` في نص الأمر، بينما المعرف الفعلي في الشفرة (`src/engines/microGameEngine.ts:50`) هو `fact_filter`.

---

## 1. تدقيق السيناريوهات الـ25 الحالية

### ملاحظة بنيوية عامة تنطبق على جميع السيناريوهات الـ25
- كل سيناريو يتكون من `4` عقد قرار (`node_stage1` + الفروع `A/B/C`)، و`9` خيارات (`prof_01` يحتوي `10` خيارات).
- توجد **عقدة معلومات إضافية واحدة فقط** (`additionalInfoAvailable`) في `node_stage1` لكل سيناريو.
- **جميع الخيارات في جميع السيناريوهات الـ25 تسند درجات `skillImpacts` للمهارات الست كاملة (`imp=6`)**، رغم أن `targetSkills` تعلن 3 مهارات فقط لكل سيناريو. لذا ينتج كل سيناريو مكتمل 6 سجلات `CognitiveEvidence` (`3` موسومة `direct_rubric` و`3` موسومة `broad_rubric_estimate`).
- جميع الاستجابات قائمة على **الاختيار من متعدد** (Recognition / Choice)، وليست توليدًا حرًا للبدائل.

| المعرف | العالم | الصعوبة | الخيارات | `targetSkills` (3) | `patternBreakerFor` | `patternSignals` الفعلية | المؤشرات الأنسب محتوىً | القصور الرئيس / توصية الأمر `07` |
|---|---|---:|---:|---|---|---|---|---|
| `prof_01` | مهني | 2 | 10 | `SE, CT, AG` | `rushed_closure` | `rushed_closure, risk_aversion, sunk_cost_rigidity` | `CT-01, SE-02, SE-04, SE-05, FL-01, FL-04` | يقيّم 6 مهارات رغم استهداف 3؛ `AG` تعرف لا توليد |
| `prof_02` | مهني | 3 | 9 | `CF, LA, AG` | `short_termism` | `short_termism, risk_aversion` | `CF-01, CF-02, CF-03, LA-04, AG-03` | `AG` من خيار جاهز؛ عزل `CF` عن `LA` مؤجل |
| `prof_03` | مهني | 3 | 9 | `LA, AG, SE` | `stakeholder_blindness` | `risk_aversion, sunk_cost_rigidity` | `LA-01, AG-02, SE-03, SE-05` | غياب قياس توليد حر للمقايضات |
| `prof_04` | مهني | 3 | 9 | `CT, CF, SE` | — | — | `CT-01, CF-03, SE-04` | يخلو من `patternSignals` رغم ملاءمته |
| `prof_05` | مهني | 4 | 9 | `CF, CT, AG` | — | `short_termism, rushed_closure, sunk_cost_rigidity` | `LA-01, CF-05, AG-03` | يحتاج تبريرًا نصيًا لتفكيك طلب العميل |
| `prof_06` | مهني | 2 | 9 | `CT, CF, FL` | — | `short_termism` | `CT-01, CF-01, FL-04` | `FL-04` يعتمد على مسار الخطأ فقط |
| `fam_01` | أسري | 2 | 9 | `SE, AG, CF` | `stakeholder_blindness` | `risk_aversion, stakeholder_blindness, sunk_cost_rigidity` | `SE-02, SE-03, CF-02, AG-03` | خيارات متعددة لا تقيس صياغة البديل العائلي |
| `fam_02` | أسري | 2 | 9 | `SE, CT, AG` | — | `sunk_cost_rigidity` | `SE-02, SE-05, CT-03` | يتداخل `SE` مع `AG` في التقييم العريض |
| `fam_03` | أسري | 1 | 9 | `CT, SE, FL` | — | `stakeholder_blindness, risk_aversion` | `CT-03, SE-02, FL-01` | صعوبة منخفضة (1) لاختبار تحديث المعتقد |
| `fam_04` | أسري | 3 | 9 | `AG, SE, LA` | — | `rushed_closure, risk_aversion` | `SE-01, SE-05, AG-03, LA-01` | مرجع مفقود: `acad_alternative_generation` (`BOU-007` ← **`25–29`**) |
| `fam_05` | أسري | 2 | 9 | `CF, LA, SE` | — | `stakeholder_blindness` | `CF-05, LA-05, SE-04` | حساب التكلفة التراكمية غير معزول عن `SE` |
| `daily_01` | يومي | 2 | 9 | `CT, CF, LA` | — | `rushed_closure, risk_aversion, sunk_cost_rigidity` | `CF-03, CF-05, LA-04` | لا يوجد تحليل مقارن نصي للمفاضلة |
| `daily_02` | يومي | 2 | 9 | `CT, LA, FL` | `sunk_cost_rigidity` | `sunk_cost_rigidity` | `CT-04, FL-02, LA-04` | جيد لـ`FL-02` لكن `skillImpacts` عريضة |
| `daily_03` | يومي | 1 | 9 | `AG, LA, SE` | — | — | `LA-05, AG-03, SE-04` | يخلو من `patternSignals`؛ صعوبة 1 |
| `daily_04` | يومي | 1 | 9 | `SE, AG, CT` | — | `risk_aversion` | `LA-02, SE-03, SE-05` | جذور التوقيت غير معزولة كمؤشر `LA-02` |
| `daily_05` | يومي | 3 | 9 | `CT, LA, CF` | — | `rushed_closure` | `CT-02, CT-04, CF-03` | تم تصحيح `acad_logical_fallacies` في الأمر `04` |
| `strat_01` | استراتيجي | 4 | 9 | `CF, LA, AG` | `risk_aversion` | `rushed_closure, risk_aversion, sunk_cost_rigidity` | `CF-02, CF-05, AG-03` | مناسب جدًا لـ`CF-05` لكنه يطلق 6 أدلة |
| `strat_02` | استراتيجي | 3 | 9 | `CF, CT, LA` | — | — | `CF-02, LA-02, LA-03` | يخلو من `patternSignals` |
| `strat_03` | استراتيجي | 4 | 9 | `FL, AG, CF` | `analysis_paralysis` | `analysis_paralysis, rushed_closure` | `FL-03, CF-04, AG-03` | أبرز سيناريو لقياس `FL-03` و`CF-04` |
| `strat_04` | استراتيجي | 4 | 9 | `CF, LA, CT` | — | `short_termism` | `CF-03, CF-04, LA-04` | لا يتطلب حساب القيمة المتوقعة ذاتيًا |
| `strat_05` | استراتيجي | 3 | 9 | `CT, CF, FL` | — | `rushed_closure` | `CT-05, CF-03, FL-05` | ممتاز كمفهوم pre-mortem لكن MCQ يضعفه |
| `phil_01` | فلسفي | 5 | 9 | `CT, LA, SE` | `short_termism` | — | `LA-03, CT-01, SE-04` | معضلة قيمية بلا `patternSignals`؛ ليست اختبار صواب وحيد |
| `phil_02` | فلسفي | 4 | 9 | `CT, CF, AG` | — | `short_termism` | `CF-05, SE-04, AG-03` | توثيق المبرر الأخلاقي غير مقيس معمقًا |
| `phil_03` | فلسفي | 3 | 9 | `SE, CT, AG` | — | `short_termism, stakeholder_blindness` | `SE-02, SE-04, CT-01` | مرجع مفقود: `acad_stakeholder_empathy` (`BOU-007` ← **`25–29`**) |
| `phil_04` | فلسفي | 3 | 9 | `SE, CT, LA` | — | — | `SE-04, SE-05, LA-03` | يخلو من `patternSignals` |

---

## 2. التدقيق التفصيلي للسيناريو `prof_01` (الموظف المتألق المتأخر دائمًا)

- `worldId`: `professional` · `difficulty`: `2` · `targetSkills`: `stakeholder_empathy`, `critical_thinking`, `alternative_generation` · `patternBreakerFor`: `rushed_closure`.
- العقد: `node_stage1` (4 خيارات + `additionalInfoAvailable`: مراجعة سجل الخوادم بمكافأة `CT: +8`, `LA: +5`) + 3 فروع (`node_branch_A`, `node_branch_B`, `node_branch_C` — خياران لكل فرع).

| المهارة | مصدر الدرجة الحالية | القرار المرتبط | السلوك القابل للملاحظة | المؤشر الأنسب | مدى مباشرة الارتباط | حدود الاستنتاج |
|---|---|---|---|---|---|---|
| `logical_analysis` | `skillImpacts` على كل خيار (`52–92`) + `+5` من سجل الخوادم + مكافأة regex | `node_stage1` + الفرع | ربط سبب التأخر بسجل النشاط الليلي | `LA-02` | `broad_rubric_estimate` (ليست ضمن `targetSkills`) | لا يُقاس كدليل معزول؛ لا يُنسب لمؤشر تاريخيًا |
| `critical_thinking` | `skillImpacts` (`40–90`) + `+8` من سجل الخوادم + regex | `node_stage1` (`o2` مقابل `o1`) | فحص سجل الخوادم قبل توجيه إنذار | `CT-01` | `direct_rubric` (لكن الخيار MCQ) | طلب المعلومة مؤشر استقصائي، لا يساوي تقييم أدلة متعارضة |
| `alternative_generation` | `skillImpacts` (`38–95`) + regex | `prof_01_b1` / `prof_01_a1` / `prof_01_c1` | اختيار «نظام الساعات المحورية» الجاهز | `AG-02` / `AG-03` (وليس `AG-01`) | **غير مباشر** رغم وسم `targetSkills` | **اختيار بديل جاهز لا يُعد دليلًا مباشرًا على القدرة على توليد البدائل** |
| `consequence_foresight` | `skillImpacts` (`42–92`) + regex | جميع العقد | مراعاة أثر الاستثناء السري أو الإنذار على الفريق | `CF-02` | `broad_rubric_estimate` | متداخل مع عدالة الأطراف (`SE-04`) |
| `stakeholder_empathy` | `skillImpacts` (`35–94`) + regex | `node_stage1` (`o2`) + الفروع | الاستماع لطارق ومراعاة عدالة الفريق | `SE-02`, `SE-04`, `SE-05` | `direct_rubric` (ضمن `targetSkills`) | يعكس قراءة نصية داخل محاكاة لا تواصلًا واقعيًا |
| `cognitive_flexibility` | `skillImpacts` (`42–95`) + regex | `prof_01_a1` (الفرع `A` فقط) | الاعتراف بالتسرع وتصحيح الإنذار | `FL-01`, `FL-04` | `broad_rubric_estimate` | **غير قابل للملاحظة** لـ`FL-04` لمن اختار `o2` مباشرة |

---

## 3. تدقيق دروس الأكاديمية الـ14 (`src/data/academyData.ts`)

جميع الدروس الـ14 تملك سؤال تحقق مفاهيمي (`checkQuestion` بـ2–3 خيارات) وبطاقة تمرين تأملي (`miniExercise` غير محفوظ حاليًا — `BOU-018`) وربطًا بسيناريو تطبيقي. إكمال الدرس يثبت **المعرفة/التعرف المفاهيمي** فقط ولا يثبت التطبيق أو الإتقان.

| المعرف | المفهوم | المهارات المرتبطة | المؤشرات المرتبطة | التطبيق المطلوب | الفجوة الحالية |
|---|---|---|---|---|---|
| `acad_first_principles` | المبادئ الأولى | `LA` | `LA-01, AG-02` | تفكيك موقف جديد حرًا | سؤال MCQ فقط + تأمل غير محفوظ |
| `acad_critical_thinking` | التفكير النقدي | `CT` | `CT-01, CT-03` | فحص ادعاء وتفسير بديل | لا يحفظ التأمل |
| `acad_systems_thinking` | التفكير المنظومي | `SE, CF` | `CF-02, LA-02` | رسم حلقة تغذية راجعة | سؤال مفاهيمي فقط |
| `acad_second_order` | الدرجة الثانية | `CF` | `CF-02, CF-05` | تتبع أثرين متتابعين | لا يقيس التحليل الحر |
| `acad_opportunity_cost` | الفرصة البديلة | `AG, LA` | `AG-04, CF-05` | مقارنة بدائل رقمية/زمنية | خياران فقط في التحقق |
| `acad_probabilistic` | التفكير الاحتمالي | `CF` | `CF-04` | تقدير احتمال وتحديثه | خياران فقط |
| `acad_game_theory` | نظرية الألعاب | `SE` | `SE-03, SE-05` | صياغة شرط حافز متوازن | خياران فقط |
| `acad_inversion` | التفكير العكسي | `AG, FL` | `CT-05, AG-02` | كتابة تشريح فشل مسبق | لا يحفظ النص |
| `acad_cognitive_biases` | الانحيازات المعرفية | `CT, FL` | `CT-04, FL-02` | كشف انحياز في موقف | خياران فقط |
| `acad_logical_fallacies` | المغالطات المنطقية | `CT, LA` | `CT-04, LA-03` | تفنيد حجة جديدة | خياران فقط |
| `acad_uncertainty` | القرار تحت عدم اليقين | `FL, CF` | `FL-03, CF-04` | تصميم خطوة قابلة للانعكاس | خياران فقط |
| `acad_cost_benefit` | التكلفة والعائد | `FL, LA` | `AG-04, LA-05` | حصر تكاليف غير مرئية | خياران فقط |
| `acad_expected_value` | القيمة المتوقعة | `CF` | `CF-03, CF-04` | حساب قيمة متوقعة فعلية | خياران فقط |
| `acad_root_cause` | السبب الجذري | `LA, CT` | `LA-02` | تطبيق 5 Whys نصيًا | لا يحفظ النص |

### تصحيح تأجيل المرجعين المفقودين (`BOU-007`)
- `fam_04` ← `acad_alternative_generation` (**مفقود حاليًا**).
- `phil_03` ← `acad_stakeholder_empathy` (**مفقود حاليًا**).
- **التأجيل الصحيح في خارطة التطوير:** **الأوامر `25–29` (الأكاديمية)** وليس الأوامر `30–36` (مختبر التفكير والألعاب). لم يُنشأ درسان جديدان في الأمر `05-A`.

---

## 4. تدقيق تدريبات مختبر التفكير الـ10 (`src/data/thinkingLabData.ts`)

جميع التدريبات من نوع الاختيار من متعدد (3 خيارات)، وبالتالي تقيس **التمييز/التعرف على التحليل الأصح** لا الإنتاج المستقل.

| المعرف | التصنيف | المهارة | المؤشر الأنسب | نوع الدليل | حدود القياس |
|---|---|---|---|---|---|
| `ex_fallacy_01` | اكتشاف المغالطات | `critical_thinking` | `CT-04` | تعرف مباشر (MCQ) | لا يقيس التفنيد الحر |
| `ex_assumption_01` | اكتشاف الافتراضات | `critical_thinking` | `CT-03` | تعرف مباشر (MCQ) | تمرين واحد فقط |
| `ex_priority_01` | ترتيب الأولويات | `logical_analysis` | `LA-05, LA-01` | تعرف مباشر (MCQ) | لا يختبر ترتيبًا تفاعليًا |
| `ex_alternative_01` | مقارنة البدائل | `alternative_generation` | `AG-02, AG-03` | تعرف غير مباشر | لا يقيس توليد بديل حر |
| `ex_root_01` | السبب الجذري | `logical_analysis` | `LA-02` | تعرف مباشر (MCQ) | حالة واحدة |
| `ex_second_01` | النتيجة الثانية | `consequence_foresight` | `CF-02` | تعرف مباشر (MCQ) | مثال شهير قد يكون محفوظًا |
| `ex_contra_01` | الاتساق المنطقي | `logical_analysis` | `LA-03` | تعرف مباشر (MCQ) | لا يختبر اتساق المستخدم نفسه |
| `ex_arg_01` | تحليل الحجج | `critical_thinking` | `CT-04, CT-05` | تعرف مباشر (MCQ) | انحياز البقاء فقط |
| `ex_info_01` | المعلومة الناقصة | `critical_thinking` | `CT-01` | تعرف مباشر (MCQ) | لا يقيس طرح السؤال ذاتيًا |
| `ex_persp_01` | وجهة نظر الآخر | `stakeholder_empathy` | `SE-02` | تعرف مباشر (MCQ) | حالة مهنية واحدة |

> **فجوة صريحة:** عدد تدريبات مختبر التفكير لمهارة **`cognitive_flexibility`** يساوي **`0`** من أصل `10`.

---

## 5. تدقيق الألعاب المصغرة الثلاث (`src/engines/microGameEngine.ts`)

| اللعبة | الآلية والمؤشرات الخام | `targetSkill` الحالي | ما يمكن ملاحظته | ما لا يمكن قياسه |
|---|---|---|---|---|
| `impulse_radar` | 5 إشارات سريعة؛ `accuracyRate`, `avgReactionTimeMs`, `impulsivityIndex` | `critical_thinking` | ضبط الاندفاع والانتباه الانتقائي أمام قاعدة مرجعية | **تقييم الأدلة، كشف الافتراضات، أو المغالطات المركبة** |
| `stakeholder_matrix` | حفظ خطوط حمراء لـ3 أطراف (8 ثوانٍ)؛ `workingMemoryRetention`, `accuracyRate` | `stakeholder_empathy` | الذاكرة العاملة قصيرة المدى لقيود معروضة | التعاطف الواقعي أو اكتشاف أطراف مجهولة |
| `fact_filter` *(ذكرت في النص باسم `fact_assumption`)* | تصنيف 6 عبارات (حقيقة/افتراض)؛ `accuracyRate`, `avgReactionTimeMs` | `logical_analysis` | سرعة التمييز بين حقيقة وافتراض مألوف | الاستدلال السببي المعقد أو الهيكلة |

### تدقيق المسار البرمجي لـ `impulse_radar → critical_thinking` (`BOU-024`)
- رغم أن `src/services/evidenceTrackingService.ts:197` يسم الدليل بـ `mappingStatus: 'legacy_unvalidated_mapping'`، فإن **`src/services/storageService.ts:526-533, 582-586` لا يزال فعليًا**:
  1. يمزج `result.score` داخل `profile.cumulativeSkillScores.critical_thinking` (`100%` لأول نتيجة، و`prev * 0.8 + score * 0.2` لللاحقة).
  2. يرفع `profile.skillEvidenceCounts.critical_thinking += 1`.
  3. وبالتالي **3 جولات من `impulse_radar` فقط كافية لترقية `critical_thinking` إلى حالة `MEASURED`** عبر `resolveAssessmentStatus`!
- **الإجراء:** لم تُغيّر معادلة التقييم في الأمر `05-A` التزامًا بالنطاق؛ سُجّلت المشكلة رسميًا تحت **`BOU-024`** لمعالجتها في الأمر **`07`** والأوامر **`30–36`**.

---

## 6. مصفوفة تغطية المحتوى للمؤشرات الثلاثين

| المؤشر | تغطية تعليمية (أكاديمية) | تغطية تدريبية (مختبر/ألعاب) | فرصة قياس مباشرة حاليًا | فرصة غير مباشرة/تجميعية | التصنيف الإجمالي |
|---|---|---|---|---|---|
| `LA-01` | `acad_first_principles` | `ex_priority_01` | لا (MCQ فقط) | سيناريوهات متعددة | تغطية غير مباشرة |
| `LA-02` | `acad_root_cause` | `ex_root_01` | تعرف مباشر (MCQ) | `daily_04`, `strat_02` | متوسطة (تعرف) |
| `LA-03` | `acad_logical_fallacies` | `ex_contra_01` + `impulse_radar` | تعرف مباشر (MCQ) | سيناريوهات | متوسطة (تعرف) |
| `LA-04` | جزئية | لا يوجد | لا | سيناريوهات (`broad_estimate`) | ضعيفة |
| `LA-05` | `acad_cost_benefit` | `ex_priority_01` + `fact_filter` | تعرف مباشر (MCQ) | `fact_filter` | متوسطة (تعرف) |
| `CT-01` | `acad_critical_thinking` | `ex_info_01` | تعرف مباشر (MCQ) | `additionalInfoAvailable` | متوسطة |
| `CT-02` | لا يوجد درس متخصص | لا يوجد | **لا يوجد** | `daily_05` فقط | **غير مغطى عمليًا** |
| `CT-03` | `acad_critical_thinking` | `ex_assumption_01` + `fact_filter` | تعرف مباشر (MCQ) | `fam_03` | متوسطة |
| `CT-04` | `acad_logical_fallacies`, `acad_cognitive_biases` | `ex_fallacy_01`, `ex_arg_01` | تعرف مباشر (MCQ) | `daily_02`, `daily_05` | جيدة (تعرف) |
| `CT-05` | `acad_inversion` | جزئية (`ex_arg_01`) | لا | `strat_05` | ضعيفة |
| `AG-01` | لا يوجد (الدرس مفقود) | لا يوجد | **لا يوجد** | **غير مناسب (MCQ)** | **غير مغطى** |
| `AG-02` | `acad_first_principles` | `ex_alternative_01` | لا (توليد) | تعرف غير مباشر | ضعيفة |
| `AG-03` | جزئية | `ex_alternative_01` | لا | سيناريوهات متعددة | غير مباشرة |
| `AG-04` | `acad_opportunity_cost`, `acad_cost_benefit` | لا يوجد | **لا يوجد** | تبرير غير محلل معماريًا | **غير مغطى عمليًا** |
| `AG-05` | لا يوجد | لا يوجد | **لا يوجد** | لا يوجد | **غير مغطى** |
| `CF-01` | جزئية | لا يوجد | لا | سيناريوهات (`broad_estimate`) | ضعيفة |
| `CF-02` | `acad_second_order`, `acad_systems_thinking` | `ex_second_01` | تعرف مباشر (MCQ) | `strat_01`, `strat_02` | متوسطة |
| `CF-03` | `acad_expected_value`, `acad_probabilistic` | لا يوجد | لا | `strat_04`, `daily_05` | ضعيفة |
| `CF-04` | `acad_uncertainty`, `acad_probabilistic` | لا يوجد | لا (مفاهيمي فقط) | `strat_03` | ضعيفة |
| `CF-05` | `acad_second_order` | لا يوجد | لا | `strat_01`, `phil_02` | ضعيفة |
| `SE-01` | لا يوجد (الدرس مفقود) | `stakeholder_matrix` | لا | غير مباشر (ذاكرة) | ضعيفة |
| `SE-02` | لا يوجد (الدرس مفقود) | `ex_persp_01` | تعرف مباشر (MCQ) | `prof_01`, `fam_01..04` | متوسطة |
| `SE-03` | `acad_game_theory` | `stakeholder_matrix` | لا | سيناريوهات | ضعيفة |
| `SE-04` | جزئية | لا يوجد | لا | سيناريوهات | ضعيفة |
| `SE-05` | `acad_game_theory` | لا يوجد | لا | `prof_01`, `prof_03` | ضعيفة |
| `FL-01` | `acad_cognitive_biases` | **0 تدريبات** | لا | `prof_01`, `fam_03` | ضعيفة |
| `FL-02` | `acad_cognitive_biases` | **0 تدريبات** | لا | `daily_02` | ضعيفة |
| `FL-03` | `acad_uncertainty` | **0 تدريبات** | لا | `strat_03` | ضعيفة |
| `FL-04` | لا يوجد | **0 تدريبات** | لا | فرع خطأ فقط (`prof_01_a1`) | **ضعيفة جدًا** |
| `FL-05` | لا يوجد | **0 تدريبات** | **لا يوجد** | لا يوجد | **غير مغطى** |

### الخلاصة لاستخدام الأمر `06` (التقييم الأولي)
- **المؤشرات غير المغطاة أو غير القابلة للقياس الحالي (تحتاج أدوات توليد/مهام جديدة في `06` و`08`):** `CT-02`, `AG-01`, `AG-04`, `AG-05`, `FL-05` (إضافة إلى غياب تام لتدريبات `FL-01..FL-05` بمختبر التفكير).
- **المؤشرات القابلة للملاحظة حاليًا بمستوى تعرف/MCQ أو غير مباشر فقط:** `LA-02`, `LA-03`, `LA-05`, `CT-01`, `CT-03`, `CT-04`, `CF-02`, `SE-02` (وجميعها تحتاج فصلًا واضحًا عن الأداء الحر عند التصميم).
