# ADR-008A: تغليف بوصلة لتطبيق Android عبر Capacitor وبناء سحابي

- **الحالة:** مقبول ومُنفّذ (بناء APK المحلي محجوب لغياب JDK/SDK في الحاوية؛ البناء السحابي جاهز عبر GitHub Actions)
- **التاريخ:** 2026-12-21
- **الأمر المرتبط:** `BOUSALAH 2.0 — Development Order 08-A`

---

## السياق
مطلوب تجهيز نسخة Android APK فعلية قابلة للتثبيت مع الحفاظ على قاعدة برمجية موحدة (`Web` · `PWA` · `Android`)، وتفادي إعادة كتابة التطبيق، ومعالجة تعثر التحقق الحي من `gemini-helium`.

## القرار
1. **اعتماد `Capacitor 8.7.1`** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) بدل `9.2.0` لأن `8.7.1` يعمل على `Node >= 22.0.0` (المتوفر في الحاوية وفي CI) ويوفر توافقًا مستقرًا مع `Java 21` و`Gradle 8.14.3` و`AGP 8.13.0` و`compileSdk/targetSdk 36` و`minSdk 24`.
2. **إنشاء محوّل منصة خفيف** (`src/platform/platformAdapter.ts`):
   - يعطّل تسجيل `Service Worker` وإشعارات تثبيت PWA داخل Android WebView.
   - يحوّل مسارات `/api/*` إلى `VITE_API_BASE_URL` الآمنة (`https://`) عند التشغيل داخل APK، ويرفض اختلاق بيانات إذا لم يُضبط الرابط.
3. **تضمين الأصول داخل APK:** `webDir: 'dist'` بلا أي `server.url` في الإنتاج، و`cleartext: false` و`allowMixedContent: false`.
4. **أيقونات وشاشة بدء أصلية:** توليد أيقونات Launcher/Round/Foreground (`mdpi`–`xxxhdpi`) وأيقونة Monochrome (`Android 13+`) وشاشات بدء بهوية `#101D29`.
5. **بناء سحابي قابل للتكرار:** `.github/workflows/android-apk.yml`.
6. **تعديل مهلة التحليل الدلالي الحي:** رفع مهلة `POST /api/reasoning/analyze` إلى `40_000ms` بعد ثبوت نجاح `gemini-helium` (`thinking_level: 'low'`) فعليًا خلال `17.48s` دون أخطاء تحقق.

## البدائل المرفوضة
- Flutter / React Native (مرفوض: يعيد كتابة التطبيق ويكسر وحدة القاعدة البرمجية).
- `Capacitor 9.2.0` (مرفوض: يشترط `Node >= 24.0.0`).
- استخدام `server.url` في الإنتاج (مرفوض: يفقد العمل دون إنترنت ويعتمد على موقع خارجي).
- تضمين `GEMINI_API_KEY` داخل APK (مرفوض أمنيًا).
