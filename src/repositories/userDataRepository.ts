import type { Scenario, ScenarioSession, UserProfile } from '../core/types';

/**
 * Storage abstraction decoupling domain services from browser localStorage
 * so future adapters (IndexedDB, cloud sync) can be introduced without touching engines or UI.
 */
export interface UserDataRepository {
  getActiveUserId(): string;
  setActiveUserId(userId: string): void;
  loadProfilesMap(): Record<string, UserProfile>;
  saveProfilesMap(map: Record<string, UserProfile>): void;
  loadSessions(userId: string): ScenarioSession[];
  saveSessions(userId: string, sessions: ScenarioSession[]): void;
  loadGeneratedScenarios(userId: string): Scenario[];
  saveGeneratedScenarios(userId: string, scenarios: Scenario[]): void;
  loadLegacyBackup(userId: string): unknown | null;
  saveLegacyBackup(userId: string, snapshot: unknown): void;
  clearLegacyBackup(userId: string): void;
  clearUserRecords(userId: string): void;
}
