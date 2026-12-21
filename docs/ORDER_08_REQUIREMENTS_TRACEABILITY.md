# مصفوفة تتبع متطلبات الأمر 08 (Order 08 Requirements Traceability)

**الأمر:** `BOUSALAH 2.0 — Development Order 08` (محرك التحليل الدلالي للتبرير والتفكير)  
**حالة التحقق الهندسي:** **`VERIFIED ENGINEERING`**  
**حالة التحقق الحي للمزود (`gemini-helium`):** **`PROVIDER VALIDATION PENDING`** (`504 TIMEOUT` عند `25s`)  
**حالة الفحص البصري في المتصفح:** **`BLOCKED`** (`NO_HEADLESS_BROWSER`)

---

## 1. جدول التغطية حسب المحاور المعمارية

| المحور | البنود المرجعية | الملفات المسؤولة | الدوال / العقود الرئيسية | الاختبار / الدليل | الحالة |
| --- | --- | --- | --- | --- | --- |
| خط الأساس والنسخ الاحتياطي | حماية نسخة الأمر `07` | `.backups/bousalah-baseline-order07.tar.gz` | نسخة مضغوطة قابلة للاستعادة (`688K`) مع إبقاء `order01`–`order07` | فحص قبل التعديل (`11` ملفًا / `113` اختبارًا) | `VERIFIED ENGINEERING` |
| الإصدارات والحدود والثوابت | سياسة/برومبت/مخطط + حدود API | `src/core/constants.ts` | `SEMANTIC_ANALYSIS_POLICY_VERSION`, `REASONING_PROMPT_VERSION`, `REASONING_OUTPUT_SCHEMA_VERSION`, `API_LIMITS`, إبقاء `CURRENT_DATA_SCHEMA_VERSION = 2` | `tests/semantic-reasoning-order08.test.ts` | `VERIFIED ENGINEERING` |
| عقود نموذج التحليل الدلالي | الحالات، المقتطفات، السجل المحمي | `src/core/reasoningAnalysisModel.ts`, `src/core/apiContracts.ts`, `src/core/types.ts`, `src/types/bousalah.ts`, `src/core/baselineAssessmentModel.ts` | `ReasoningAnalysisInput`, `ReasoningAnalysisResult`, `ProtectedReasoningStore`, `ReasoningAnalyzeRequest/Response` | `tsc --noEmit` + الاختبارات | `VERIFIED ENGINEERING` |
| المحرك الدلالي النقي | فصل تام عن الواجهة والتخزين وSDK | `src/engines/semanticReasoningEngine.ts` | `DEFAULT_SEMANTIC_ANALYSIS_POLICY`, `computeReasoningIdempotencyKey`, `buildSourceGroupKey`, `detectResponseLanguage`, `detectPromptInjectionSignals`, `wrapUntrustedUserResponse`, `buildMinimizedReasoningPayload`, `verifyEvidenceSpanInText`, `validateReasoningProviderOutput`, `convertValidatedAnalysisToCognitiveEvidence` | `tests/semantic-reasoning-order08.test.ts` (13 اختبارًا) | `VERIFIED ENGINEERING` |
| عزل دالة Regex القديمة | `evaluateWrittenJustification` | `src/engines/scoringEngine.ts`, `src/components/GameplayView.tsx` | معزولة عن التقييم المعرفي للأمرين `07` و`08` ومعروضة كملحوظة تاريخية غير معرفية فقط | `tests/semantic-reasoning-order08.test.ts` | `VERIFIED ENGINEERING` |
| شفافية عدم التطابق في الأمر `07` | القسم `42` (`prof_01_e1` و`prof_01_e3`) | `src/core/scoringModel.ts`, `src/engines/evidenceScoringEngine.ts` | `endingDecisionQualityLegacy0to100`, `quadrantSource`, `hasQuadrantScoreMismatch`, `quadrantMismatchNote` | `tests/semantic-reasoning-order08.test.ts` + مخرج JSON `14_prof01_e3_audit` | `VERIFIED ENGINEERING` |
| مزود الذكاء الاصطناعي الخادمي | `GeminiSemanticAnalysisProvider` | `server/reasoningProvider.ts`, `server.ts`, `server/apiGuard.ts` | `POST /api/reasoning/analyze`, `validateReasoningRequestBody`, `quotaGuard`, `ai.interactions.create()` (`gemini-helium`, `store: false`) | `server` build + اختبار عدم توفر المفتاح + اختبار حي أعاد `504 TIMEOUT` | **`PROVIDER VALIDATION PENDING`** |
| تقليل البيانات والأمان | Allowlist + موافقة + Prompt Injection | `server/apiGuard.ts`, `src/engines/semanticReasoningEngine.ts`, `src/components/ReasoningFeedbackPanel.tsx` | رفض `email`/`userName`/`userId`، تغليف النص غير الموثوق، منع تسجيل النص بالخادم، موافقة صريحة وحفظ محلي فقط | `tests/semantic-reasoning-order08.test.ts` | `VERIFIED ENGINEERING` |
| خدمة العميل والحفظ المحمي | حفظ خارج `appendWithCap` (`BOU-023`) | `src/services/reasoningAnalysisService.ts` | `getProtectedReasoningStore`, `savePendingReasoningResponseLocal`, `applyValidatedReasoningResult`, `markReasoningAnalysisFailed`, `requestSemanticReasoningAnalysis` | `tests/semantic-reasoning-order08.test.ts` | `VERIFIED ENGINEERING` |
| التكامل مع السيناريو و`bl_ag_01` | الواجهة والتقييم الأولي | `src/components/ReasoningFeedbackPanel.tsx`, `src/components/GameplayView.tsx`, `src/components/BaselineAssessmentModal.tsx`, `src/App.tsx` | عرض المقتطفات الحرفية ونقاط القوة والافتراضات وإعادة المحاولة والحفظ المحلي فقط | `compile_applet` + `lint_applet` + اختبارات التكامل | `VERIFIED ENGINEERING` (العرض البصري `BLOCKED`) |
| بنك الحالات المرجعية | `23` حالة مطورة | `src/data/reasoningReferenceCases.ts` | `SR-01..SR-23` (`reviewedByDomainExperts: false`) | `docs/REASONING_REFERENCE_CASES.md` | `VERIFIED ENGINEERING` (المعايرة الحية معلّقة) |
| الفحص البصري في متصفح فعلي | عرض RTL والجوال والثيمات | لا يتوفر Chromium/Playwright في الحاوية | — | `NO_HEADLESS_BROWSER` | **`BLOCKED`** |
| المصادقة الشاملة والأرشفة | خارج نطاق الأمر `08` | مؤجلة للأوامر `55` و`57` و`54–56` | `BOU-011`، `BOU-023` مفتوحتان | `docs/ISSUE_REGISTER.md` | `OUT_OF_SCOPE` |

---

## 2. ملخص التحقق الآلي النهائي

- `compile_applet`: ناجح (`Build succeeded`).
- `lint_applet` (`tsc --noEmit`): ناجح (`0` أخطاء).
- `npm test`: **`12` ملفًا / `126` اختبارًا ناجحًا** (`6.80s`).
- حجم حزمة الإنتاج: `1,594.23 kB` (`gzip: 418.83 kB`) ← `1,623.34 kB` (`gzip: 426.25 kB`)، الفارق **`+29.11 kB` خام / `+7.42 kB` gzip**.
- الاختبار الحي على `gemini-helium`: أعاد **`504 TIMEOUT`** بعد `25s` دون أي Fallback مزيّف.
