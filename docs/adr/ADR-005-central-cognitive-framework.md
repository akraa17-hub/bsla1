# ADR-005 — اعتماد الإطار المعرفي المركزي كمصدر وحيد للحقيقة

- **الحالة:** معتمد ومنفّذ (Order 05)
- **التاريخ:** 2026-12-21
- **الإصدار المعرفي:** `COGNITIVE_FRAMEWORK_VERSION = '1.0.0'`

## السياق
كانت تعريفات المهارات المعرفية الست (`COGNITIVE_SKILLS`, `SKILL_ORDER`) وقواعد حالات القياس موجودة داخل `src/engines/scoringEngine.ts`، بينما كانت تعريفات أنماط التفكير الستة (`PATTERN_METADATA`) وعتبات الثقة داخل `src/engines/patternEngine.ts`. كما تبيّن بقاء عبارة عصبية مبالغ فيها واحدة (`يدرب القشرة الجبهية على`) في `src/engines/microGameEngine.ts:34`. هذا التشتت يزيد خطر عدم اتساق المصطلحات والروابط عند بدء الأوامر القادمة (`06`–`10`).

## القرار
1. إنشاء سجل معرفي مركزي واحد في `src/core/cognitiveFramework.ts` يضم:
   - تعريفات المهارات الست وأوزانها المؤقتة وحدود تفسيرها وروابطها مع الأنماط ودروس الأكاديمية.
   - تعريفات الأنماط الستة بوسم `isClinicalDiagnosis: false` وحدود تفسيرها التربوية.
   - سجل حالات القياس (`UNMEASURED`, `PRELIMINARY`, `MEASURED`) والعتبات التشغيلية المؤقتة (`INTERIM_FRAMEWORK_THRESHOLDS`).
   - سياسة المصطلحات المعتمدة وقائمة العبارات المحظورة (`COGNITIVE_TERMINOLOGY.prohibitedTerms`).
   - دالة فحص ذاتي نقية (`validateCognitiveFrameworkIntegrity`).
2. فصل رقم إصدار الإطار المعرفي (`COGNITIVE_FRAMEWORK_VERSION = '1.0.0'`) في `src/core/constants.ts` عن إصدار المخطط والمحتوى والمحرك وقواعد التقييم والتطبيق.
3. الحفاظ على التوافق العكسي عبر إعادة التصدير المرجعي المباشر من `scoringEngine.ts` و`patternEngine.ts` دون تعديل أي معادلات تقييم أو خوارزميات كشف، مع توجيه الخدمات (`storageService`, `legacyMigrationService`, `evidenceTrackingService`) للاستيراد مباشرة من `src/core/cognitiveFramework.ts`.
4. إزالة العبارة العصبية المتبقية من `src/engines/microGameEngine.ts:34` وحمايتها باختبار آلي يمنع عودتها.

## النتائج والمقايضات
- **الإيجابيات:** مصدر حقيقة وحيد دون أي تبعية دائرية، صفر تغييرات كاسرة للواجهات أو الاختبارات السابقة، وفحص آلي لاتساق الأوزان والمراجع واللغة غير السريرية.
- **القيود المؤقتة:** الأوزان الحالية (`1.00`) وعتبات القياس (`3` أدلة / `3` و`5` تكرارات) تبقى قواعد تشغيلية مؤقتة موسومة بـ `isClinicallyCalibrated: false` حتى تنفيذ الأوامر `07` و`09`.
- **خارج النطاق:** لم يتم تعديل `BOU-007` (`fam_04`, `phil_03`) ولا معادلات التقييم أو التوليد بالذكاء الاصطناعي.

---

## ملحق Order 05-A — استكمال المؤشرات الثلاثين والشفافية القياسية
1. تقسيم الإطار المعرفي دون تكرار مصادر الحقيقة إلى وحدات مترابطة يعيد `src/core/cognitiveFramework.ts` تصديرها:
   - `src/core/cognitiveIndicators.ts` (30 مؤشرًا + 6 مفاهيم أداء + 9 عوامل جودة + 6 قواعد تداخل).
   - `src/core/cognitiveRubrics.ts` (30 معيارًا وصفيًا مستقلًا × 6 مستويات بلا `%`).
   - `src/core/cognitiveEvidenceMatrix.ts` (مصفوفة ربط الأدلة + تدقيق الأوزان المؤقتة).
2. إضافة الحقل الاختياري `indicatorId?` على `CognitiveEvidence` دون رفع `CURRENT_DATA_SCHEMA_VERSION` (`2`).
3. إصلاح خلط `requestedAdditionalInfo` مع `requestedAssistance` في `src/services/evidenceTrackingService.ts` (`BOU-022`).
4. توثيق سلوك FIFO لحدود الاحتفاظ الأربعة (`BOU-023`)، واستمرار دمج `impulse_radar` في الدرجات التراكمية (`BOU-024`)، وتصحيح تأجيل `BOU-007` إلى الأوامر `25–29`.
