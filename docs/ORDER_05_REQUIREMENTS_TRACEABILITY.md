# مصفوفة تتبع متطلبات الأمر 05 (البنود الـ41) — بوصلة (BOUSALAH 2.0)

> **تاريخ التدقيق:** 2026-12-21 (Order 05-A)  
> **الحالات المستخدمة:** `VERIFIED` · `IMPLEMENTED` · `PARTIAL` · `NOT_IMPLEMENTED` · `BLOCKED` · `NOT_APPLICABLE`.  
> **قاعدة النزاهة:** لم تُمنح حالة `VERIFIED` لأي بند دون دليل فعلي من الشفرة أو الاختبار.

| رقم البند | وصف المتطلب | الحالة | الملف المسؤول | الدالة أو العقد المسؤول | الاختبار المرتبط | دليل التنفيذ | الملاحظات / سبب التعذر |
|---:|---|---|---|---|---|---|---|
| 1 | حماية النسخة المرجعية قبل التعديل | VERIFIED | `.backups/` | `bousalah-baseline-order04.tar.gz`, `order05.tar.gz` | فحص `tar -tzf` والاستعادة الفعلية | تم التحقق من استعادة `src/core/cognitiveFramework.ts` | نظيف ومستعاد |
| 2 | تشغيل الاختبارات وTS والبناء كخط أساس | VERIFIED | الجذر | `npm test`, `npm run lint`, `npm run build` | `76/76` ثم `86/86` | مخرجات CLI الفعلية | صفر أخطاء |
| 3 | سجل مركزي واحد للمهارات الست | VERIFIED | `src/core/cognitiveFramework.ts` | `COGNITIVE_SKILL_REGISTRY`, `SKILL_ORDER` | `cognitive-framework-order05.test.ts` | مجموع الأوزان `1.00` | مصدر حقيقة وحيد |
| 4 | سجل مركزي واحد لأنماط التفكير الستة | VERIFIED | `src/core/cognitiveFramework.ts` | `THINKING_PATTERN_REGISTRY`, `PATTERN_ORDER` | `cognitive-framework-order05.test.ts` | `isClinicalDiagnosis: false` | مصدر حقيقة وحيد |
| 5 | فصل إصدار الإطار المعرفي عن بقية الإصدارات | VERIFIED | `src/core/constants.ts` | `COGNITIVE_FRAMEWORK_VERSION = '1.0.0'` | `cognitive-framework-order05.test.ts` | مستقل عن schema/content/engine/app | منفذ |
| 6 | تعريف حالات القياس (`UNMEASURED/PRELIMINARY/MEASURED`) | VERIFIED | `src/core/cognitiveFramework.ts` | `MEASUREMENT_STATUS_REGISTRY` | `cognitive-framework-order05.test.ts` | 3 حالات واضحة | عتبة `3` مؤقتة |
| 7 | تعريف العتبات التشغيلية المؤقتة | VERIFIED | `src/core/cognitiveFramework.ts` | `INTERIM_FRAMEWORK_THRESHOLDS` | `cognitive-framework-order05.test.ts` | `isClinicallyCalibrated: false` | مؤجلة لـ `07`/`09` |
| 8 | توحيد المصطلحات غير السريرية | VERIFIED | `src/core/cognitiveFramework.ts` | `COGNITIVE_TERMINOLOGY` | `cognitive-framework-order05.test.ts` | منع العبارات المحظورة آليًا | `BOU-009` |
| 9 | إزالة العبارة العصبية المتبقية (`القشرة الجبهية`) | VERIFIED | `src/engines/microGameEngine.ts:34` | `MICRO_GAMES_CATALOG.impulse_radar` | `cognitive-framework-order05.test.ts` | حُذفت وفُحصت آليًا | مكتمل |
| 10 | التوافق العكسي عبر إعادة التصدير في المحركات | VERIFIED | `scoringEngine.ts`, `patternEngine.ts` | re-export identity | `cognitive-framework-order05.test.ts` | `===` مرجعيًا | صفر كسر |
| 11 | تحديث استيراد الخدمات إلى `core/cognitiveFramework` | VERIFIED | `storageService`, `legacyMigrationService`, `evidenceTrackingService` | `import { SKILL_ORDER }` | `npm run lint` + `npm test` | لا اعتماد دائري | مكتمل |
| 12 | تعريف المؤشرات الخمسة لـ `logical_analysis` (`LA-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 13 | تعريف المؤشرات الخمسة لـ `critical_thinking` (`CT-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 14 | تعريف المؤشرات الخمسة لـ `alternative_generation` (`AG-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 15 | تعريف المؤشرات الخمسة لـ `consequence_foresight` (`CF-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 16 | تعريف المؤشرات الخمسة لـ `stakeholder_empathy` (`SE-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 17 | تعريف المؤشرات الخمسة لـ `cognitive_flexibility` (`FL-01..05`) | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_INDICATOR_REGISTRY` | `cognitive-framework-order05a.test.ts` | استُكمل في `05-A` | 5 مؤشرات فريدة |
| 18 | اكتمال حقول كل مؤشر (تعريف، سلوكيات، أمثلة، حدود...) | VERIFIED | `src/core/cognitiveIndicators.ts` | `CognitiveIndicatorDefinition` | `cognitive-framework-order05a.test.ts` | جميع الحقول الإلزامية غير فارغة | استُكمل في `05-A` |
| 19 | عدم إنشاء درجات افتراضية للمؤشرات | VERIFIED | `src/services/storageService.ts` | `createDefaultProfile` | `cognitive-framework-order05a.test.ts` | لا توجد `indicatorScores` افتراضية | متحقق |
| 20 | Rubric وصفي مستقل لكل مؤشر (30 معيارًا × 6 مستويات) | VERIFIED | `src/core/cognitiveRubrics.ts` | `COGNITIVE_RUBRIC_REGISTRY` | `cognitive-framework-order05a.test.ts` | 30 معيارًا فريدًا بلا `%` | استُكمل في `05-A` |
| 21 | الفصل الصريح بين `NOT_ASSESSED` و`LEVEL_0` | VERIFIED | `src/core/cognitiveRubrics.ts` | `RUBRIC_LEVEL_ORDER` | `cognitive-framework-order05a.test.ts` | 6 أوصاف فريدة لكل معيار | استُكمل في `05-A` |
| 22 | الفصل بين المعرفة/الفهم/التطبيق/الأداء/الإتقان/الانتقال | VERIFIED | `src/core/cognitiveIndicators.ts` | `PERFORMANCE_DOMAIN_CONCEPTS` | `cognitive-framework-order05a.test.ts` | 6 مفاهيم معرفة برمجيًا وموثقة | استُكمل في `05-A` |
| 23 | مصفوفة الأدلة للمؤشرات الثلاثين | VERIFIED | `src/core/cognitiveEvidenceMatrix.ts` | `COGNITIVE_EVIDENCE_MATRIX` | `cognitive-framework-order05a.test.ts` | `not_suitable` صريح لـ`CT-01`/`AG-01` | استُكمل في `05-A` |
| 24 | تدقيق السيناريوهات الـ25 الفعلية | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md` | القسم 1 | `cognitive-framework-order05a.test.ts` | جرد وتحليل الخيارات الـ25 | استُكمل في `05-A` |
| 25 | التدقيق التفصيلي للسيناريو `prof_01` | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md` | القسم 2 | `cognitive-framework-order05a.test.ts` | فحص كل مهارة ومصدرها | استُكمل في `05-A` |
| 26 | تدقيق دروس الأكاديمية الـ14 | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md` | القسم 3 | `cognitive-framework-order05a.test.ts` | 14 درسًا موثقًا | استُكمل في `05-A` |
| 27 | تصحيح تأجيل `BOU-007` إلى الأوامر `25–29` | VERIFIED | `docs/ISSUE_REGISTER.md`, `DEVELOPMENT_TRACKER.md` | `BOU-007` | فحص نصي | `fam_04`, `phil_03` ← `25–29` | استُكمل في `05-A` |
| 28 | تدقيق تدريبات مختبر التفكير الـ10 | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md` | القسم 4 | `cognitive-framework-order05a.test.ts` | كشف فجوة `cognitive_flexibility: 0` | استُكمل في `05-A` |
| 29 | تدقيق الألعاب الثلاث ومسار `impulse_radar → critical_thinking` | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md`, `ISSUE_REGISTER.md` | القسم 5 + `BOU-024` | فحص الشفرة `storageService.ts:526-533` | موثق بدون تعديل المعادلة | `fact_filter` الاسم الفعلي |
| 30 | تدقيق التداخلات المعرفية وقواعد الدليل المشترك | VERIFIED | `src/core/cognitiveIndicators.ts` | `COGNITIVE_OVERLAP_NOTES` | `cognitive-framework-order05a.test.ts` | 6 أزواج تداخل موثقة | استُكمل في `05-A` |
| 31 | تأسيس عوامل جودة الأدلة التسعة | VERIFIED | `src/core/cognitiveIndicators.ts` | `EVIDENCE_QUALITY_FACTORS` | `cognitive-framework-order05a.test.ts` | 9 عوامل بلا أوزان نهائية | استُكمل في `05-A` |
| 32 | تدقيق وإصلاح `requestedAssistance` | VERIFIED | `src/services/evidenceTrackingService.ts` | `buildScenarioSkillEvidenceRecords` | `cognitive-framework-order05a.test.ts` | أُزيل الخلط مع `requestedAdditionalInfo` | `BOU-022` مغلق |
| 33 | تدقيق حدود الاحتفاظ الأربعة (`120/300/150/150`) | VERIFIED | `docs/COGNITIVE_VALIDITY_LIMITATIONS.md`, `ISSUE_REGISTER.md` | `appendWithCap` + `BOU-023` | `cognitive-framework-order05a.test.ts` | موثق سلوك FIFO والمخاطر | الأرشفة مؤجلة لـ`54–56` |
| 34 | اختبارات تجاوز حدود الاحتفاظ الأربعة وتتبع المراجع | VERIFIED | `tests/cognitive-framework-order05a.test.ts` | 121/301/151/151 + replay | `npm test` | كشفت اليتم وانحراف XP مع بقاء منع التكرار | موثق في `BOU-023` |
| 35 | مصفوفة تغطية المحتوى للمؤشرات الثلاثين | VERIFIED | `docs/COGNITIVE_CONTENT_COVERAGE.md` | القسم 6 | `cognitive-framework-order05a.test.ts` | تمييز المغطى عن غير المغطى | استُكمل في `05-A` |
| 36 | تدقيق الأوزان المؤقتة (`sum = 1.00`) | VERIFIED | `src/core/cognitiveEvidenceMatrix.ts` | `INTERIM_WEIGHT_AUDIT` | `cognitive-framework-order05a.test.ts` | مطابقة مع `COGNITIVE_SKILL_REGISTRY` | غير معايرة علميًا |
| 37 | توثيق الأسس المفاهيمية وحدود الاعتماد العلمي | VERIFIED | `docs/COGNITIVE_VALIDITY_LIMITATIONS.md` | القسم 5 | مراجعة توثيقية | فصل الأطر المعروفة عن تصميم بوصلة | دون مراجع مختلقة |
| 38 | حقل `indicatorId?` اختياري على `CognitiveEvidence` | VERIFIED | `src/core/evidenceModel.ts` | `CognitiveEvidence.indicatorId` | `cognitive-framework-order05a.test.ts` | لا يُخمن تاريخيًا؛ `schemaVersion=2` | متوافق رجعيًا |
| 39 | استكمال الوثائق المطلوبة (7 ملفات + تحديثات) | VERIFIED | `docs/*.md`, `docs/adr/ADR-005-*.md` | التوثيق الكامل | مراجعة الملفات | جميع الوثائق منشأة ومحدثة | استُكمل في `05-A` |
| 40 | دالة التحقق الذاتي الشاملة `validateCognitiveFrameworkIntegrity` | VERIFIED | `src/core/cognitiveFramework.ts` | `validateCognitiveFrameworkIntegrity` | `cognitive-framework-order05a.test.ts` | `valid: true`, `30/30`, `issues: []` | استُكمل في `05-A` |
| 41 | التحقق البصري في متصفح فعلي | BLOCKED | بيئة التشغيل | Chromium / Playwright | غير متاح | `NO_HEADLESS_BROWSER` | لا يؤثر على شروط البناء أو الاختبارات؛ يبقى مفصحًا عنه صراحةً |
