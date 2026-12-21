import type { CapacitorConfig } from '@capacitor/cli';

/**
 * BOUSALAH 2.0 Capacitor Configuration (Order 08-A).
 *
 * NOTE:
 * - `appId` ('com.bousalah.app') is a provisional application ID that requires
 *   explicit owner confirmation before publishing to Google Play.
 * - `webDir` ('dist') bundles the built web assets INSIDE the Android APK.
 * - No `server.url` is configured for production so the app runs offline-capable
 *   from local bundled assets rather than depending on a remote website URL.
 */
const config: CapacitorConfig = {
  appId: 'com.bousalah.app',
  appName: 'بوصلة',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#101D29',
    webContentsDebuggingEnabled: false,
  },
};

export default config;
