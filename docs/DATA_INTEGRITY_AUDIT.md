# تدقيق سلامة البيانات والاعتماديات بين المحركات — بوصلة (BOUSALAH)

> تاريخ خط الأساس: 2026-12-21  
> النطاق: حصر جميع البيانات الوهمية والقيم الثابتة وخريطة الاعتماديات وتدقيق الأمان دون تعديل الشفرة.

## 1. جرد البيانات الوهمية (Fabricated / Seeded Data)

| المجال | المصدر (ملف:سطر) | القيمة الحالية | المكونات المعتمدة عليها | التصنيف |
|---|---|---|---|---|
| اسم المستخدم الافتراضي | `storageService.ts:22` | `'أكرم المنصور'` | `DashboardView`, `LandingAndOnboarding`, `ObservatoryAndProfileView` | بيانات وهمية |
| البريد الافتراضي | `storageService.ts:23` | `'akram@bousalah.io'` | `LandingAndOnboarding` | بيانات وهمية |
| الدور الافتراضي | `storageService.ts:29` | `'قائد مشاريع استراتيجية'` | `DashboardView`, `ObservatoryAndProfileView`, `LandingAndOnboarding` | بيانات وهمية |
| نقاط XP الابتدائية | `storageService.ts:41` / `335` | `220` (افتراضي) / `100` (بعد التصفير) | `DashboardView`, `ObservatoryAndProfileView`, `ThinkingLabView`, `achievementEngine` | بيانات وهمية |
| المستوى الابتدائي | `storageService.ts:42-43` | `level: 2`, `'المستكشف'` | `DashboardView`, `AdaptiveGeneratorModal` | بيانات وهمية |
| أيام الاستمرارية | `storageService.ts:44` | `streakDays: 4` | `DashboardView` | بيانات وهمية |
| الدروس المكتملة | `storageService.ts:47` | `['acad_first_principles']` | `AcademyView`, `DashboardView`, `achievementEngine` | بيانات وهمية |
| درجات المهارات الابتدائية | `storageService.ts:50-57` | `74, 72, 70, 68, 75, 71` | `DashboardView`, `ObservatoryAndProfileView`, `JourneyAndLibraryView`, `AdaptiveGeneratorModal` | بيانات وهمية |
| عدادات أنماط التفكير | `storageService.ts:59-66` | `rushed_closure: 2`, `risk_aversion: 1`, `stakeholder_blindness: 1`, `sunk_cost_rigidity: 1`, `short_termism: 1` | `patternEngine`, `DashboardView`, `ObservatoryAndProfileView`, `AdaptiveGeneratorModal` | بيانات وهمية |
| خط الأساس للألعاب المصغرة | `storageService.ts:219-223` | `avgReactionTimeMs: 1450`, `impulseControlScore: 72`, `workingMemoryScore: 74`, `analyticalFilterScore: 73` | `DashboardView`, `AdaptiveGeneratorModal`, `microGameEngine.buildBehavioralTelemetryBrief` | بيانات وهمية |
| افتراضي المهارات في التقييم | `scoringEngine.ts:275-282, 287` | `70` لكل مهارة عند غياب قرارات | `GameplayView`, `storageService.recordCompletedScenarioImpact` | قيمة تعويضية تخفي غياب الدليل |
| افتراضي `prev` / `curr` عند الدمج | `storageService.ts:168-169, 258` | `70` | `cumulativeSkillScores` | قيمة تعويضية تخفي غياب الدليل |
| نمط افتراضي للمستخدم الجديد | `patternEngine.ts:135-153` | `rushed_closure`, `occurrences: 1`, `'مؤشر أولي'` | `DashboardView`, `AdaptiveGeneratorModal` | بيانات وهمية |
| تقدير XP للألعاب القديمة | `ThinkingLabView.tsx:82` | `* 28` لكل لعبة أقدم من آخر 12 | `ThinkingLabView` (وسام التقدم) | تقدير غير دقيق |
| تقدير XP لتدريبات المختبر | `ThinkingLabView.tsx:86` | `completedLabDrillsCount * 30` (يتجاهل أن الإجابة غير المثلى = `15 XP`) | `ThinkingLabView` (وسام التقدم) | تقدير غير دقيق |
| مكافأة الثلاثية اليومية | `ThinkingLabView.tsx:85` و`App.tsx:190` | `* 45` ورسالة ثابتة `(+120 XP)` | `ThinkingLabView`, إشعار Toast | قيمة ثابتة متكررة |

