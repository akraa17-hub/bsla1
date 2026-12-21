# سياسة صلاحية وتصنيف الأدلة — BOUSALAH 2.0 (الأمر 07)

## 1. بوابة صلاحية الأدلة (`Evidence Eligibility Gate`)
يمر كل سجل `CognitiveEvidence` عبر `evaluateEvidenceEligibility` للتحقق من:
1. سلامة `evidenceId` ومنع التكرار (`DUPLICATE_EVIDENCE_ID`).
2. اكتمال بيانات المصدر وإصداره (`sourceType`, `sourceContentId`, `sourceContentVersion`).
3. وجود `assessmentVersion` و`activityId`.
4. صحة `skillId` و`indicatorId` ومطابقتهما لمعيار `Rubric` معتمد.
5. توافق مقياس القياس (`rubric_level_0_4` فقط؛ استبعاد `0_100` بـ`INCOMPATIBLE_SCALE_LEGACY_0_100`).
6. سلامة القيمة العددية (عدد صحيح نهائي بين `0` و`4`).
7. ملاءمة نمط الأداء للمؤشر (`AG-01` و`AG-05` يتطلبان `generation` ويُستبعدان من الاختيار المتعدد بـ`MISSING_GENERATION_OPPORTUNITY_IN_MCQ`).
8. عزل `microgame_indirect` و`legacy_unvalidated_mapping` (`BOU-024`) و`self_assessment` و`legacy_unverified` و`broad_rubric_estimate` و`learning_activity_check` و`regex` القديم.
9. عزل المحاولات المكررة بعد عرض الحل (`REPEAT_AFTER_SOLUTION_EXCLUDED`).
10. تتبع الاستجابة المرتبطة (`MISSING_LINKED_RESPONSE`).

> **قاعدة ملزمة:** لا تُحذف الأدلة المستبعدة تلقائيًا؛ تُحفظ ضمن `evidenceEligibilityResults` مع أسباب استبعادها الكاملة.

## 2. تصنيف الأدلة الستة
- `direct_appropriate` (دليل مباشر مناسب — الوحيد المؤهل للتجميع)
- `indirect` (غير مباشر — مثل التحقق المفاهيمي)
- `aggregate_estimate` (تقدير تجميعي — مثل `broad_rubric_estimate` في السيناريوهات القديمة)
- `legacy_unverified` (تاريخي غير متحقق منه / مقياس `0_100`)
- `not_suitable` (غير مناسب — مثل الألعاب المصغرة والتقييم الذاتي ومهام MCQ لـ`AG-01/AG-05`)
- `pending_assessment` (استجابة مفتوحة تنتظر التقييم المناسب في الأمر `08`)

## 3. الفصل بين أنماط الأداء (المهام الـ12 والتدريبات الـ10)
- **التقييم الأولي (12 مهمة):** `bl_ct_02` و`bl_cf_02` = `recognition`؛ `bl_la_01`, `bl_la_02`, `bl_ct_01`, `bl_ag_02`, `bl_cf_01`, `bl_se_01`, `bl_se_02`, `bl_fl_02` = `selection`؛ `bl_fl_01` = `revision`؛ `bl_ag_01` = `generation` (`PENDING_ASSESSMENT`).
- **مختبر التفكير (10 تدريبات):** جميعها مغلقة (`recognition`: `ex_fallacy_01`, `ex_assumption_01`, `ex_root_01`, `ex_contra_01`, `ex_arg_01`, `ex_info_01`؛ `selection`: `ex_priority_01`, `ex_alternative_01`, `ex_second_01`, `ex_persp_01`). لا توجد مهمة إنتاج مفتوح في المختبر الحالي.
