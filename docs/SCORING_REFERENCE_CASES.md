# حالات الاختبار المرجعية لمحرك التقييم — BOUSALAH 2.0 (الأمر 07)

> مُنفَّذة آليًا بالكامل في `tests/cognitive-scoring-order07.test.ts`. لا تمثل معايرة نفسية أو اختبار صلاحية علمية.

| # | الحالة المرجعية | النتيجة المتوقعة | النتيجة الفعلية (مُحققة باختبار) |
|---:|---|---|---|
| 1 | مستخدم جديد بلا أدلة | `UNMEASURED`, `NO_EVIDENCE`, جميع المؤشرات `null` | مطابقة (`LA-01: null / NOT_ASSESSED / NO_EVIDENCE`) |
| 2 | دليل واحد بأداء مرتفع | `LEVEL_4` مع `LIMITED` دون خفض الأداء | مطابقة (`CT-01: LEVEL_4 / LIMITED / PRELIMINARY`) |
| 3 | 3 أدلة من الاستجابة نفسها (`bl_la_01_o2`) | 3 ارتباطات في 1 `EvidenceGroup` | مطابقة (`eligibleCount: 3, groupCount: 1, laSufficiency: LIMITED`) |
| 4 | أدلة متنوعة من جلسات وسياقات متعددة | `SUFFICIENT_FOR_TRAINING` و`MEASURED` | مطابقة (`LA-02: 3 جلسات / 2 سياقات / SUFFICIENT_FOR_TRAINING`) |
| 5 | أداء صفري حقيقي | `LEVEL_0` مع `ASSESSED` (لا `null`) | مطابقة (`LA-03: LEVEL_0 / ASSESSED / LIMITED`) |
| 6 | مؤشر غير مقاس | `null` مع `NOT_ASSESSED` (لا `0`) | مطابقة (`LA-04: null / NOT_ASSESSED / UNMEASURED`) |
| 7 | استجابة مفتوحة (`bl_ag_01`) | `PENDING_ASSESSMENT` دون تقييم تخميني | مطابقة (`AG-01` و`AG-05`: `PENDING_ASSESSMENT`, `null`) |
| 8 | 3 نتائج مرتفعة في `impulse_radar` فقط (`BOU-024`) | صفر أثر على `critical_thinking` مع حفظ `telemetry` و`XP` | مطابقة (`games: 3, impulseScore: 100, xp: 90, legacyCT: null, newCTLevel: null, excluded: 3`) |
| 9 | `XP` مرتفع وتقييم ذاتي ودروس دون أدلة معرفية | `UNMEASURED` مع عزل تام | مطابقة (`xpIsolated: true, selfAssessmentIsolated: true`) |
| 10 | نتيجة إيجابية مع عملية تفكير محدودة (`prof_01_e3`) | `weak_process_good_outcome` | مطابقة (`process: 77, outcome: 65, quadrant: weak_process_good_outcome`) |
| 11 | نتيجة سلبية مع عملية تفكير مناسبة | `good_process_bad_outcome` بلا عقاب معرفي | مطابقة (`process: 93, outcome: 30, quadrant: good_process_bad_outcome`) |
| 12 | أدلة متعارضة بين سياقات مختلفة | `hasContextConflict: true` وعرض التوزيع كاملًا | مطابقة (`LEVEL_1` مقابل `LEVEL_4`, `dist: {L1:1, L4:1}`) |
| 13 | إعادة محاولة بعد معرفة الحل | مستبعدة بـ`REPEAT_AFTER_SOLUTION_EXCLUDED` | مطابقة (`eligible: 0`) |
| 14 | أدلة تاريخية غير مكتملة / يتيمة (`BOU-023`) | رصد `orphanAudit.partialRebuildOnly: true` دون حذف | مطابقة (`orphans: ['ev_orph'], mismatches: [{15 vs 1}]`) |
| 15 | مستخدم لديه خط أساس محمي | بقاء `protectedEvidence` سليمة ومشاركة في التقييم | مطابقة (`protectedCount: 3`, `CT-02: LEVEL_3`) |
| 16 | دليل قديم `0_100` مع دليل جديد `0_4` | منع الدمج والتحويل التلقائي | مطابقة (`eligible: ['ev_new_3'], excluded: ['ev_old_80']`) |
| 17 | محاولة إكمال جلسة مع مهام غير مجابة | حظر الإكمال الصارم؛ ووسم التقرير الجزئي صراحةً | مطابقة (`isPartialReport: true, PARTIAL_WITH_UNANSWERED, INCOMPLETE`) |
