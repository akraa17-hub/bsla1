# مصفوفة تتبع متطلبات الأمر 07 — BOUSALAH 2.0

| القسم / المتطلب | الحالة | الملف المسؤول | الدليل / الاختبار |
|---|---|---|---|
| 1. النسخة الاحتياطية وخط الأساس (97 اختبارًا) | VERIFIED | `.backups/bousalah-baseline-order06.tar.gz` | تم التحقق من إمكانية القراءة والاستعادة + `tsc` (0) + 97/97 اختبارًا |
| 2–3. مراجعة وتدقيق المحرك القديم | VERIFIED | `docs/LEGACY_SCORING_AUDIT.md` | حصر جميع مسارات الكتابة (بما فيها مسار `BOU-024` الثاني في `legacyMigrationService.ts`) |
| 4–6. المبادئ الحاكمة وعقود التقييم المركزية | VERIFIED | `src/core/scoringModel.ts`, `src/core/types.ts` | عقود مستقلة عن React و`localStorage` وGemini |
| 7–8. معايير Rubrics الوصفية وعدم القياس | VERIFIED | `src/engines/evidenceScoringEngine.ts` | الحالات 1، 5، 6 في `tests/cognitive-scoring-order07.test.ts` |
| 9–11. بوابة صلاحية الأدلة والتصنيف وأنماط الأداء | VERIFIED | `evaluateEvidenceEligibility`, `BASELINE_TASK_PERFORMANCE_MODE`, `THINKING_LAB_PERFORMANCE_MODE` | الحالات 2، 6، 7، 16 + حارس `AG-01/AG-05` |
| 12–13. تجميع المصادر المشتركة والاستقلالية | VERIFIED | `groupEligibleEvidenceBySource` | الحالة 3 (`bl_la_01_o2` = 3 مؤشرات، 1 مجموعة) |
| 14–16. عوامل الجودة التسعة وكفاية الأدلة | VERIFIED | `assessEvidenceQuality`, `determineEvidenceSufficiency` | الحالات 2، 4، 12، 13 |
| 17–21. تقييم المؤشرات والمهارات والتجميع والمقياسين والأوزان | VERIFIED | `aggregateOrdinalLevels`, `DEFAULT_SCORING_POLICY` | منع `0_100 + 0_4` ومنع المتوسط العشري وضرب التغطية |
| 22–25. جودة العملية مقابل النتيجة وتدقيق الـ25 سيناريو و`prof_01` | VERIFIED | `evaluateDecisionProcessVsOutcome`, `compareLegacyVsNewScoring` | الحالات 10، 11 + مخرجات JSON للـ4 مسارات في `prof_01` |
| 26–28. معالجة `BOU-024` وفصل الألعاب المصغرة | VERIFIED | `src/services/storageService.ts`, `src/services/legacyMigrationService.ts`, `evidenceScoringEngine.ts` | الحالة 8 + تحديث اختبارات التوصيف في `03` و`03-A` |
| 29–30. فصل الأكاديمية والمختبر | VERIFIED | `academicKnowledge`, `THINKING_LAB_PERFORMANCE_MODE` | الحالة 9 + حصر الـ10 تدريبات |
| 31–33. تكامل التقييم الأولي وتصحيح الإكمال الجزئي | VERIFIED | `src/core/baselineAssessmentModel.ts`, `src/engines/baselineAssessmentEngine.ts` | الحالة 17 (`PARTIAL_WITH_UNANSWERED`, `INCOMPLETE`) |
| 34–38. الاستجابات المفتوحة والمساعدة والتكرار والتعارض والحداثة | VERIFIED | `evidenceScoringEngine.ts` | الحالات 7، 12، 13 |
| 39. رصد `BOU-023` (دون إغلاقها) | VERIFIED | `auditOrphanAndIncompleteEvidence` | الحالة 14 (`partialRebuildOnly: true`) |
| 40–45. مصدر الحقيقة وإعادة الاشتقاق والتفسير و`XP` والأنماط والتوصيات | VERIFIED | `computeCognitiveScoring`, `scoreUserProfile` | اختبار الحتمية وعدم الاعتماد على الترتيب والتوصيات الموثقة |
| 46. تحديث واجهة عرض النتائج (مُخزن مؤقتًا بـ`useMemo`) | VERIFIED | `src/components/ObservatoryAndProfileView.tsx` | كود وتجميع `tsc` و`vite build` ناجحان |
| 47–49. إصدار السياسة والتوافق الرجعي والأداء | VERIFIED | `SCORING_POLICY_VERSION = '1.0.0'` | لم يُرفع `schemaVersion` (بقي `2`) |
| 50–52. الاختبارات الآلية والـ17 حالة والمقارنة | VERIFIED | `tests/cognitive-scoring-order07.test.ts` | كل الاختبارات ناجحة |
| 53. التحقق البصري في متصفح فعلي | BLOCKED | — | `NO_HEADLESS_BROWSER` في بيئة التنفيذ |
| 54. التوثيق الهندسي وقرار ADR-007 | VERIFIED | `docs/*.md`, `docs/adr/ADR-007-evidence-based-cognitive-scoring.md` | 10 وثائق جديدة + 8 محدثة |
