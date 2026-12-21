# تدقيق محرك التقييم القديم — BOUSALAH 2.0 (الأمر 07)

> تاريخ التدقيق: `2026-12-21` · الإصدار المرجعي: `SCORING_POLICY_VERSION = 1.0.0`

## 1. مصادر الدرجات القديمة ومواضع الكتابة

| المصدر | الملف والمسار | الآلية القديمة | الكتابة إلى `cumulativeSkillScores` | الكتابة إلى `skillEvidenceCounts` | مصيرها في الأمر 07 |
|---|---|---|---|---|---|
| خيارات السيناريوهات (25 سيناريو × 9 خيارات = 225 خيارًا) | `src/engines/scoringEngine.ts` + `src/services/storageService.ts:362-374` | كل خيار يصدر `skillImpacts` لجميع المهارات الست، وتُدمج عبر متوسط قرارات الجلسة ثم `prev * 0.65 + curr * 0.35` | نعم (`recordCompletedScenarioImpact`) | نعم (`+= 1` لكل مهارة) | **محفوظة تاريخيًا** في مسار `0_100`؛ مستبعدة من المحرك الجديد كمقياس غير متوافق (`INCOMPATIBLE_SCALE_LEGACY_0_100` / `BROAD_AGGREGATE_SCENARIO_ESTIMATE`) |
| التبرير الكتابي (`regex`) | `src/engines/scoringEngine.ts:30-104` | مطابقة كلمات مفتاحية (`لأن`, `افتراض`, `الفريق`, `المستقبل`, `بديل`) تمنح `+3..+6` للمهارات و`+2..+10` لجودة القرار | عبر `evaluateDecisionStep` | غير مباشر | **مفصولة** عن التقييم المعرفي الجديد (مؤجلة للأمر `08`)؛ باقية للتوافق مع التغذية الراجعة القديمة |
| طلب معلومات إضافية | `src/engines/scoringEngine.ts:117-151` | `node.additionalInfoAvailable.skillBonus` + `+4` لجودة القرار | عبر `evaluateDecisionStep` | غير مباشر | موثقة كسلوك استقصائي إيجابي في `decisionProcessEvaluations` لا كمساعدة ولا كمستوى Rubric تلقائي |
| الألعاب المصغرة (3 ألعاب) | `src/services/storageService.ts:556-618` | `result.score` كان يُكتب مباشرةً في `targetSkill` (`impulse_radar → critical_thinking`, `stakeholder_matrix → stakeholder_empathy`, `fact_filter → logical_analysis`) بوزن `0.8/0.2` | **نعم (خلل `BOU-024`)** | **نعم (`+= 1`)** | **أُوقفت تمامًا** في الأمر 07؛ النتائج الخام و`behavioralTelemetry` و`XP` محفوظة كاملة |
| ترحيل البيانات القديمة | `src/services/legacyMigrationService.ts:393-401` | كان يعيد بناء `rebuiltSkills` و`rebuiltEvidenceCounts` من `recentResults` للألعاب | **نعم (مسار `BOU-024` ثانٍ)** | **نعم (`+= 1`)** | **أُوقف تمامًا** في الأمر 07؛ يعاد بناء التتبع الخام فقط دون المساس بالمهارات |
| التقييم الأولي (الأمر 06) | `src/engines/baselineAssessmentEngine.ts` | يصدر `CognitiveEvidence` بمقياس `rubric_level_0_4` في `ProtectedBaselineStore` | لا | لا | **معتمد كمصدر مؤهل** عبر بوابة صلاحية الأدلة وتجميع المصادر المشتركة |
| النقاط التحفيزية `XP` | `scoringEngine.ts:341-343` | `45 + difficulty*15 + overallDecisionQuality*0.4` | لا | لا | **معزولة تمامًا** عن القياس المعرفي |

## 2. الأوزان الموروثة (غير معايرة علميًا)
- `logical_analysis: 0.20`, `critical_thinking: 0.20`, `alternative_generation: 0.15`, `consequence_foresight: 0.20`, `stakeholder_empathy: 0.15`, `cognitive_flexibility: 0.10`.
- تُستخدم فقط داخل `calculateWeightedSkillScore` للأرشيف التاريخي `0_100`. **ممنوع استخدامها** في المحرك الجديد `evidenceScoringEngine.ts` أو لإنتاج درجة ذكاء عامة.

## 3. ما احتُفظ به وما استُبدل
- **احتُفظ به:** جميع السيناريوهات الـ25، نتائج الجلسات، `behavioralTelemetry`، `XP`، `ProtectedBaselineStore`، ودوال التوافق في `scoringEngine.ts`.
- **استُبدل/عُزِل:** مسار الكتابة من الألعاب إلى المهارات (`BOU-024`) في `storageService.ts` و`legacyMigrationService.ts`، واشتقاق التقييمات المعرفية الجديدة انتقل مركزيًا إلى `src/engines/evidenceScoringEngine.ts`.
