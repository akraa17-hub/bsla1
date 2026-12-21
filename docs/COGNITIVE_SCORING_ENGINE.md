# محرك التقييم المعرفي القائم على الأدلة — BOUSALAH 2.0 (الأمر 07)

> الإصدارات المستقلة: `SCORING_POLICY_VERSION = 1.0.0` · `COGNITIVE_FRAMEWORK_VERSION = 1.0.0` · `BASELINE_RUBRIC_VERSION = 1.0.0` · `ASSESSMENT_RULES_VERSION = 0.3.1` · `ENGINE_VERSION = 0.4.0` · `CURRENT_DATA_SCHEMA_VERSION = 2` (لم يُرفع المخطط لعدم الحاجة).

## 1. المعمارية المركزية
يعتمد المحرك المركزي `src/engines/evidenceScoringEngine.ts` مع عقوده الصرفة `src/core/scoringModel.ts` (مستقلة عن React و`localStorage` وGemini) على خط أنابيب حتمي غير معتمد على ترتيب الأدلة:

1. **جمع الأدلة**: دمج `protectedEvidence` الخاصة بالتقييم الأولي مع `evidenceRecords` العامة بفرز مستقر عبر `evidenceId`.
2. **بوابة صلاحية الأدلة (`evaluateEvidenceEligibility`)**: فحص كل دليل وإصدار قرار `eligible` مع `category` و`performanceMode` و`reasonCodes` وأسباب عربية صريحة دون حذف الأدلة المستبعدة.
3. **تجميع المصادر المشتركة (`groupEligibleEvidenceBySource`)**: ربط الأدلة الصادرة عن استجابة واحدة في `EvidenceGroup` واحد (`independentResponseUnitCount: 1`).
4. **تقييم عوامل الجودة التسعة (`assessEvidenceQuality`)**: تقييم `known | unknown | not_applicable` دون أوزان علمية مخترعة.
5. **تقييم كفاية الأدلة (`determineEvidenceSufficiency`)**: حساب `NO_EVIDENCE | LIMITED | DEVELOPING | SUFFICIENT_FOR_TRAINING` بصورة منفصلة عن الأداء.
6. **التجميع الوصفي للمستويات (`aggregateOrdinalLevels`)**: توزيع المستويات + الوسيط المحافظ الأدنى + رصد التعارض عبر السياقات (`spread >= 2`).
7. **إنتاج المخرجات المنفصلة**: `indicators` (30 مؤشرًا)، `skills` (6 مهارات)، `decisionProcessEvaluations` (4 أرباع)، `academicKnowledge`، `microgamePerformance`، `transferEvidence`، `legacyAssessmentSummary`، `orphanAudit` (`BOU-023`)، `recommendations` محدودة وموثقة، و`explanation`.

## 2. الفصل بين الأبعاد
- جودة عملية القرار ≠ نتيجة القرار (`4 quadrants`).
- الأداء المعرفي (`LEVEL_0..LEVEL_4`) ≠ كفاية الأدلة ≠ تغطية المؤشرات (`X من 5`).
- المعرفة التعليمية (الأكاديمية/المختبر) ≠ الأداء المعرفي المباشر.
- أداء الألعاب المصغرة ≠ التفكير النقدي (`BOU-024`).
- `XP` والتقييم الذاتي معزولان تمامًا (`invariants`).

## 3. تدقيق الأداء الحسابي
تُستدعى `scoreUserProfile` في `ObservatoryAndProfileView.tsx` داخل `useMemo([profile, sessions, scenarios])` لمنع إعادة الحساب عند تغيّر حالات العرض غير المرتبطة.
