# تدقيق قابلية تحويل بوصلة إلى Android APK (Android Packaging Audit)

**الأمر:** `BOUSALAH 2.0 — Development Order 08-A`  
**القاعدة البرمجية:** واحدة وموحدة (`Web` · `PWA` · `Android` عبر `Capacitor 8.7.1`)

---

## 1. تدقيق المكونات الحالية وسلوكها داخل Android WebView

| المكون / الطبقة | السلوك على Web / PWA | السلوك داخل Capacitor Android WebView | المعالجة المنفذة |
| --- | --- | --- | --- |
| React `19.0.1` + TypeScript `7.0.2` + Tailwind `4.3.3` | يعمل مباشرة | يعمل مباشرة دون أي تكرار | قاعدة برمجية موحدة 100% |
| Vite `8.3.6` (`dist/`) | مخرج البناء للويب | مضمّن فعليًا داخل APK (`webDir: 'dist'`) | لا يوجد `server.url` في الإنتاج |
| Express (`server.ts`) | يستضيف `/api/*` والملفات الساكنة | **لا يعمل داخل الهاتف** (الخادم سحابي خارجي فقط) | إضافة `CORS` مقيدة لأصول Capacitor + حل المسارات عبر `resolveApiUrl` |
| PWA / Service Worker (`vite-plugin-pwa`) | يعمل للتخزين دون إنترنت والتثبيت | قد يخزن حزمًا قديمة فوق أصول APK المحلية | تعطيل `registerSW` داخل Android عبر `shouldRegisterServiceWorker()` |
| إشارات التثبيت (`usePWAInstall`) | تعرض زر التثبيت / دليل iOS | غير مناسبة داخل تطبيق مثبّت أصلًا | إخفاء تلقائي داخل `isNativeCapacitorRuntime()` |
| `localStorage` | تخزين محلي (مع `LocalStorageUserDataRepository`) | يعمل تحت `https://localhost` (`androidScheme: 'https'`) | فحص توفر عبر `checkLocalStorageAvailability()` مع استمرار التحذير من فقدان البيانات عند مسح بيانات التطبيق |
| `POST /api/scenarios/generate` و`POST /api/reasoning/analyze` | مسار نسبي `/api/...` | يحتاج رابط HTTPS خادمي `VITE_API_BASE_URL` | `resolveApiUrl` يرفض `http://` غير المحلي؛ وإذا لم يُضبط الرابط يعود برسالة صادقة دون بيانات وهمية |
| Google Gemini API (`@google/genai`) | خادم فقط (`GEMINI_API_KEY`) | **غير مضمّن في APK إطلاقًا** | لا توجد مفاتيح أو SDK داخل الواجهة أو APK |
| `window.alert` / `window.open` / `sessionStorage` / `indexedDB` | — | غير مستخدمة في `src/` | تم التحقق بـ `grep` |
| `navigator.onLine` | يعمل | يعمل داخل WebView | مستمر في `useOnlineStatus` |
| اتجاه RTL والخطوط | `dir="rtl"` + `Cairo` (Google Fonts) | `android:supportsRtl="true"` مفعّل | قد يحتاج الخط لإنترنت أول مرة (يستمر النظام بالخطوط الاحتياطية عند انقطاع الشبكة) |

---

## 2. هوية التطبيق المبدئية

| الخاصية | القيمة | الحالة |
| --- | --- | --- |
| `Application Name` | `BOUSALAH` | معتمد مبدئيًا |
| `Display Name` | `بوصلة` | معتمد مبدئيًا |
| `Application ID` | **`com.bousalah.app`** | **مبدئي — يتطلب تأكيد المالك قبل النشر الرسمي على Google Play** |
| `Version Name` | `0.8.0` | متزامن في `APP_IDENTITY` و`android/app/build.gradle` |
| `Version Code` | `1` | متزامن في `APP_IDENTITY` و`android/app/build.gradle` |

---

## 3. مصفوفة التوافق الفعلية (المثبتة من مشروع `android/` المولّد)

| المكوّن | الإصدار الفعلي | المصدر في المشروع |
| --- | --- | --- |
| Node.js | `>= 22.0.0` (تم التحقق على `v22.24.0`) | شرط `@capacitor/cli@8.7.1` (لماذا اخترنا `8.7.1` لا `9.2.0` الذي يطلب Node 24) |
| Capacitor (`core`, `cli`, `android`) | `8.7.1` | `package.json` |
| Java | **JDK 21** (`JavaVersion.VERSION_21`) | `android/app/capacitor.build.gradle` |
| Gradle Wrapper | `8.14.3` | `android/gradle/wrapper/gradle-wrapper.properties` |
| Android Gradle Plugin (AGP) | `8.13.0` | `android/build.gradle` |
| `compileSdkVersion` | `36` (Android 16) | `android/variables.gradle` |
| `targetSdkVersion` | `36` (Android 16) | `android/variables.gradle` |
| `minSdkVersion` | `24` (Android 7.0 Nougat) | `android/variables.gradle` |
| المعماريات المدعومة | WebView عام (لا توجد مكتبات C++/NDK أصلية خاصة) | `android/app/build.gradle` |

> **ملاحظة توافق صادقة:** لم يُختبر التطبيق بعد على جهاز Android حقيقي أو محاكٍ لأن حاوية التشغيل لا تضم JDK 21 أو Android SDK أو محاكيًا.
