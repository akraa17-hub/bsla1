import { Capacitor } from '@capacitor/core';

export type RuntimePlatform = 'web' | 'pwa' | 'android';

export interface PlatformCapabilities {
  platform: RuntimePlatform;
  isNative: boolean;
  supportsServiceWorker: boolean;
  supportsPwaInstallPrompt: boolean;
  supportsLocalStorage: boolean;
  apiBaseUrl: string | null;
  isRemoteApiConfigured: boolean;
}

/**
 * Safely checks whether the current runtime is a native Capacitor shell.
 * Safe in Node/Vitest (returns false when browser/bridge globals are absent).
 */
export function isNativeCapacitorRuntime(): boolean {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Detects the active runtime platform from the unified codebase.
 */
export function detectRuntimePlatform(): RuntimePlatform {
  if (isNativeCapacitorRuntime()) {
    try {
      if (Capacitor.getPlatform() === 'android') {
        return 'android';
      }
    } catch {
      return 'android';
    }
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean })?.standalone === true;
    if (isStandalone) return 'pwa';
  }

  return 'web';
}

/**
 * Native Capacitor APKs already bundle all UI assets locally; registering a
 * Service Worker inside the Android WebView can cache stale bundles across APK
 * updates and conflict with native asset loading.
 */
export function shouldRegisterServiceWorker(): boolean {
  return !isNativeCapacitorRuntime();
}

/**
 * Reads and validates the optional remote API base URL (`VITE_API_BASE_URL`).
 * Only `https://` (or `http://localhost` / `http://127.0.0.1` / `http://10.0.2.2`
 * for local development) is accepted; unsafe schemes are rejected.
 */
export function sanitizeApiBaseUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalDevHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === '10.0.2.2');
    if (!isHttps && !isLocalDevHttp) {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function readEnvApiBaseUrl(): string | undefined {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    return metaEnv?.VITE_API_BASE_URL;
  } catch {
    return undefined;
  }
}

export function getConfiguredApiBaseUrl(override?: string | null): string | null {
  if (override !== undefined) {
    return sanitizeApiBaseUrl(override);
  }
  return sanitizeApiBaseUrl(readEnvApiBaseUrl());
}

/**
 * Resolves an API route path (`/api/...`) for Web, PWA, or native Android.
 *
 * - On Web / PWA: returns the same-origin relative path unless an explicit
 *   validated `VITE_API_BASE_URL` override is provided.
 * - On Native Android: requires a configured HTTPS `VITE_API_BASE_URL` because
 *   bundled APK assets run under `https://localhost` with no embedded Express server.
 *   Returns `null` when unconfigured so callers can fail honestly without fake data.
 */
export function resolveApiUrl(
  routePath: string,
  options?: { isNativeOverride?: boolean; baseUrlOverride?: string | null }
): string | null {
  const normalizedPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const isNative = options?.isNativeOverride ?? isNativeCapacitorRuntime();
  const baseUrl = getConfiguredApiBaseUrl(options?.baseUrlOverride);

  if (baseUrl) {
    return `${baseUrl}${normalizedPath}`;
  }
  if (isNative) {
    return null;
  }
  return normalizedPath;
}

export function checkLocalStorageAvailability(): boolean {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return false;
    }
    const probeKey = '__bousalah_storage_probe__';
    globalThis.localStorage.setItem(probeKey, '1');
    globalThis.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function getPlatformCapabilities(): PlatformCapabilities {
  const platform = detectRuntimePlatform();
  const isNative = platform === 'android';
  const apiBaseUrl = getConfiguredApiBaseUrl();

  return {
    platform,
    isNative,
    supportsServiceWorker: !isNative,
    supportsPwaInstallPrompt: !isNative,
    supportsLocalStorage: checkLocalStorageAvailability(),
    apiBaseUrl,
    isRemoteApiConfigured: isNative ? Boolean(apiBaseUrl) : true,
  };
}
