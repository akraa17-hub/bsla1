# مصفوفة ربط الأدلة المعرفية — بوصلة (BOUSALAH 2.0)

> **الملف المصدري البرمجي:** `src/core/cognitiveEvidenceMatrix.ts` (`COGNITIVE_EVIDENCE_MATRIX`)  
> **الأمر المرتبط:** Development Order 05-A  
> **التصنيفات المعتمدة (`EvidenceRelationType`):** `direct` (مباشر) · `indirect` (غير مباشر) · `broad_estimate` (تقدير تجميعي واسع) · `legacy_unverified` (تاريخي غير متحقق) · `not_suitable` (غير مناسب للقياس).

## 1. ملخص قواعد مصفوفة الأدلة
- **لا يُعد أي نشاط قادرًا على قياس المهارات الست أو المؤشرات الثلاثين جميعها.**
- **العلاقة غير المناسبة الصريحة (`not_suitable`):**
  - `impulse_radar` (`microgame_indirect`) ← `CT-01` (تقييم الأدلة): ضبط الاندفاع أو سرعة النقر لا يثبت التفكير النقدي أو تقييم الأدلة.
  - `scenario_simulation` (خيارات MCQ الجاهزة) ← `AG-01` (تنوع البدائل): اختيار بديل معروض لا يثبت القدرة على توليد بدائل حرة.
- **الاستقلالية (`requiredIndependence`):**
  - `independent_required`: يتطلب إنتاجًا أو قرارًا مستقلًا دون كشف الحل.
  - `recognition_only`: يقيس التعرّف والاختيار من خيارات مصاغة مسبقًا فقط.
  - `not_applicable`: نشاط غير ملائم لقياس هذا المؤشر.

## 2. توزيع علاقات المصفوفة البرمجية الحالية (`src/core/cognitiveEvidenceMatrix.ts`)

| المؤشر | نوع النشاط | نوع العلاقة | الاستقلالية | الاستخدام | ملخص حدود التفسير |
|---|---|---|---|---|---|
| `LA-01` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | درجة مجمعة من كل خيار |
| `LA-01` | `written_justification` | `direct` | `independent_required` | `proposed_future` | يحتاج ترقية الأمر `08` |
| `LA-02` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_root_01` (تعرف لا توليد) |
| `LA-03` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_contra_01` |
| `LA-03` | `microgame_indirect` | `legacy_unverified` | `independent_required` | `proposed_future` | يتأثر بسرعة القراءة |
| `LA-04` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | غير معزول عن بقية المهارات |
| `LA-05` | `microgame_indirect` | `legacy_unverified` | `independent_required` | `active_now` | `fact_filter` يخلط الدقة بالسرعة |
| `LA-05` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_priority_01` |
| `CT-01` | `decision_node_response` | `indirect` | `independent_required` | `active_now` | `requestedAdditionalInfo` استقصاء لا تقييم كامل |
| `CT-01` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_info_01` |
| `CT-01` | `microgame_indirect` | `not_suitable` | `not_applicable` | `proposed_future` | **مرفوض قياسيًا** لـ `impulse_radar` |
| `CT-02` | `written_justification` | `direct` | `independent_required` | `proposed_future` | غير مغطى بمقارنة مصادر حاليًا |
| `CT-03` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_assumption_01` |
| `CT-04` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_fallacy_01`, `ex_arg_01` |
| `CT-04` | `learning_activity_check` | `indirect` | `recognition_only` | `active_now` | سؤال فهم مفاهيمي لا تطبيق |
| `CT-05` | `written_justification` | `direct` | `independent_required` | `proposed_future` | مؤجل للأمر `08` |
| `CT-05` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `strat_05` اختيار جاهز |
| `AG-01` | `scenario_simulation` | `not_suitable` | `not_applicable` | `proposed_future` | **مرفوض قياسيًا** لاختيار MCQ |
| `AG-01` | `written_justification` | `direct` | `independent_required` | `proposed_future` | يحتاج مساحة توليد حر |
| `AG-02` | `lab_exercise` | `indirect` | `recognition_only` | `active_now` | `ex_alternative_01` |
| `AG-03` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | غير معزول |
| `AG-04` | `written_justification` | `direct` | `independent_required` | `proposed_future` | يحتاج الأمر `08` |
| `AG-05` | `written_justification` | `direct` | `independent_required` | `proposed_future` | غير مغطى مباشرة حاليًا |
| `CF-01` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | متداخل مع بقية المهارات |
| `CF-02` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_second_01` |
| `CF-03` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `strat_04`, `daily_05` |
| `CF-04` | `learning_activity_check` | `indirect` | `recognition_only` | `active_now` | فهم مفاهيمي فقط |
| `CF-05` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `strat_01`, `phil_02` |
| `SE-01` | `microgame_indirect` | `legacy_unverified` | `independent_required` | `active_now` | `stakeholder_matrix` ذاكرة عاملة |
| `SE-02` | `lab_exercise` | `direct` | `recognition_only` | `active_now` | `ex_persp_01` |
| `SE-03` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | غير معزول |
| `SE-04` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | داخل المحاكاة فقط |
| `SE-05` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `prof_01_b1`, `prof_03` |
| `FL-01` | `decision_node_response` | `indirect` | `recognition_only` | `active_now` | تحديث الحكم بالمرحلة الثانية |
| `FL-02` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `daily_02` |
| `FL-03` | `scenario_simulation` | `broad_estimate` | `recognition_only` | `active_now` | `strat_03` |
| `FL-04` | `decision_node_response` | `indirect` | `recognition_only` | `active_now` | متاح فقط عند دخول فرع خطأ |
| `FL-05` | `real_world_review` | `direct` | `independent_required` | `proposed_future` | لا يوجد قياس مباشر حاليًا |

## 3. تصحيح حقل `requestedAssistance`
- **الخلل السابق (`BOU-022`):** كان `src/services/evidenceTrackingService.ts:111` يسند `requestedAssistance` من `session.decisions.some((d) => d.requestedAdditionalInfo)`.
- **الحقيقة الهندسية:** `requestedAdditionalInfo` يعني طلب **بيانات إضافية عن الموقف** (سلوك استقصائي إيجابي يُكافأ بـ `+4` في `scoringEngine.ts:147`)، وليس طلب تلميح أو مساعدة لحل المهمة!
- **الإصلاح المنفذ في الأمر `05-A`:** أُزيل هذا الخلط؛ يبقى `requestedAssistance` غير معرّف (`undefined`) ما لم يُمرَّر حدث مساعدة/تلميح فعلي صريح (`options?.requestedAssistance`).

## 4. العقد الاختياري `indicatorId` على `CognitiveEvidence`
- أُضيف الحقل الاختياري `indicatorId?: CognitiveIndicatorId` في `src/core/evidenceModel.ts` دون رفع `CURRENT_DATA_SCHEMA_VERSION` (يبقى `2`).
- لا يُسند أي معرف مؤشر تخميني للأدلة التاريخية أو للأدلة العريضة الحالية الصادرة من `scenario_option_rubric_average`.