## 2. جرد القيم الثابتة داخل الواجهات (تمييز المشروعة عن غير المشروعة)

### أ. قيم ثابتة **غير مناسبة** (تمثل بيانات ديناميكية — مخالفة مبدأ 11)
| الملف والسطر | النص/القيمة الثابتة | القيمة الديناميكية المطلوبة |
|---|---|---|
| `ObservatoryAndProfileView.tsx:214` | `/ 5` | `/ ${WORLDS_DATA.length}` |
| `ObservatoryAndProfileView.tsx:661` | `فحص سلامة أشجار القرار الـ25 (100% صالحة)` | اشتقاق من `validationSummary.results.length` و`allValid` |
| `ObservatoryAndProfileView.tsx:665` | `PASSED (25/25)` | اشتقاق من عدد الأشجار السليمة / الإجمالي |
| `JourneyAndLibraryView.tsx:108` | `جميع الحالات الـ25` | `جميع الحالات (${scenarios.length})` |
| `JourneyAndLibraryView.tsx:333` | `ابحث في 25 سيناريو...` | `ابحث في ${scenarios.length} سيناريو...` |
| `DashboardView.tsx:456` | `مكتبة السيناريوهات الـ25 الكاملة` | `scenarios.length` |
| `ThinkingLabView.tsx:41` | `'جميع التدريبات (10)'` | `THINKING_LAB_EXERCISES.length` |
| `LandingAndOnboarding.tsx:82` | `5 عوالم تفاعلية · 25 محاكاة متفرعة` | ديناميكي من `WORLDS_DATA` و`ALL_SCENARIOS` |

### ب. ثوابت برمجية **مشروعة** (إعدادات نظام/قواعد محتوى)
- أوزان المهارات المعرفية الست (`0.20, 0.20, 0.15, 0.20, 0.15, 0.10` ومجموعها `1.00`) في `scoringEngine.ts`.
- عتبات مستويات التحفيز `BOUSALAH_LEVELS` في `achievementEngine.ts`.
- عتبات تصنيف ثقة الأنماط (`3` = متكرر، `5` = مستقر نسبيًا) في `patternEngine.ts`.
- سقف نقاط التبرير الكتابي الإضافية (`Math.min(10, bonusPoints)`) في `scoringEngine.ts`.
- مفاتيح `localStorage` في `storageService.ts` و`useTheme.ts`.
- قوائم الألعاب المستهدفة في `CognitiveMicroGamesModal.tsx` (`DAILY_TRIAD_SEQUENCE`).
- ألوان الثيمات الثلاثة في `src/index.css` و`useTheme.ts`.

## 3. مراجعة مصادر التحديث (Single Source of Truth Audit)

