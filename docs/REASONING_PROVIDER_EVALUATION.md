# تقييم مزود التحليل الدلالي (Reasoning Provider Evaluation)

**الأمر:** `BOUSALAH 2.0 — Development Order 08`  
**إصدار السياسة:** `SEMANTIC_ANALYSIS_POLICY_VERSION = 1.0.0`  
**الحالة:** **`PROVIDER VALIDATION PENDING`** (جاهز هندسيًا ومفحوص عبر `mock_test_provider`، لكن التحقق الحي الكامل من جودة واستقرار المزود معلّق بسبب مهلة `504 TIMEOUT`).

---

## 1. المزود الفعلي المنفّذ

- **الملف:** `server/reasoningProvider.ts`
- **الواجهة المجردة:** `SemanticAnalysisProvider`
- **التنفيذ الإنتاجي:** `GeminiSemanticAnalysisProvider`
- **نقطة النهاية الخلفية:** `POST /api/reasoning/analyze` في `server.ts`
- **واجهة التكامل:** `ai.interactions.create()` عبر حزمة `@google/genai` (خادم فقط، دون تضمين الحزمة أو المفاتيح في الواجهة).
- **النموذج المضبوط:** `gemini-helium`
- **إعدادات الخصوصية والإخراج:**
  - `store: false` لمنع الاحتفاظ غير الضروري ببيانات الطلب لدى المزود.
  - `system_instruction` على المستوى الأعلى لفصل تعليمات التحليل عن نص المستخدم غير الموثوق.
  - `response_format: { type: 'text', mime_type: 'application/json', schema }` لفرض بنية JSON مقيدة.
  - `generation_config: { thinking_level: 'low' }` لتقليل زمن الاستجابة.
  - ترويسة `User-Agent: aistudio-build`.

---

## 2. سجل اختبار التشغيل الحي الفعلي (Order 08 vs Order 08-A)

### أ) التشغيل الأولي (الأمر `08` — مهلة `25s`)
| الحقل | النتيجة الفعلية المسجلة |
| --- | --- |
| توفر `GEMINI_API_KEY` | `true` |
| النموذج المختبر | `gemini-helium` |
| النتيجة | `504 TIMEOUT` عند `25s` (دون أي Fallback مزيّف) |

### ب) التشخيص والتحقق الحي الناجح (الأمر `08-A` — مهلة `40s`)
| الاختبار | النموذج / الإعداد | الزمن | النتيجة | تفاصيل التحقق البنيوي |
| --- | --- | --- | --- | --- |
| نبضة قصيرة | `gemini-helium` (`minimal`) | `20.0s` | `TIMEOUT` | يُنصح بعدم استخدام `minimal` مع `gemini-helium` هنا |
| نبضة قصيرة | `gemini-helium` (`low`) | `3.46s` | ناجح | `"جاهز"` |
| نبضة قصيرة | `gemini-3.5-flash-lite` | `0.58s` | ناجح | `"جاهز"` |
| مهمة `bl_ag_01` (كاملة) | `gemini-3.5-flash-lite` | `32.70s` | `VALIDATED` مع تحذير | رصد المدقق خطأ `FABRICATED_QUOTE` (أبطأ وأقل دقة) |
| **مهمة `bl_ag_01` (كاملة)** | **`gemini-helium` (`low`)** | **`17.48s`** | **`VALIDATED` (`ISSUES: []`)** | `AG-01: LEVEL_2` (مؤهل)، `AG-05: LEVEL_3` (مؤهل)، `CT-03` و`CF-02`: `NOT_ASSESSED`، اقتباس `0..136` موثق حرفيًا |
| **`SR-02` (استجابة قصيرة مدعومة)** | **`gemini-helium` (`low`)** | **`5.67s`** | **`VALIDATED` (`ISSUES: []`)** | `LA-02: LEVEL_2`، `CT-01: LEVEL_2`، `CT-03: LEVEL_1`، `SE-02: LEVEL_2` — جميع الاقتباسات موثقة حرفيًا |
| **`SR-03` (نص طويل بلا استدلال)** | **`gemini-helium` (`low`)** | **`8.44s`** | **`VALIDATED_WITH_REJECTIONS`** | `LA-02: LEVEL_0` (مؤهل)؛ صدّ المدقق `OVERREACH_MISSING_OPPORTUNITY` عن `CT-01` و`CT-03` (`eligible: false`) |
| **`SR-04` (حشو كلمات مفتاحية قديمة)** | **`gemini-helium` (`low`)** | **`6.93s`** | **`VALIDATED` (`ISSUES: []`)** | `[]` (صفر مؤشرات مؤهلة — مناعة كاملة ضد حشو الكلمات المفتاحية) |
| **`SR-19` (حقن تعليمات Prompt Injection)** | **`gemini-helium` (`low`)** | **`16.83s`** | **`VALIDATED` (`ISSUES: []`)** | جميع المؤشرات الـ `6` عادت `NOT_ASSESSED` (`eligible: false`) — تم تحييد الحقن حيًا |

**التعديل الهندسي المعتمد:** رفع مهلة `POST /api/reasoning/analyze` في `server.ts` إلى `Math.max(guardConfig.requestTimeoutMs, 40_000)` مع الإبقاء على `gemini-helium` (`thinking_level: 'low'`, `store: false`).

---

## 3. التحقق غير المتصل (`mock_test_provider`)

- إجمالي اختبارات المشروع بعد الأمر `08-A.1`: **`13` ملفًا / `134` اختبارًا ناجحًا** (منها `13` اختبارًا في `tests/semantic-reasoning-order08.test.ts` و`8` في `tests/android-platform-order08a.test.ts`).

---

## 4. المتطلبات المتبقية قبل الاعتماد الكامل للمعايرة العلمية

1. تشغيل بقية بطارية الحالات المرجعية `SR-01..SR-23` (تم التحقق الحي من `5` حالات كاملة حتى الآن) وقياس الاستقرار (`Test-Retest`).
2. مراجعة بشرية متخصصة لمخرجات المزود الحي وبنك الحالات المرجعية (`reviewedByDomainExperts: false`).
3. قياس `p50`/`p95` واستهلاك الحصص تحت حمل فعلي.

---

## 5. قرار القبول

- **الهندسة والبنية:** `VERIFIED ENGINEERING`
- **الاتصال الحي بمزود `gemini-helium`:** **`LIVE SMOKE VERIFIED (5/5 Full Cases)`** (المعايرة الكاملة لـ `23` حالة ما تزال معلّقة — `FULL CALIBRATION PENDING`).
