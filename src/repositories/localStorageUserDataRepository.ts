import { STORAGE_KEYS } from '../core/constants';
import { StorageError } from '../core/errors';
import type { Scenario, ScenarioSession, UserProfile } from '../core/types';
import type { UserDataRepository } from './userDataRepository';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveDefaultStorage(): KeyValueStorage {
  if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
    return globalThis.localStorage;
  }
  throw new StorageError('التخزين المحلي غير متاح في هذه البيئة.');
}

/**
 * localStorage adapter implementing UserDataRepository while preserving
 * exact legacy keys for backward compatibility with existing user data.
 * Throws typed StorageError instead of silently swallowing failures.
 */
export class LocalStorageUserDataRepository implements UserDataRepository {
  private readonly storageProvider: () => KeyValueStorage;

  constructor(storage?: KeyValueStorage) {
    this.storageProvider = storage ? () => storage : resolveDefaultStorage;
  }

  private get storage(): KeyValueStorage {
    return this.storageProvider();
  }

  private readJson<T>(key: string, fallback: T): T {
    let raw: string | null;
    try {
      raw = this.storage.getItem(key);
    } catch (err) {
      throw new StorageError('تعذرت قراءة البيانات من التخزين المحلي.', err, { key });
    }
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch (err) {
      throw new StorageError('تعذر تحليل البيانات المخزنة محليًا (صيغة تالفة).', err, { key });
    }
  }

  private writeJson(key: string, value: unknown): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch (err) {
      throw new StorageError(
        'تعذر حفظ البيانات محليًا. قد تكون مساحة التخزين ممتلئة.',
        err,
        { key }
      );
    }
  }

  getActiveUserId(): string {
    try {
      return this.storage.getItem(STORAGE_KEYS.ACTIVE_USER_ID) || 'user_default';
    } catch (err) {
      throw new StorageError('تعذرت قراءة معرف المستخدم النشط.', err);
    }
  }

  setActiveUserId(userId: string): void {
    try {
      this.storage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, userId);
    } catch (err) {
      throw new StorageError('تعذر تحديث معرف المستخدم النشط.', err);
    }
  }

  loadProfilesMap(): Record<string, UserProfile> {
    return this.readJson<Record<string, UserProfile>>(STORAGE_KEYS.PROFILES_MAP, {});
  }

  saveProfilesMap(map: Record<string, UserProfile>): void {
    this.writeJson(STORAGE_KEYS.PROFILES_MAP, map);
  }

  loadSessions(userId: string): ScenarioSession[] {
    return this.readJson<ScenarioSession[]>(`${STORAGE_KEYS.SESSIONS_MAP}_${userId}`, []);
  }

  saveSessions(userId: string, sessions: ScenarioSession[]): void {
    this.writeJson(`${STORAGE_KEYS.SESSIONS_MAP}_${userId}`, sessions);
  }

  loadGeneratedScenarios(userId: string): Scenario[] {
    return this.readJson<Scenario[]>(`${STORAGE_KEYS.GENERATED_SCENARIOS}_${userId}`, []);
  }

  saveGeneratedScenarios(userId: string, scenarios: Scenario[]): void {
    this.writeJson(`${STORAGE_KEYS.GENERATED_SCENARIOS}_${userId}`, scenarios);
  }

  loadLegacyBackup(userId: string): unknown | null {
    return this.readJson<unknown | null>(
      `${STORAGE_KEYS.LEGACY_BACKUP_PREFIX}_${userId}`,
      null
    );
  }

  saveLegacyBackup(userId: string, snapshot: unknown): void {
    this.writeJson(`${STORAGE_KEYS.LEGACY_BACKUP_PREFIX}_${userId}`, snapshot);
  }

  clearLegacyBackup(userId: string): void {
    try {
      this.storage.removeItem(`${STORAGE_KEYS.LEGACY_BACKUP_PREFIX}_${userId}`);
    } catch (err) {
      throw new StorageError('تعذر مسح نسخة الاستعادة المؤقتة.', err);
    }
  }

  clearUserRecords(userId: string): void {
    try {
      this.storage.removeItem(`${STORAGE_KEYS.SESSIONS_MAP}_${userId}`);
      this.storage.removeItem(`${STORAGE_KEYS.GENERATED_SCENARIOS}_${userId}`);
      this.storage.removeItem(`${STORAGE_KEYS.LEGACY_BACKUP_PREFIX}_${userId}`);
    } catch (err) {
      throw new StorageError('تعذر مسح سجلات المستخدم المحلية.', err);
    }
  }
}