| المؤشر | أين يُنشأ | أين يُعدّل | هل توجد أكثر من دالة مسؤولة؟ |
|---|---|---|---|
| **درجات المهارات** (`cumulativeSkillScores`) | `storageService.createDefaultProfile` | (1) `storageService.recordCompletedScenarioImpact` (EMA `0.65/0.35`) <br>(2) `storageService.recordMicroGameResult` (EMA `0.80/0.20`) | **نعم** — دالتان تدمجان بمعاملين مختلفين وبلا فصل بين إتقان القرار ونتيجة اللعبة السريعة. |
| **نقاط XP** | `storageService.createDefaultProfile` (`220`) / `resetAllUserData` (`100`) | (1) `storageService.saveProfile` (مكافآت الأوسمة) <br>(2) `recordCompletedScenarioImpact` <br>(3) `recordMicroGameResult` <br>(4) `App.handleCompleteExercise` <br>(5) `App.handleCompleteLesson` | **نعم** — 5 مسارات دون دفتر `xpLedger` موحد. |
| **مستوى المستخدم** (`level`) | `createDefaultProfile` (`2`) | `achievementEngine.resolveLevelFromXp` (يُستدعى داخل `saveProfile` وداخل الواجهات) | مصدر الدالة واحد، لكن **يُعرض** خطأً كمستوى معرفي لا كمستوى نشاط. |
| **صعوبة التدريب** | تفضيل المستخدم في `LandingAndOnboarding` | `AdaptiveGeneratorModal.tsx:84` (`profile.level + 1`)، أو اختيار يدوي (1–5) | **نعم** — تعتمد الصعوبة التلقائية على `XP` لا على الإتقان الفعلي. |
| **عدادات الأنماط** (`patternCounts`) | `createDefaultProfile` (قيم غير صفرية!) | (1) `recordCompletedScenarioImpact` (+1 لكل قرار يحمل `patternSignal`) <br>(2) `recordMicroGameResult` (+1 إذا الاندفاع ≥50، أو -1 إذا الدرجة ≥80) | **نعم** — تخلط إشارات السيناريوهات بنتائج الألعاب المصغرة، وتطرح دون حد زمني. |
| **الإنجازات** | `ACHIEVEMENTS_CATALOG` | `achievementEngine.evaluateNewAchievements` داخل `storageService.saveProfile` | دالة واحدة، لكن شروطها بها عدم تطابق مع النصوص (`BOU-006`). |
| **نتائج المحاكاة** | `decisionEngine.createScenarioSession` | `decisionEngine.submitNodeDecision` → `storageService.saveUserSession` → `recordCompletedScenarioImpact` | مسار واضح، لكنه محصور في `localStorage`. |

**الاعتماد غير المناسب بين التحفيز والقياس المعرفي:**
- `XP` → `profile.level` → `AdaptiveGeneratorModal` (تحديد صعوبة السيناريو) و`DashboardView` (تسميته «المستوى المعرفي»).
- `microGameEngine` (ألعاب سرعة 35 ثانية) → تُدمج مباشرة في `cumulativeSkillScores` و`patternCounts` جنبًا إلى جنب مع قرارات السيناريوهات المعقدة.

## 4. مخطط الاعتماديات وتدفق البيانات (Mermaid)

```mermaid
flowchart TD
    UI_Dash["DashboardView"] --> PE["patternEngine"]
    UI_Dash --> AE["achievementEngine (XP Levels)"]
    UI_Dash --> SE["scoringEngine"]
    UI_Play["GameplayView"] --> DE["decisionEngine"]
    DE --> SE
    UI_Lab["ThinkingLabView"] --> App["App.tsx (State Hub)"]
    UI_Acad["AcademyView"] --> App
    UI_MG["CognitiveMicroGamesModal<br/>(يحتوي منطق التقييم بداخله)"] --> MGE["microGameEngine"]
    UI_Gen["AdaptiveGeneratorModal"] --> MGE
    UI_Gen --> PE
    UI_Gen --> AIGen["aiGeneratorService"]
    AIGen --> API["server.ts /api/scenarios/generate"]
    API --> Gemini["Gemini Multi-Model Cascade"]
    API --> Fallback["synthesizeProceduralBlueprint (صامت)"]
    AIGen --> Builder["scenarioBuilder"]
    AIGen --> Validator["scenarioValidator"]
    App --> Store["storageService (localStorage)"]
    Store --> AE
    Store -. "خلط: ألعاب + قرارات" .-> Skills["cumulativeSkillScores"]
    Store -. "خلط: 5 مسارات" .-> XP["xp & level"]
    AE -. "اعتماد خاطئ: XP -> صعوبة" .-> UI_Gen
    SB["supabase/schema.sql (غير متصل)"]
```

