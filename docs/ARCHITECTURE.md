# المعمارية الهندسية لمنصة بوصلة (BOUSALAH 2.0)

> تاريخ التحديث: 2026-12-21  
> النطاق: الأمر التطويري **02 — إعادة التنظيم المعماري التدريجي وتأسيس النواة (Incremental Architecture Refactoring & Core Foundation)**  
> ملاحظة: هذا المستند يوثّق البنية الفعلية المنفذة حاليًا، مع الحفاظ التام على `React 19` و`TypeScript` و`Vite` و`Express` والوظائف القائمة.

---

## 1. المقارنة المعمارية (قبل / بعد الأمر 02)

| المحور | قبل الأمر 02 | بعد الأمر 02 |
|---|---|---|
| الثوابت والعقود والأنواع | مكررة جزئيًا بين `aiGeneratorService.ts` و`storageService.ts` و`useTheme.ts` | نواة موحدة في `src/core/` (`constants.ts`, `apiContracts.ts`, `errors.ts`, `types.ts`) |
| طبقة التخزين | استدعاءات `localStorage` مباشرة داخل `storageService.ts` مع ابتلاع الأخطاء بصمت | تجريد عبر `UserDataRepository` ومحول `LocalStorageUserDataRepository` يرمي `StorageError` مع حفظ المفاتيح القديمة |
| منطق الألعاب المصغرة | دالة `finalizeGameResult` ومعادلات الدرجات والتشخيص داخل `CognitiveMicroGamesModal.tsx` | دالة نقية `evaluateMicroGameResult` في `src/engines/microGameEngine.ts` قابلة للاختبار خارج React |
| إدارة حالة التطبيق | مجمّعة بالكامل داخل `src/App.tsx` (583 سطرًا) | مفصولة في `src/hooks/useUserWorkspace.ts` مع بقاء `App.tsx` للتوجيه والواجهات |
| معالجة الأخطاء | غياب `ErrorBoundary` وغياب تصنيف موحد للأخطاء | تصنيف موحد (`AppError` وفروعه) + `sanitizeErrorMessage` + `ErrorBoundary` عربي متوافق مع الثيمات الثلاثة |
| حماية API التوليد (`BOU-011`) | `express.json({ limit: '2mb' })` دون تحقق مخطط أو Rate Limit أو سقف يومي أو مهلة | وحدة `server/apiGuard.ts` بحد `64kb`، تحقق Allowlist صارم، Rate Limit بنافذة منزلقة، سقف يومي، مهلة `25s`، وسجلات خالية من PII |
| حوكمة المراجع (`BOU-007`) | لا توجد دالة تمنع المراجع المكسورة الجديدة | إضافة `validateScenarioLessonReferences` في `scenarioValidator.ts` واختبار يرصد المراجع الثلاثة القديمة |

---

## 2. مسؤوليات الطبقات وقواعد الاعتماد

```mermaid
flowchart TD
  UI["طبقة الواجهات (src/components + src/App.tsx)"]
  HOOKS["طبقة تنسيق الحالة (src/hooks/useUserWorkspace.ts, useTheme.ts)"]
  SERVICES["طبقة الخدمات (src/services/storageService.ts, aiGeneratorService.ts)"]
  ENGINES["المحركات المعرفية النقية (src/engines/*.ts)"]
  REPOS["طبقة المستودعات (src/repositories/*.ts)"]
  CORE["النواة المشتركة (src/core/*.ts)"]
  DATA["محتوى السيناريوهات والأكاديمية (src/data/*)"]
  SERVER["خادم Express والحارس الأمني (server.ts + server/apiGuard.ts)"]

  UI --> HOOKS
  UI --> ENGINES
  UI --> DATA
  UI --> CORE
  HOOKS --> SERVICES
  HOOKS --> ENGINES
  HOOKS --> DATA
  SERVICES --> REPOS
  SERVICES --> ENGINES
  SERVICES --> CORE
  REPOS --> CORE
  ENGINES --> CORE
  SERVER --> CORE
  SERVICES -. "HTTP POST /api/scenarios/generate" .-> SERVER
```

