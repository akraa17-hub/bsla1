# دليل البناء السحابي لتطبيق Android APK (BOUSALAH 2.0)

**الأمر:** `BOUSALAH 2.0 — Development Order 08-A`  
**ملف البناء السحابي:** `.github/workflows/android-apk.yml`

---

## 1. لماذا البناء السحابي؟
بيئة الحاوية الحالية تضم `Node v22.24.0` و`npm 10.9.9` و`ImageMagick convert`، لكنها **لا تضم JDK 21 أو Gradle أو Android SDK**. لذلك جرى إنشاء مشروع `android/` كامل وقابل للبناء، وتأسيس مسار بناء سحابي متكامل عبر **GitHub Actions** حتى لا يحتاج المستخدم لتثبيت Java أو Gradle على هاتفه أو جهازه.

---

## 2. خطوات بناء APK وتنزيله

1. ارفع المشروع إلى مستودع GitHub (أو زامن عبر زر GitHub).
2. انتقل إلى تبويب **Actions** ← اختر **`Build Android APK (BOUSALAH 2.0)`**.
3. اضغط **Run workflow**:
   - اترك حقل `api_base_url` فارغًا لإنتاج **APK يعمل محليًا بالكامل دون إنترنت** (السيناريوهات، التقييم الأولي، الأكاديمية، الألعاب، المرصد).
   - أو أدخل رابط الخادم السحابي (`https://...` مثل عنوان النشر الفعلي الذي يستضيف `server.ts` و`GEMINI_API_KEY`) لتفعيل التوليد الذكي والتحليل الدلالي من الهاتف.
4. ينفذ المسار السحابي تلقائيًا:
   - `Node 22` + `Java 21 (Temurin)` + `Android SDK 36`
   - `npm install --no-audit --no-fund`
   - `npm run lint` + `npm test`
   - `npm run build` (تضمين `dist/` داخل APK)
   - `npx cap sync android`
   - `./gradlew assembleDebug --no-daemon --stacktrace`
5. نزّل ملف التثبيت **`bousalah-android-debug-apk`** (`bousalah-0.8.0-debug.apk`) من قسم **Artifacts** وثبّته على جهاز Android.

---

## 3. ملاحظات مهمة قبل النشر الرسمي على Google Play

- **المعرّف المبدئي:** `com.bousalah.app` مبدئي ويجب تأكيده من المالك قبل إنشاء مفتاح التوقيع النهائي.
- **النسخ الاحتياطي للنظام:** `android:allowBackup="true"` مفعّل حاليًا في `AndroidManifest.xml` (الإعداد الافتراضي لـ Capacitor) ويُراجع ضمن أمر الحماية الشاملة (`57`).

---

## 4. إعداد التوقيع التجريبي الثابت لأول مرة (للترقية دون حذف التطبيق)
حتى تتمكن من تثبيت كل إصدار تجريبي جديد **كتحديث فوق السابق** دون حذف التطبيق أو فقدان بياناتك:

1. أنشئ مفتاح توقيع واحدًا على جهازك (مرّة واحدة فقط، ولا تضعه في GitHub إطلاقًا):
   ```bash
   keytool -genkeypair -v -keystore bousalah-signing.jks \
     -alias bousalah -keyalg RSA -keysize 2048 -validity 10000
   ```
2. حوّله إلى Base64:
   ```bash
   base64 -w 0 bousalah-signing.jks   # أو على macOS: base64 -i bousalah-signing.jks
   ```
3. أضف الأسرار الأربعة التالية في **GitHub Repo → Settings → Secrets and variables → Actions**:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS` (`bousalah`)
   - `ANDROID_KEY_PASSWORD`
4. سيتولى `.github/workflows/android-apk.yml` تلقائيًا:
   - فك ترميز المفتاح مؤقتًا وحذفه في خطوة `if: always()`.
   - توقيع كل إصدار بالمفتاح الثابت نفسه مع رفع `versionCode` تلقائيًا (`github.run_number`).
   - *(ملاحظة: إذا لم تُضبط الأسرار بعد، ينتج البناء Debug APK مؤقتًا مع تحذير واضح بأن التحديث فوق السابق قد يتطلب إلغاء التثبيت).*

---

## 5. الخادم الخلفي (`server.ts`) بعنوان HTTPS ثابت
- **الوضع الحالي:** لا يتوفر حاليًا عنوان HTTPS ثابت للخادم خارج بيئة AI Studio (رابط محرر AI Studio **ليس** عنوان API صالحًا للإنتاج أو للهاتف).
- **خيارات النشر الموصى بها لاحقًا (بموافقة المالك فقط):** نشر `server.ts` على خدمة Node.js تدعم HTTPS مثل **Cloud Run / Render / Railway / Fly.io** مع ضبط المتغيرات السرية على الخادم فقط:
  - `GEMINI_API_KEY` (سري — خادم فقط).
  - `CORS_ALLOWED_ORIGINS` (اختياري — `https://localhost` و`capacitor://localhost` مسموحان مسبقًا).
  - `NODE_ENV=production` وأمر التشغيل `"start": "node server.ts"` (أو ترجمته بـ `tsx server.ts`).
- بعد نشر الخادم، مرّر رابط `https://...` في حقل `api_base_url` عند تشغيل **GitHub Actions** لتفعيل ميزات الذكاء الاصطناعي داخل APK.

---

## 6. ملاحظة بيانات المستخدم والنسخة النظيفة للرفع
- بيانات **المتصفح** لا تنتقل تلقائيًا إلى **Android WebView** لأن كل منصة تملك مخزن `localStorage` مستقلًا.
- جرى تجهيز نسخة نظيفة وجاهزة للرفع اليدوي إلى GitHub (في حال عدم استخدام زر الربط):
  **`bousalah-2.0-order08a1-github-ready.zip`** (`225` ملفًا، `1,851 KB`، خالية من `node_modules/` و`dist/` و`.backups/` والأسرار ومفاتيح التوقيع).
