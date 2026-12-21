# مصفوفة تتبع متطلبات الأمرين 08-A و08-A.1 (Android APK & Cloud Build)

**الأمر:** `BOUSALAH 2.0 — Development Order 08-A / 08-A.1`

## 1. ملخص الحالات التنفيذية (فصل دقيق)

| المؤشر | الحالة | الدليل / السبب |
| --- | --- | --- |
| **`ANDROID PROJECT READY`** | **✅ VERIFIED** | `android/` مولّد ومزامن عبر `Capacitor 8.7.1` مع Gradle Wrapper وJava 21 وأيقونات وشاشة بدء وتكوين توقيع ثابت |
| **`CLOUD BUILD CONFIGURED`** | **✅ VERIFIED** | `.github/workflows/android-apk.yml` يدعم `workflow_dispatch` والرفع التلقائي والتوقيع الثابت و`versionCode` المتزايد وفحص الأسرار |
| **`APK BUILD VERIFIED`** | **❌ NOT RUN / BLOCKED** | لا يتوفر `JDK 21` أو `Android SDK` أو وصول `GitHub Actions` داخل هذه الحاوية |
| **`DEVICE TEST VERIFIED`** | **❌ NOT RUN / BLOCKED** | لم يُختبر APK على هاتف Android فعلي أو محاكٍ بعد |
| **`LIVE SMOKE VERIFIED`** | **✅ VERIFIED (5/23)** | `gemini-helium` (`thinking_level: 'low'`, مهلة `40s`) نجح في `5` حالات حية كاملة (`bl_ag_01`, `SR-02`, `SR-03`, `SR-04`, `SR-19`)؛ المعايرة الكاملة لـ `23` حالة معلّقة |

---

## 2. مصفوفة البنود التفصيلية

| البند | المتطلب | الحالة | الملف المسؤول | الدليل / الملاحظات |
| --- | --- | --- | --- | --- |
| `08-A.1-01` | نسخة احتياطية لحالة `08-A` والحفاظ على `132` اختبارًا | `VERIFIED` | `.backups/bousalah-baseline-order08a.tar.gz` | `2.3M` — فُحصت واستُعيدت بنجاح في مجلد مؤقت |
| `08-A.1-02` | جعل `VITE_API_BASE_URL` و`CORS_ALLOWED_ORIGINS` اختياريين | `VERIFIED` | `src/platform/platformAdapter.ts`, `src/components/ReasoningFeedbackPanel.tsx`, `server.ts`, `.env.example` | الويب يستخدم المسار النسبي؛ أندرويد دون رابط يعرض رسالة واضحة بأن الذكاء غير متصل وتستمر الوظائف المحلية |
| `08-A.1-03` | هوية Android التجريبية الثابتة | `VERIFIED` | `src/core/constants.ts`, `capacitor.config.ts`, `android/app/build.gradle` | `com.bousalah.app` (مبدئي)، `بوصلة`، `0.8.0` |
| `08-A.1-04/05` | تدقيق GitHub Actions (يدوي + تلقائي + اختبارات + Artifact) | `VERIFIED` | `.github/workflows/android-apk.yml` | لا يضم Tabs، يوقف البناء عند فشل `lint`/`test`، يعمل دون API URL |
| `08-A.1-06` | التوقيع الثابت عبر GitHub Secrets | `VERIFIED (CONFIGURED)` | `android/app/build.gradle`, `.github/workflows/android-apk.yml` | يدعم `ANDROID_KEYSTORE_BASE64` وحذف الملف المؤقت `if: always()`؛ ينتظر إعداد المفتاح من المالك |
| `08-A.1-07` | زيادة `versionCode` لكل إصدار | `VERIFIED (CONFIGURED)` | `android/app/build.gradle`, `.github/workflows/android-apk.yml` | يأخذ `ANDROID_VERSION_CODE=${{ github.run_number }}` تلقائيًا |
| `08-A.1-08` | الخادم الخلفي بعنوان HTTPS ثابت | `PENDING OWNER ACTION` | `server.ts` | رابط محرر AI Studio ليس عنوانًا ثابتًا صالحًا للخادم؛ يلزم نشر خادم خارجي بموافقة المالك |
| `08-A.1-09` | حماية `GEMINI_API_KEY` وفحص `dist/` و`android/` | `VERIFIED` | فحص الأسرار الآلي | تطابق واحد نصي فقط وهو تعبير التغطية `SECRET_PATTERN` داخل `sanitizeErrorMessage`؛ لا مفاتيح حقيقية ولا `@google/genai` بالعميل |
| `08-A.1-10` | حفظ البيانات عند الإغلاق/فشل الكتابة/المعلق | `VERIFIED (UNIT)` | `tests/android-platform-order08a.test.ts` | بيانات المتصفح منفصلة عن Android WebView ولا تنتقل تلقائيًا |
| `08-A.1-11` | مراجعة تجربة Android (`RTL`, Safe Areas, Keyboard, Dark/Light) | `VERIFIED (CONFIG)` / `DEVICE PENDING` | `src/index.css`, `android/app/src/main/AndroidManifest.xml` | أُضيف `windowSoftInputMode="adjustResize"`؛ لم يُختبر فعليًا على جهاز |
| `08-A.1-12` | العمل دون اتصال ودون API | `VERIFIED (UNIT)` | `src/services/reasoningAnalysisService.ts`, `src/components/ReasoningFeedbackPanel.tsx` | الوظائف المحلية تعمل بالكامل والاستجابات المعلقة تُحفظ دون درجات وهمية |
| `08-A.1-13` | استكمال التحقق الحي من Gemini | `LIVE SMOKE VERIFIED (5/23)` | `docs/REASONING_PROVIDER_EVALUATION.md` | `bl_ag_01`, `SR-02`, `SR-03`, `SR-04`, `SR-19` ناجحة حيًا |
| `08-A.1-14` | تجهيز المشروع للرفع + نسخة ZIP نظيفة | `VERIFIED` | `.gitignore`, `android/.gitignore`, `bousalah-2.0-order08a2-github-ready.zip` | محدّثة بعد إصلاح `08-A.2` وخالية من الأسرار والنسخ الاحتياطية و`node_modules` |
| `08-A.1-15` | تشغيل GitHub Actions وإنتاج APK فعلي | `BLOCKED` | لا وصول إلى GitHub من الحاوية | يلزم مزامنة ملفات `08-A.2` إلى GitHub وإعادة تشغيل Workflow من حساب المالك |
| `08-A.2-01` | إصلاح تعارض `vite@8.x` و`esbuild@^0.25.0` وتوحيد مدير الحزم | `VERIFIED` | `package.json`, `bun.lock`, `.github/workflows/android-apk.yml`, `tests/android-platform-order08a.test.ts` | أُزيلت التبعية المباشرة غير المستخدمة `esbuild@^0.25.0`؛ ثُبّت `esbuild@0.28.2` عبر `tsx@4.23.15`؛ وُحّد Workflow على `Bun 1.4.5` (`--frozen-lockfile`)؛ نجح التثبيت النظيف المعزول (`exit 0`) وفحص `npm install --package-lock-only --dry-run` الصارم (`exit 0`) و`134/134` اختبارًا و`tsc --noEmit` و`vite build` و`bunx cap sync android` |