### قواعد الاعتماد الصارمة (مُختبرة آليًا في `tests/architecture-and-repository.test.ts`)
1. **المحركات (`src/engines/*`) نقية 100%**: يُمنع استيراد `react` أو `react-dom` أو `@google/genai` أو `localStorage` أو `window.` أو `document.` أو `src/components/*`.
2. **لا توجد اعتمادات دائرية**: يتم فحص عدم وجود أي دورة اعتماد بين `src/core` و`src/engines` و`src/repositories` و`src/services`.
3. **النواة (`src/core/*`) لا تعتمد على أي طبقة أعلى**.
4. **الوصول إلى `localStorage` للبيانات التشغيلية يمر عبر `UserDataRepository`** (باستثناء تفضيل الثيم البسيط في `useTheme.ts` الذي يستخدم ثابت `STORAGE_KEYS.THEME` من النواة).

---

## 3. هيكل المجلدات الفعلي

```text
/
├── server.ts                          # خادم Express + تكامل Gemini + وسيط Vite 8 للتطوير
├── server/
│   └── apiGuard.ts                    # تحقق Allowlist، Rate Limiter، سقف يومي، timeout، سجلات آمنة
├── src/
│   ├── main.tsx                       # نقطة الدخول + تسجيل PWA + ErrorBoundary
│   ├── App.tsx                        # غلاف التنقل والتبويبات والنوافذ المنبثقة
│   ├── index.css                      # نظام التصميم والثيمات الثلاثة (dark / light / gray)
│   ├── core/
│   │   ├── constants.ts               # القيم المعتمدة، STORAGE_KEYS القديمة، API_LIMITS
│   │   ├── apiContracts.ts            # عقود الطلب والاستجابة بين العميل والخادم
│   │   ├── errors.ts                  # تصنيف AppError + إخفاء الأسرار sanitizeErrorMessage
│   │   └── types.ts                   # نقطة إعادة تصدير موحدة لـ src/types/bousalah.ts
│   ├── types/
│   │   └── bousalah.ts                # التعريفات الكاملة لنماذج البيانات
│   ├── repositories/
│   │   ├── userDataRepository.ts      # واجهة UserDataRepository
│   │   └── localStorageUserDataRepository.ts # محول localStorage يرمي StorageError
│   ├── services/
│   │   ├── storageService.ts          # تنسيق الحفظ/القراءة وتحديث أثر السيناريو والألعاب
│   │   └── aiGeneratorService.ts      # اتصال /api/scenarios/generate وتطبيع السيناريو المولّد
│   ├── engines/
│   │   ├── decisionEngine.ts          # إدارة جلسة القرار والانتقالات
│   │   ├── scoringEngine.ts           # تقييم جودة القرار والنتيجة والمهارات
│   │   ├── patternEngine.ts           # تحليل الأنماط المتكررة
│   │   ├── achievementEngine.ts       # حساب المستويات والأوسمة
│   │   ├── microGameEngine.ts         # توصيات الألعاب + evaluateMicroGameResult النقية
│   │   └── scenarioValidator.ts       # فحص شجرة السيناريو + validateScenarioLessonReferences
│   ├── hooks/
│   │   ├── useUserWorkspace.ts        # حالة الملف الشخصي والجلسات والسيناريوهات المولّدة والإشعارات
│   │   └── useTheme.ts                # إدارة الثيمات الثلاثة (dark / light / gray)
│   ├── data/                          # السيناريوهات الـ25 ودروس الأكاديمية الـ14 وتمارين المختبر الـ10
│   └── components/                    # مكونات الواجهة بما فيها ErrorBoundary وCognitiveMicroGamesModal
├── tests/
│   ├── content-integrity.test.ts      # اختبارات سلامة المحتوى (الأمر 01)
│   ├── engines-baseline.test.ts       # اختبارات خط الأساس للمحركات (الأمر 01)
│   ├── api-security-and-errors.test.ts # اختبارات الحارس الأمني والأخطاء والخدمة المحاكاة (الأمر 02)
│   └── architecture-and-repository.test.ts # اختبارات حدود الطبقات والمستودع والألعاب والمراجع (الأمر 02)
├── docs/                              # التوثيق الهندسي وسجلات القرارات (ADR)
└── .backups/                          # نسخة مرجعية محلية مضغوطة (مستبعدة من Git والأسرار)
```