## 5. مراجعة الأمان المعمّقة

| البند | الحالة الحالية | التقييم / المخاطرة |
|---|---|---|
| حماية `GEMINI_API_KEY` | محصور في `server.ts` (`process.env.GEMINI_API_KEY`)، ولم يُعثر عليه في `dist/` | جيد في الوقت الحالي، ويعتمد على سلامة إعداد متغيرات البيئة في الاستضافة. |
| متغيرات البيئة | `.env.example` يحتوي فقط placeholders (`GEMINI_API_KEY`, `APP_URL`) دون أسرار | سليم. |
| CORS | غير مهيأ صراحة في `server.ts` (نفس الأصل `same-origin` افتراضيًا) | منخفضة حاليًا؛ يجب تقييده صراحة عند فصل الواجهة عن الخادم. |
| التحقق من المدخلات | `express.json({ limit: '2mb' })` دون تحقق أنواع/أطوال أو قوائم بيضاء على `req.body` | **حرجة (BOU-011)** — يسمح بحمولات كبيرة أو حقن تعليمات (Prompt Injection). |
| التحقق من المخرجات | تطبيع كامل عبر `normalizeBlueprint` و`validateScenarioTree` | جيد هيكليًا، لكن لا يكشف مصدر التوليد للمستخدم (`BOU-008`). |
| المصادقة وتفويض الوصول | **لا توجد** على `/api/scenarios/generate`؛ وتبويب `auth` محلي شكلي | **حرجة (BOU-011)** عند أي نشر عام متعدد المستخدمين. |
| تحديد معدل الطلبات (Rate Limit) | **غير موجود** | **حرجة (BOU-011)** — خطر استنزاف حصة Gemini. |
| حدود استهلاك AI | محاولتان × 3 نماذج لكل طلب (حتى 6 استدعاءات للطلب الواحد) دون سقف يومي | **عالية** ضمن `BOU-011`. |
| تسجيل الأخطاء | `console.warn` يطبع أول 140 حرفًا من رسالة خطأ النموذج فقط، ولا يوجد logger منظم | مقبول مبدئيًا، مع ضرورة التأكد من عدم تسريب بيانات مستخدم مستقبلاً. |
| حماية XSS / eval | لا توجد أي استخدامات لـ`dangerouslySetInnerHTML` أو `innerHTML` أو `eval` أو `new Function` | سليم حاليًا. |
| حماية البيانات الشخصية و`localStorage` | الاسم والبريد ووصف المعضلات الحقيقية محفوظة بنص واضح في `localStorage` | متوسطة/منخفضة (`BOU-019`). |
| سياسات Supabase RLS | RLS مفعّل لـ9 جداول بيانات مستخدم، وغير مفعّل لجداول المحتوى الـ9، والمخطط غير متصل | موثقة (`BOU-014`). |
| مخاطر Service Worker Cache | `navigateFallbackDenylist: [/^\/api\//]` يمنع تخزين طلبات `/api/` في الكاش | جيد؛ يمنع تخزين استجابات التوليد الذكي. يجب مراقبة تحديثات `google-fonts-cache` عند النشر. |
| فحص التبعيات (`npm audit`) | فشل بـ`ENOLOCK` لعدم وجود `package-lock.json` (يوجد `bun.lock`) | **لم يُتحقق** (`BOU-017`). |

---

## 6. ملخص معالجة الأمر 03 (تحديث ما بعد التنفيذ — VERIFIED)

> تاريخ التحقق: 2026-12-21  
> نقطة الاستعادة السابقة: `.backups/bousalah-baseline-order02.tar.gz` (إضافة إلى `order01`).

