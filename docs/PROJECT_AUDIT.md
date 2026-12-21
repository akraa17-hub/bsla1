# تدقيق المشروع وخط الأساس الهندسي — بوصلة (BOUSALAH)

> تاريخ خط الأساس: 2026-12-21  
> النطاق: فحص وتوثيق فقط (دون تعديل منطق الأعمال أو البيانات أو الواجهات).

## 1. تعريف المشروع
**بوصلة | BOUSALAH** منصة ويب عربية (`RTL`) لتطوير جودة التفكير واتخاذ القرارات عبر محاكاة تفاعلية متفرعة لمواقف مهنية وأسرية ويومية واستراتيجية وفلسفية، تضم محرك تقييم يفصل بين جودة عملية القرار وجودة النتيجة، ومختبر تفكير، وأكاديمية مفاهيم، وألعابًا إدراكية مصغرة، ومولّد سيناريوهات هجينًا (`server.ts` + Gemini + بديل إجرائي).

## 2. التقنيات المستخدمة وإصداراتها الفعلية
- **بيئة التشغيل:** Node.js `v22.24.0`، npm `10.9.9`
- **الواجهة الأمامية:** React `^19.0.1`، React DOM `^19.0.1`، Motion `^12.23.24`، Lucide React `^0.546.0`
- **التنسيق:** Tailwind CSS `^4.3.3` + `@tailwindcss/vite` `^4.3.3` + Autoprefixer `^10.4.21`
- **أداة البناء:** Vite `^8.3.0` + `@vitejs/plugin-react` `^6.1.1` + `vite-plugin-pwa` `^2.0.0`
- **اللغة والأنواع:** TypeScript `^7.0.2` (`noEmit: true`)
- **الخادم:** Express `^4.21.2` + `dotenv` `^17.2.3` + `tsx` `^4.21.0`
- **الذكاء الاصطناعي:** `@google/genai` `^2.32.0` (يُستدعى من الخادم فقط)
- **الاختبارات (أُضيفت في الأمر 01):** Vitest `^5.1.2`

## 3. هيكل المجلدات
```text
/
├── index.html                  # مدخل HTML + إعدادات RTL/PWA/الثيم المسبق
├── metadata.json               # بيانات المنصة وقدرة Gemini من الخادم
├── package.json                # السكربتات والتبعيات
├── bun.lock                    # ملف قفل Bun (لا يوجد package-lock.json)
├── tsconfig.json               # إعدادات TypeScript
├── vite.config.ts              # إعدادات Vite + VitePWA
├── vitest.config.ts            # إعدادات اختبارات خط الأساس (أمر 01)
├── server.ts                   # خادم Express + نقطة توليد Gemini + وسيط Vite
├── public/                     # الأيقونات (SVG + PNG 192/512/maskable/apple-touch)
├── supabase/schema.sql         # مخطط PostgreSQL/RLS مرجعي غير متصل بالتطبيق
├── tests/                      # اختبارات خط الأساس (أمر 01)
├── docs/                       # وثائق التدقيق وسجل المشكلات والقرارات (أمر 01)
└── src/
    ├── main.tsx                # تشغيل React وتسجيل Service Worker
    ├── App.tsx                 # المنسّق الرئيسي للحالة والتبويبات والنوافذ
    ├── index.css               # متغيرات الألوان للثيمات الثلاثة وقواعد Safe Area
    ├── types/bousalah.ts       # التعريفات النوعية الكاملة
    ├── hooks/                  # useTheme.ts, usePWAInstall.ts
    ├── services/               # storageService.ts, aiGeneratorService.ts
    ├── engines/                # 6 محركات منطق أعمال
    ├── data/                   # العوالم، الأكاديمية، المختبر، والـ25 سيناريو
    └── components/             # 14 مكون واجهة مستخدم
```

## 4. جرد الملفات الرئيسية وعدد الأسطر
طريقة الاحتساب: ناتج `wc -l` للملفات المصدرية والإعدادية الأساسية (`src/**`, `server.ts`, `index.html`, `vite.config.ts`, `tsconfig.json`, `supabase/schema.sql`, `public/icon.svg`) مع استبعاد `node_modules/` و`dist/` و`dev-dist/` وملفات `tests/` و`docs/` المضافة في الأمر 01.

- **الإجمالي الأساسي قبل الأمر 01:** `20,826` سطرًا.