---

## 4. تدفق البيانات والتفاعل مع الذكاء الاصطناعي

```mermaid
sequenceDiagram
  participant U as المستخدم
  participant UI as واجهة React (AdaptiveGeneratorModal)
  participant SVC as aiGeneratorService.ts
  participant GUARD as server/apiGuard.ts
  participant API as server.ts (/api/scenarios/generate)
  participant AI as Gemini Cascade / Procedural Synthesizer

  U->>UI: طلب توليد سيناريو تكيّفي أو واقعي
  UI->>SVC: generateIntelligentScenario(request)
  SVC->>API: POST /api/scenarios/generate (limit 64kb)
  API->>GUARD: validateGenerationRequestBody + checkAndConsume
  alt مدخلات غير صالحة
    GUARD-->>API: ok: false
    API-->>SVC: 400 VALIDATION_ERROR
    SVC-->>UI: AiServiceError
  else تجاوز المعدل أو السقف اليومي
    GUARD-->>API: allowed: false
    API-->>SVC: 429 RATE_LIMITED (+ Retry-After)
    SVC-->>UI: AiServiceError
  else طلب صالح
    API->>AI: withTimeout(generateWithModelCascade, 25s)
    AI-->>API: blueprint (أو بديل إجرائي)
    API-->>SVC: 200 { blueprint }
    SVC-->>UI: Scenario مُطبّع ومفحوص بشجرة القرار
  end
```

---

## 5. آلية إدارة الأخطاء وحدودها
- **تصنيف الأخطاء (`src/core/errors.ts`)**: `ValidationError` (400)، `StorageError` (500)، `NetworkError` (503)، `AiServiceError` (502/HTTP)، `UnexpectedError` (500).
- **تنقية الرسائل**: `sanitizeErrorMessage` تزيل أي أنماط مفاتيح أو `Bearer` وتقتطع الطول قبل التسجيل أو العرض.
- **حدود `ErrorBoundary`**: يلتقط فقط أخطاء العرض ودورة حياة مكونات React، ويعرض شاشة عربية تحفظ بيانات المستخدم وتتيح «إعادة المحاولة». **لا** يلتقط أخطاء `async/await` أو معالجات الأحداث؛ وتُعالج تلك عبر `AppError` وإشعار `toastMessage`.
- **الاحتواء الأمني (`BOU-011`)**: تحديد معدل الطلبات والسقف اليومي يقلل مخاطر الإساءة واستنزاف الحصة، لكنه **ليس بديلًا عن المصادقة الفعلية للمستخدمين** في بيئة إنتاج متعددة المستخدمين.

---

## 6. دليل إضافة وحدة أو ميزة جديدة بأمان
1. **أنواع وثوابت مشتركة**: أضفها في `src/core/` (مع إعادة تصدير من `types.ts` دون تكرار).
2. **منطق معرفي أو حسابي**: اكتبه كدالة نقية في `src/engines/` دون أي اعتماد على React أو التخزين أو الشبكة.
3. **حفظ بيانات**: أضف العملية في `UserDataRepository` ومحولها `LocalStorageUserDataRepository`، ثم استدعها عبر `storageService.ts`.
4. **تنسيق حالة**: أضف المعالج في `src/hooks/useUserWorkspace.ts` ومرّره للمكون المعني.
5. **نقطة API جديدة**: استخدم `server/apiGuard.ts` (أو نفس نمط Allowlist + Rate Limit + timeout + safe logging).
6. **اختبارات**: أضف اختبار Vitest قبل الدمج وشغّل `npm test` و`npm run lint` و`npm run build`.