### أ. أبرز التحولات قبل/بعد
| المؤشر / السلوك | قبل الأمر 03 | بعد الأمر 03 |
|---|---|---|
| ملف المستخدم الجديد (`createDefaultProfile`) | `'أكرم المنصور'`, `xp: 220`, `streak: 4`, مهارات `68–75`, أنماط غير صفرية | حقول هوية فارغة، `xp: 0`, `streak: 0`, `lastActiveDate: null`, مهارات `null`, أنماط `0`, `cognitiveAssessmentStatus: 'UNMEASURED'` |
| إعادة التصفير (`resetAllUserData`) | `xp: 100` وبيانات وهمية | `xp: 0` وتصفير كامل بدون `lastActiveDate` |
| فتح التطبيق / حفظ بلا نشاط | `saveProfile` يختم `lastActiveDate` بتاريخ اليوم | لا يُحدَّث `lastActiveDate` إلا عند نشاط فعلي (`markActivity: true`) |
| تقييم مهارة بلا دليل | `70%` افتراضية وخلط `prev \|\| 70` | `null` («غير مقاس») مع تمييز صريح عن الدرجة الصفرية الحقيقية `0` |
| أول قياس فعلي لمهارة | مزج `70 * 0.65 + curr * 0.35` | تسجيل القراءة الفعلية مباشرة ثم `EMA` في القراءات اللاحقة فقط |
| أول لعبة مصغرة | بذور `1450ms / 72 / 74 / 73` وقيم `78 / 15 / 76` لمؤشرات غير مقاسة | تسجيل المؤشر المقاس فقط، وإبقاء غير المقاس `null` (`avgReactionTimeMs: null` عند غياب أزمنة) |
| تحدي كسر النمط بلا أدلة | اختلاق `rushed_closure` مع `occurrences: 1` | `targetPattern: null`, `isDiagnostic: false`, رسالة صريحة «لا تتوفر أدلة كافية...» |
| حساب الصعوبة في `AdaptiveGeneratorModal` | `profile.level + 1` (مشتق من `XP`) | `profile.preferences.preferredDifficulty \|\| 3` (اختيار المستخدم الصريح) |
| نموذج التهيئة `LandingAndOnboarding` | حقن `'user@bousalah.io'` و`'ممارس بوصلة'` | الإبقاء على المدخلات الفعلية المقتطعة مع تسمية «إعداد الملف الشخصي المحلي» |
| المصطلحات التشخيصية/العصبية | «القراءة العصبية-السلوكية» / «التشخيص السلوكي» | «مؤشرات الأداء الأولية من التمارين السريعة» / «ملخص الأداء الفوري» |

### ب. ملاحظات متبقية خارج نطاق الأمر 03
- **ملفات `localStorage` القديمة:** إذا كان المتصفح يحمل ملفًا أُنشئ قبل الأمر 03، يمكن للمستخدم تصفيره من **الملف الشخصي ← إعادة تصفير تقدم التجربة**.
- **تقدير `XP` داخل `ThinkingLabView` (`BOU-010`) وشروط الأوسمة (`BOU-006`)** تظل ضمن الأمر 51.
- **مراجع الأكاديمية الثلاثة المكسورة (`BOU-007`)** محمية حاليًا باختبار وقائي بانتظار أمر المحتوى المناسب.
- **شفافية مصدر الذكاء الاصطناعي (`BOU-008`)** ضمن الأمر 20، **والمصادقة/التصلب الأمني الشامل (`BOU-011`)** ضمن الأمرين 55 و57.

### ج. أدلة التحقق الآلي
- `npm test` (Vitest): **5 ملفات / 48 اختبارًا ناجحًا** (مقابل 4 ملفات / 43 اختبارًا قبل الأمر 03).
- `npm run lint` (`tsc --noEmit`): **0 أخطاء**.
- `npm run build` (`vite build`): **نجح**.
- مسح الشفرة بحثًا عن البقايا (`أكرم`, `user@bousalah`, `العصبية`, `التشخيص السلوكي`, `1450`, `|| 70`, `1350`): **0 نتائج** في `src/`, `server/`, `server.ts`.

