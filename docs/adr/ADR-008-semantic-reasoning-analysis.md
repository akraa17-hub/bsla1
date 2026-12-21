# ADR-008: محرك التحليل الدلالي للتبرير والتفكير

- **الحالة:** مقبول هندسيًا (`VERIFIED ENGINEERING`) — بانتظار اعتماد المزود الحي (`PROVIDER VALIDATION PENDING`)
- **التاريخ:** 2026-12-21
- **الأمر المرتبط:** `BOUSALAH 2.0 — Development Order 08`

---

## السياق

اعتمد الإصدار السابق على دالة Regex قديمة (`evaluateWrittenJustification` في `src/engines/scoringEngine.ts`) تمنح مكافأة نصية حتى `10` نقاط بناءً على أنماط كلمات مفتاحية أو طول النص (`>= 20` حرفًا). هذا الأسلوب يكافئ الحشو اللغوي ولا يميز جودة الاستدلال، والافتراضات، والأدلة، ولا يحقق متطلبات القياس المعرفي المستند إلى أدلة.

## القرار

1. **فصل المحرك الدلالي النقي عن مزود الذكاء الاصطناعي والواجهة:**
   - إنشاء `src/core/reasoningAnalysisModel.ts` لعقود البيانات والإصدارات.
   - إنشاء `src/engines/semanticReasoningEngine.ts` كمحرك نقي حتمي بلا أي اعتماد على `localStorage` أو واجهات React أو `@google/genai`.
2. **حصر مزود الذكاء الاصطناعي في الخادم خلف عقد تحقق صارم:**
   - إنشاء `server/reasoningProvider.ts` (`GeminiSemanticAnalysisProvider` عبر `ai.interactions.create()` بنموذج `gemini-helium` و`store: false`).
   - إنشاء مسار `POST /api/reasoning/analyze` في `server.ts` مع `validateReasoningRequestBody` (قائمة سماح ترفض PII) و`quotaGuard` المشترك.
3. **التحقق الحرفي والبنيوي الصارم من المخرجات:**
   - فرض اقتباسات حرفية موثّقة داخل نص المستخدم (`verifyEvidenceSpanInText`)، ورفض الحقول المجهولة والمؤشرات غير المسموحة والمصطلحات السريرية/التشخيصية.
   - عدم وجود أي Fallback مزيّف عند الفشل أو `504 TIMEOUT`.
4. **الحفظ المحمي وفصل الدرجات:**
   - حفظ سجلات التحليل والنص الأصلي في `profile.reasoningAnalyses` خارج `appendWithCap` (`BOU-023`).
   - إبقاء `CURRENT_DATA_SCHEMA_VERSION = 2` (حقل اختياري متوافق عكسيًا).
   - تحويل المخرجات الموثقة فقط إلى أدلة معرفية للأمر `07` (`convertValidatedAnalysisToCognitiveEvidence`) دون تعديل `cumulativeSkillScores` مباشرة.
   - عزل `evaluateWrittenJustification` القديمة كملحوظة تاريخية غير معرفية.
5. **شفافية عدم التطابق في الأمر `07` (`Section 42`):**
   - إضافة حقول `endingDecisionQualityLegacy0to100` و`quadrantSource` و`hasQuadrantScoreMismatch` و`quadrantMismatchNote` لكشف أي اختلاف بين `outcomeType` المصرح به وعتبة الدرجة الرقمية (`>= 70`).

## البدائل المرفوضة

- استدعاء Gemini مباشرة من المتصفح (مرفوض: يكشف المفاتيح ويمنع فرض سياسة الحصص والتقليل).
- Fallback محلي بـ Regex لتوليد درجات معرفية عند فشل المزود (مرفوض: يزيف النزاهة المعرفية).
- رفع `CURRENT_DATA_SCHEMA_VERSION` إلى `3` (غير ضروري: الإضافة اختيارية ومتوافقة عكسيًا مع الإصدار `2`).

## النتائج والتبعات

- إيجابيات: عزل كامل للمخاطر الأمنية، نزاهة الأدلة المعرفية، قابلية الاختبار دون اتصال (`12/12` ملفًا، `126/126` اختبارًا)، حفظ غير مفقود للنص الأصلي.
- قيود قائمة: مهلة استجابة `gemini-helium` في الاختبار الحي (`504 TIMEOUT` بعد `25s`) تُبقي التحقق الحي بحالة `PROVIDER VALIDATION PENDING`، والتحقق البصري محجوب (`NO_HEADLESS_BROWSER`).