| المسار | الأسطر | المسؤولية |
|---|---:|---|
| `server.ts` | 1,029 | خادم Express، نقطة `/api/scenarios/generate`، تتابع نماذج Gemini، البديل الإجرائي، وسيط Vite |
| `src/App.tsx` | 582 | منسّق الواجهة، إدارة التبويبات والجلسات والملف، فتح النوافذ المنبثقة والإشعارات |
| `src/types/bousalah.ts` | 436 | جميع واجهات وأنواع البيانات (`Scenario`, `UserProfile`, `DecisionRecord`, إلخ) |
| `src/services/storageService.ts` | 338 | القراءة والكتابة في `localStorage`، دمج درجات المهارات والأنماط والألعاب |
| `src/services/aiGeneratorService.ts` | 426 | استدعاء `/api/scenarios/generate`، تطبيع المخرجات، بناء السيناريو والتحقق منه |
| `src/engines/scoringEngine.ts` | 399 | أوزان المهارات الست، تحليل التبرير النصي بالـregex، تقييم الخطوة والتقرير النهائي |
| `src/engines/decisionEngine.ts` | 332 | إنشاء الجلسة، الشروط الانتقالية، طلب المعلومات، بناء خريطة المسارات |
| `src/engines/patternEngine.ts` | 154 | توصيف الأنماط الستة، درجات الثقة، اقتراح تحدي كسر النمط |
| `src/engines/achievementEngine.ts` | 232 | مستويات XP السبعة، كتالوج الأوسمة التسعة، شروط الفتح |
| `src/engines/scenarioValidator.ts` | 203 | فحص سلامة شجرة القرار (العقد، الوصول، الحلقات، النهايات) |
| `src/engines/microGameEngine.ts` | 412 | كتالوج وبنك الألعاب المصغرة الثلاث، توصيات الإحماء والعلاج، ملخص القياسات |
| `src/components/GameplayView.tsx` | 968 | واجهة تنفيذ المحاكاة، المؤقت، التقرير النهائي، خريطة الفروع |
| `src/components/CognitiveMicroGamesModal.tsx` | 897 | تشغيل الألعاب الثلاث + Canvas رادار + الثلاثية اليومية |
| `src/components/ObservatoryAndProfileView.tsx` | 710 | مرصد التطور، المستويات والأوسمة، الملف الشخصي، فحص المحرك، المظهر |
| `src/components/AdaptiveGeneratorModal.tsx` | 709 | واجهة التوليد التكيّفي ومعضلات الواقع وأرشيف السيناريوهات المولّدة |
| `src/components/JourneyAndLibraryView.tsx` | 602 | استعراض العوالم الخمسة والمكتبة والبحث والتصفية |
| `src/components/DashboardView.tsx` | 470 | لوحة القيادة، تحدي كسر النمط، الثلاثية اليومية، أولويات المهارات |
| `src/components/ThinkingLabView.tsx` | 414 | تمارين مختبر التفكير الـ10 + وسام التقدم المعرفي |
| `src/components/LandingAndOnboarding.tsx` | 385 | الصفحة التعريفية، نموذج بيانات محلي باسم `auth`، وضبط التفضيلات |
| `src/components/AcademyView.tsx` | 231 | عرض دروس الأكاديمية الـ14 وسؤال التحقق |
| `src/components/PWAInstallButton.tsx` | 179 | زر وإرشادات التثبيت على أندرويد/iOS |
| `src/components/ThemeSwitcher.tsx` | 103 | مبدّل المظهر (داكن/أبيض/رمادي) |
| `src/components/Navbar.tsx` | 95 | الشريط العلوي لسطح المكتب والهاتف |
| `src/components/AndroidBottomNav.tsx` | 65 | شريط التنقل السفلي للهاتف بمساحة آمنة |
| `src/components/OfflineIndicator.tsx` | 16 | شريط التنبيه عند انقطاع الاتصال |
| `src/hooks/useTheme.ts` | 113 | إدارة وحفظ الثيم وتحديث `theme-color` |
| `src/hooks/usePWAInstall.ts` | 83 | التقاط `beforeinstallprompt` وحالة الاتصال |
| `src/data/worlds.ts` | 99 | بيانات العوالم الخمسة |
| `src/data/academyData.ts` | 588 | 14 درسًا أكاديميًا |
| `src/data/thinkingLabData.ts` | 442 | 10 تدريبات معرفية |
| `src/data/scenarios/*` | 8,161 | 25 سيناريو موزعة على 5 ملفات + `scenarioBuilder.ts` + `index.ts` |
| `supabase/schema.sql` | 307 | مخطط SQL مرجعي غير متصل |

## 5. المحركات والخدمات والعلاقات وتدفق البيانات
- **مصدر الحقيقة للحالة:** حالة React داخل `src/App.tsx` (`profile`, `sessions`, `generatedScenarios`) متزامنة يدويًا مع `localStorage` عبر `src/services/storageService.ts`. لا يوجد Context/Redux/Zustand.
- **مسار المحاكاة:** `App` → `decisionEngine.createScenarioSession` → `GameplayView` → `decisionEngine.submitNodeDecision` → `scoringEngine.evaluateDecisionStep` → `scoringEngine.generateFinalAnalysisReport` → `storageService.recordCompletedScenarioImpact` → `achievementEngine.evaluateNewAchievements` → `localStorage`.
- **مسار الألعاب المصغرة:** `App` → `CognitiveMicroGamesModal` (يحتوي منطق الحساب داخل المكون) → `storageService.recordMicroGameResult` → `achievementEngine` → `localStorage`.
- **مسار التوليد الذكي:** `AdaptiveGeneratorModal` → `microGameEngine.buildBehavioralTelemetryBrief` → `aiGeneratorService.generateIntelligentScenario` → `POST /api/scenarios/generate` (`server.ts`: Gemini multi-model cascade أو `synthesizeProceduralBlueprint`) → `normalizeBlueprint` → `buildScenarioFromBlueprint` → `scenarioValidator.validateScenarioTree` → `storageService.saveGeneratedScenario`.
- **مخطط الاعتماديات التفصيلي (Mermaid):** موثق في `docs/DATA_INTEGRITY_AUDIT.md` (القسم 4).

