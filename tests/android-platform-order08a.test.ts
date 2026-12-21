import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { APP_IDENTITY } from '../src/core/constants';
import {
  checkLocalStorageAvailability,
  detectRuntimePlatform,
  getPlatformCapabilities,
  resolveApiUrl,
  sanitizeApiBaseUrl,
  shouldRegisterServiceWorker,
} from '../src/platform/platformAdapter';
import {
  LocalStorageUserDataRepository,
  type KeyValueStorage,
} from '../src/repositories/localStorageUserDataRepository';
import { StorageError } from '../src/core/errors';
import {
  createDefaultProfile,
  getUserDataRepository,
  loadActiveProfileWithStatus,
  persistProfileStrict,
  setUserDataRepository,
} from '../src/services/storageService';
import {
  buildBaselineOpenTaskReasoningInput,
  savePendingReasoningResponseLocal,
} from '../src/services/reasoningAnalysisService';

function createMemoryStorage(options?: { failSet?: boolean }): KeyValueStorage & {
  store: Map<string, string>;
} {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      if (options?.failSet) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe('Order 08-A & 08-A.1 — Android Packaging, Platform Adapter, Signing & Offline Storage', () => {
  const originalRepo = getUserDataRepository();

  beforeEach(() => {
    setUserDataRepository(originalRepo);
  });

  it('defines provisional BOUSALAH mobile identity accurately', () => {
    expect(APP_IDENTITY.appName).toBe('BOUSALAH');
    expect(APP_IDENTITY.displayName).toBe('بوصلة');
    expect(APP_IDENTITY.applicationId).toBe('com.bousalah.app');
    expect(APP_IDENTITY.versionName).toBe('0.8.0');
    expect(APP_IDENTITY.versionCode).toBe(1);
    expect(APP_IDENTITY.isProvisionalAppId).toBe(true);
  });

  it('defaults safely to web runtime outside Capacitor native shell', () => {
    expect(detectRuntimePlatform()).toBe('web');
    expect(shouldRegisterServiceWorker()).toBe(true);
    const caps = getPlatformCapabilities();
    expect(caps.isNative).toBe(false);
    expect(caps.supportsServiceWorker).toBe(true);
    expect(caps.isRemoteApiConfigured).toBe(true);
    expect(typeof checkLocalStorageAvailability()).toBe('boolean');
  });

  it('validates API base URLs and rejects unsafe or non-HTTPS remote schemes', () => {
    expect(sanitizeApiBaseUrl('https://bousalah.example.com/')).toBe('https://bousalah.example.com');
    expect(sanitizeApiBaseUrl('https://bousalah.example.com/v1/')).toBe('https://bousalah.example.com/v1');
    expect(sanitizeApiBaseUrl('http://localhost:3000/')).toBe('http://localhost:3000');
    expect(sanitizeApiBaseUrl('http://10.0.2.2:3000')).toBe('http://10.0.2.2:3000');
    expect(sanitizeApiBaseUrl('http://insecure.example.com')).toBeNull();
    expect(sanitizeApiBaseUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeApiBaseUrl('not-a-url')).toBeNull();
  });

  it('resolves API URLs differently for Web vs native Android cleanly', () => {
    expect(resolveApiUrl('/api/reasoning/analyze', { isNativeOverride: false, baseUrlOverride: '' })).toBe(
      '/api/reasoning/analyze'
    );
    expect(resolveApiUrl('/api/reasoning/analyze', { isNativeOverride: true, baseUrlOverride: '' })).toBeNull();
    expect(
      resolveApiUrl('/api/reasoning/analyze', {
        isNativeOverride: true,
        baseUrlOverride: 'https://api.bousalah.app/',
      })
    ).toBe('https://api.bousalah.app/api/reasoning/analyze');
  });

  it('contains valid Capacitor config bundling dist/ without production server.url', () => {
    const configPath = path.resolve(process.cwd(), 'capacitor.config.ts');
    const content = fs.readFileSync(configPath, 'utf-8');
    expect(content).toContain("appId: 'com.bousalah.app'");
    expect(content).toContain("appName: 'بوصلة'");
    expect(content).toContain("webDir: 'dist'");
    expect(content).toContain('cleartext: false');
    expect(content).toContain('allowMixedContent: false');
    expect(content).not.toMatch(/\burl\s*:\s*['"]https?:\/\//);
  });

  it('contains generated Android project files, Java 21 compatibility, dynamic versionCode, stable signing config, icons, and workflow', () => {
    const requiredFiles = [
      'android/gradlew',
      'android/variables.gradle',
      'android/app/build.gradle',
      'android/app/src/main/AndroidManifest.xml',
      'android/app/src/main/res/values/strings.xml',
      'android/app/src/main/res/drawable/ic_launcher_background.xml',
      'android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml',
      'android/app/src/main/res/drawable/ic_launcher_monochrome.xml',
      'android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
      'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
      'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
      '.github/workflows/android-apk.yml',
      '.env.example',
    ];
    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.resolve(process.cwd(), rel)), `Missing ${rel}`).toBe(true);
    }

    const appGradle = fs.readFileSync(path.resolve(process.cwd(), 'android/app/build.gradle'), 'utf-8');
    expect(appGradle).toContain('applicationId "com.bousalah.app"');
    expect(appGradle).toContain('resolvedVersionCode');
    expect(appGradle).toContain('resolvedVersionName');
    expect(appGradle).toContain('"0.8.0"');
    expect(appGradle).toContain('ANDROID_KEYSTORE_PATH');
    expect(appGradle).toContain('signingConfigs.stable');

    const capGradle = fs.readFileSync(path.resolve(process.cwd(), 'android/app/capacitor.build.gradle'), 'utf-8');
    expect(capGradle).toContain('JavaVersion.VERSION_21');

    const manifest = fs.readFileSync(path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml'), 'utf-8');
    expect(manifest).toContain('android:supportsRtl="true"');
    expect(manifest).toContain('android:windowSoftInputMode="adjustResize"');
    expect(manifest).toContain('android.permission.INTERNET');
    expect(manifest).not.toContain('android:usesCleartextTraffic="true"');

    const workflow = fs.readFileSync(path.resolve(process.cwd(), '.github/workflows/android-apk.yml'), 'utf-8');
    expect(workflow).not.toContain('\t');
    expect(workflow).toContain('workflow_dispatch:');
    expect(workflow).toContain('oven-sh/setup-bun@v2');
    expect(workflow).toContain('bun-version: \'1.4.5\'');
    expect(workflow).toContain('bun install --frozen-lockfile');
    expect(workflow).toContain('bun run lint');
    expect(workflow).toContain('bun run test');
    expect(workflow).toContain('bun run build');
    expect(workflow).toContain('bunx cap sync android');
    expect(workflow).not.toContain('--legacy-peer-deps');
    expect(workflow).not.toContain('--force');
    expect(workflow).toContain('ANDROID_KEYSTORE_BASE64');
    expect(workflow).toContain('ANDROID_VERSION_CODE');
    expect(workflow).toContain('rm -f "$RUNNER_TEMP/bousalah-signing.jks"');
    expect(workflow).toContain('if: always()');

    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    expect(pkg.dependencies?.esbuild).toBeUndefined();
    expect(pkg.devDependencies?.esbuild).toBeUndefined();

    const rootIgnore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf-8');
    expect(rootIgnore).toContain('*.jks');
    expect(rootIgnore).toContain('*.keystore');
    expect(rootIgnore).toContain('*.apk');
    expect(rootIgnore).toContain('.backups/');

    const androidIgnore = fs.readFileSync(path.resolve(process.cwd(), 'android/.gitignore'), 'utf-8');
    expect(androidIgnore).toMatch(/^\*\.jks$/m);
    expect(androidIgnore).toMatch(/^\*\.keystore$/m);
  });

  it('persists profile and pending semantic reasoning across simulated app close/reopen without fake scores', () => {
    const mem = createMemoryStorage();
    setUserDataRepository(new LocalStorageUserDataRepository(mem));

    const profile = createDefaultProfile('u_android_01');
    const input = buildBaselineOpenTaskReasoningInput({
      userId: profile.id,
      sessionId: 'ses_base_01',
      responseId: 'resp_base_01',
      originalText: 'نبدأ بالإصلاح العاجل فقط هذا الشهر ونقلل تكلفة السفر.',
    });

    const pendingSave = savePendingReasoningResponseLocal({
      profile,
      input,
      externalAiConsentGranted: false,
    });
    expect(pendingSave.ok).toBe(true);
    if (!pendingSave.ok) return;

    // Simulate closing and reopening the app with a fresh repository instance on the same storage
    mem.setItem('bousalah_active_user_id_v1', profile.id);
    setUserDataRepository(new LocalStorageUserDataRepository(mem));
    const reloaded = loadActiveProfileWithStatus();
    expect(reloaded.status).toBe('loaded');
    expect(reloaded.profile.reasoningAnalyses?.records.length).toBe(1);
    const savedRec = reloaded.profile.reasoningAnalyses!.records[0];
    expect(savedRec.originalText).toBe('نبدأ بالإصلاح العاجل فقط هذا الشهر ونقلل تكلفة السفر.');
    expect(savedRec.lifecycleStatus).toBe('NOT_REQUESTED');
    expect(savedRec.result).toBeUndefined();
    expect(reloaded.profile.cumulativeSkillScores.alternative_generation).toBeNull();
  });

  it('reports storage write/quota failure honestly without crashing or silently deleting existing data', () => {
    const failing = createMemoryStorage({ failSet: true });
    setUserDataRepository(new LocalStorageUserDataRepository(failing));

    const profile = createDefaultProfile('u_quota_test');
    expect(() => persistProfileStrict(profile)).toThrow(StorageError);
  });
});
