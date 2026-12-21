# الخصوصية والأمان في التحليل الدلالي (Reasoning Privacy & Security)

**الأمر:** `BOUSALAH 2.0 — Development Order 08`  
**الحالة:** **`VERIFIED ENGINEERING`** (المفاتيح والضوابط البنيوية خادم فقط؛ الحماية الشاملة والمصادقة الكاملة تظل ضمن الأمر `55` والأمر `57`).

---

## 1. عزل مفاتيح API وحماية الخادم

- يُستخدم `@google/genai` حصريًا داخل `server/reasoningProvider.ts` عبر مسار `POST /api/reasoning/analyze` في `server.ts`.
- لا تحتوي حزمة المتصفح على مفتاح `GEMINI_API_KEY` أو حزمة `@google/genai`.
- لا توجد أي واجهة لإدخال أو تعديل مفاتيح API من قبل المستخدم.

---

## 2. تقليل البيانات ورفض المعلومات الشخصية (Data Minimization)

- يتحقق `validateReasoningRequestBody` في `server/apiGuard.ts` من الطلب وفق قائمة سماح صارمة (`Strict Allowlist`).
- يرفض الخادم أي حقول زائدة أو حساسة مثل: `email`، `userName`، `userId`، أو سجل القرارات الكامل.
- تُقيد الأطوال والكميات عبر `API_LIMITS` في `src/core/constants.ts`:
  - `MIN_REASONING_TEXT_LENGTH = 1`
  - `MAX_REASONING_TEXT_LENGTH = 3000`
  - `MAX_REASONING_CONTEXT_LENGTH = 2000`
  - `MAX_REASONING_ITEM_LENGTH = 500`
  - `MAX_REASONING_ARRAY_ITEMS = 10`
  - `MAX_REASONING_ALLOWED_INDICATORS = 6`
- ترسل الواجهة عبر `buildMinimizedReasoningPayload` الحد الأدنى الضروري من السياق المعرفي فقط دون أي معرّفات شخصية.

---

## 3. موافقة المستخدم والحفظ المحلي

- يتطلب الإرسال إلى مزود التحليل الدلالي **موافقة صريحة** عبر مربع اختيار داخل `ReasoningFeedbackPanel.tsx`.
- يتوفر خيار **الحفظ المحلي فقط** (`NOT_REQUESTED` / `PENDING_ANALYSIS`) دون إرسال نص المستخدم لأي خادم خارجي.
- يحفظ النص الأصلي حرفيًا داخل `profile.reasoningAnalyses` خارج `appendWithCap` لتفادي فقدانه (`BOU-023`).

---

## 4. الحماية من حقن التعليمات (Prompt Injection Containment)

- تُكتشف الإشارات المشبوهة مسبقًا عبر `detectPromptInjectionSignals` في `src/engines/semanticReasoningEngine.ts`.
- يُغلّف نص المستخدم باعتباره **بيانات غير موثوقة** عبر `wrapUntrustedUserResponse` ويفصل عن `system_instruction`.
- يُمنع المزود من تنفيذ أي أوامر داخل النص، وتُتحقق كل المخرجات بنيويًا عبر `validateReasoningProviderOutput` قبل قبولها (رفض الحقول المجهولة، المؤشرات غير المسموحة، الاقتباسات المختلقة، والمصطلحات التشخيصية أو نصوص `HTML/XSS`).

---

## 5. حدود المعدل والتسجيل الآمن

- يشترك مسار `POST /api/reasoning/analyze` في طبقة `quotaGuard` المركزية في `server.ts` لمنع الاستهلاك المفرط.
- تقتصر سجلات الخادم على بيانات تشغيلية آمنة فقط (رمز الحالة/الخطأ ووقت المعالجة)، مع **منع تسجيل نص المستخدم أو المعلومات الشخصية أو مفاتيح API**.
- تُرسَل إعدادات `store: false` لطلب المزود لتقليل الاحتفاظ بالبيانات.

---

## 6. قيود أمنية معروفة ومفتوحة

- **المصادقة والصلاحيات (`BOU-011`):** ما يزال التحكم بالوصول مبنيًا على الجلسة المحلية بدون طبقة مصادقة خادمية متكاملة (مجدول ضمن الأمر `55`).
- **الحماية الشاملة والتدقيق الكامل:** مجدولة ضمن الأمر `57`.