## 6. آلية الاتصال بالذكاء الاصطناعي
- يتم الاتصال من `server.ts` عبر `@google/genai` بمفتاح `process.env.GEMINI_API_KEY`.
- التتابع النموذجي: `gemini-3.8-flash` → `gemini-flash-latest` → `gemini-3.1-flash-lite` (محاولتان لكل نموذج مع تأخير `900ms` عند أخطاء `503`/`429`).
- عند فشل جميع النماذج أو غياب المفتاح، يعود الخادم إلى `synthesizeProceduralBlueprint` ويُرجع `{ blueprint }` **بصمت دون إشارة للمصدر**.
- يستخدم الخادم `responseMimeType: 'application/json'` و`responseSchema`.

## 7. حالة التكامل مع Supabase
- يوجد ملف واحد: `supabase/schema.sql` يحتوي 18 جدولًا وسياسات RLS لـ9 جداول بيانات مستخدم.
- **غير مرتبط فعليًا بالتطبيق:** لا توجد حزمة `@supabase/supabase-js` في `package.json`، ولا عميل Supabase، ولا مصادقة حقيقية، ولا مزامنة.
- كما لا يغطي المخطط جداول: `behavioral_telemetry` / `micro_game_results`، `generated_scenarios`، و`xp_ledger`.

## 8. حالة PWA
- `vite-plugin-pwa` مهيأ في `vite.config.ts` مع `registerType: 'autoUpdate'`، `devOptions: { enabled: true }`، و`navigateFallbackDenylist: [/^\/api\//]`.
- `dist/manifest.webmanifest` و`dist/sw.js` يتم توليده أثناء `vite build`.
- الأيقونات متوفرة في `public/`: `icon.svg`, `apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`.
- **ملاحظة تطويرية:** في `server.ts` (وضع الوسيط مع Vite 8)، يتم تعطيل `hmr: false` و`ws: false` وترقيع `/@vite/client` لتفادي أخطاء WebSocket على المنفذ `24678` وخطأ `send of undefined` من `vite-plugin-pwa` في بيئة المعاينة.

## 9. حالة الوظائف
- **مكتملة وظيفيًا (مع ملاحظات جودة موثقة في `ISSUE_REGISTER.md`):**
  - المحاكاة التفاعلية للـ25 سيناريو (مسارات متفرعة، طلب معلومات إضافية، تبرير كتابي، مؤقت عند اللزوم، تقرير نهائي، خريطة الفروع).
  - الفحص الهيكلي لأشجار القرار (`scenarioValidator.ts`).
  - العوالم الخمسة ومكتبة البحث والتصفية.
  - الأكاديمية (14 درسًا) ومختبر التفكير (10 تدريبات).
  - نظام المظهر الثلاثي (`dark` / `light` / `gray`).
  - واجهة أندرويد السفلية + تثبيت PWA + شريط انقطاع الاتصال.
- **مكتملة جزئيًا:**
  - التوليد الذكي للمواقف (يعمل لكن بدون شفافية مصدر التوليد، وبدون تحقق صارم من المدخلات، وبمصادقة غائبة).
  - الألعاب الإدراكية المصغرة (تعمل لكن بنك المحتوى محدود، ومنطق التقييم مدمج داخل المكون بدل المحرك، والتخزين يزرع قياسات أولية افتراضية).
  - مرصد التطور والأوسمة (يعرض بيانات مصطنعة للمستخدم الجديد وبعض الشروط لا تطابق الأوصاف).
  - التقييم التحليلي للتبرير النصي (مطابقة regex بسيطة فقط دون توضيح حدودها للمستخدم).
  - التحقق من المراجع بين السيناريوهات والدروس (3 مراجع مكسورة).
- **غير مرتبطة فعليًا / شكلية:**
  - تكامل Supabase وقاعدة البيانات (`supabase/schema.sql`).
  - المصادقة والحسابات (`LandingAndOnboarding.tsx` يعرض تبويب `auth` لكنه يحفظ محليًا في `localStorage` فقط دون كلمة مرور أو تحقق).
  - حقل التأمل داخل التمرين المصغر في `AcademyView.tsx` (يُمسح عند تبديل الدرس ولا يُحفظ).
  - إشعارات/مؤشرات الأداء المستندة لأدلة تاريخية فعلية عند عدم وجود جلسات.
