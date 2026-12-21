import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CURRENT_DATA_SCHEMA_VERSION, STORAGE_KEYS } from '../src/core/constants';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { evaluateNewAchievements } from '../src/engines/achievementEngine';
import {
  createScenarioSession,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../src/engines/decisionEngine';
import { evaluateMicroGameResult } from '../src/engines/microGameEngine';
import {
  calculateWeightedSkillScore,
  generateFinalAnalysisReport,
  getMeasurementStatusLabel,
  getSkillMeasurementStatus,
  SKILL_ORDER,
} from '../src/engines/scoringEngine';
import {
  KeyValueStorage,
  LocalStorageUserDataRepository,
} from '../src/repositories/localStorageUserDataRepository';
import {
  LEGACY_SEED_SIGNATURE,
  runLegacyMigrationIfNeeded,
} from '../src/services/legacyMigrationService';
import {
  createDefaultProfile,
  loadActiveProfileWithStatus,
  recordCompletedScenarioImpact,
  recordMicroGameResult,
  resetAllUserData,
  saveProfile,
  setUserDataRepository,
} from '../src/services/storageService';
import type { ScenarioSession, UserProfile } from '../src/types/bousalah';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  const writes: string[] = [];
  let failOnKeyPrefix: string | null = null;

  const storage: KeyValueStorage = {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      if (failOnKeyPrefix && key.startsWith(failOnKeyPrefix)) {
        throw new Error('QuotaExceededError');
      }
      writes.push(key);
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };

  return {
    storage,
    map,
    writes,
    setFailOnKeyPrefix(prefix: string | null) {
      failOnKeyPrefix = prefix;
    },
  };
}

function makeLegacyProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'user_legacy_1',
    // schemaVersion intentionally omitted to simulate pre-Order-03 data
    name: LEGACY_SEED_SIGNATURE.NAME,
    email: LEGACY_SEED_SIGNATURE.EMAIL,
    roleTitle: LEGACY_SEED_SIGNATURE.ROLE,
    onboardingCompleted: false,
    preferences: {
      preferredWorlds: ['professional', 'strategic'],
      preferredDifficulty: 3,
      sessionMinutes: 10,
      goals: ['تطوير التفكير من الدرجة الثانية'],
    },
    xp: LEGACY_SEED_SIGNATURE.XP,
    level: 2,
    levelTitle: 'المستكشف',
    streakDays: LEGACY_SEED_SIGNATURE.STREAK,
    lastActiveDate: '2026-12-20',
    completedScenarioIds: [],
    completedLessonIds: [...LEGACY_SEED_SIGNATURE.LESSONS],
    completedExerciseIds: [],
    unlockedAchievementIds: [],
    cumulativeSkillScores: { ...LEGACY_SEED_SIGNATURE.SKILLS },
    skillHistory: [],
    patternCounts: { ...LEGACY_SEED_SIGNATURE.PATTERNS },
    ...overrides,
  };
}

function runScenarioToCompletion(scenarioId: string, attemptNumber = 1): ScenarioSession {
  const scenario = ALL_SCENARIOS.find((s) => s.id === scenarioId) ?? ALL_SCENARIOS[0];
  let session = createScenarioSession(scenario, attemptNumber);
  let safety = 0;

  while (session.status !== 'completed' && safety < 20) {
    safety += 1;
    const node = scenario.nodes[session.currentNodeId];
    if (node.additionalInfoAvailable) {
      session = requestAdditionalNodeInfo(scenario, session);
    }
    if (node.options && node.options.length > 0) {
      const res = submitNodeDecision(
        scenario,
        session,
        node.options[0].id,
        'لأن هذا القرار يؤثر على الفريق والبدائل ومخاطر المستقبل.'
      );
      session = res.updatedSession;
    } else if (node.nextNodeId) {
      session = {
        ...session,
        currentNodeId: node.nextNodeId,
        visitedNodeIds: [...session.visitedNodeIds, node.nextNodeId],
      };
    } else {
      break;
    }
  }
  return session;
}

describe('Order 03-A — Legacy Migration, Recovery & Idempotency', () => {
  let mem: ReturnType<typeof createMemoryStorage>;
  let repo: LocalStorageUserDataRepository;

  beforeEach(() => {
    mem = createMemoryStorage();
    repo = new LocalStorageUserDataRepository(mem.storage);
    setUserDataRepository(repo);
  });

  afterEach(() => {
    setUserDataRepository(new LocalStorageUserDataRepository());
  });

  it('(أ) fresh account with no prior data initializes schemaVersion 2 with zeroed state', () => {
    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('fresh');
    expect(res.profile.schemaVersion).toBe(CURRENT_DATA_SCHEMA_VERSION);
    expect(res.profile.xp).toBe(0);
    expect(res.profile.streakDays).toBe(0);
    expect(res.profile.lastActiveDate).toBeNull();
    expect(res.profile.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(res.profile.processedSessionIds).toEqual([]);
    expect(res.profile.processedMicroGameIds).toEqual([]);
    expect(evaluateNewAchievements(res.profile)).toEqual([]);
    for (const sk of SKILL_ORDER) {
      expect(res.profile.cumulativeSkillScores[sk]).toBeNull();
      expect(res.profile.skillEvidenceCounts?.[sk]).toBe(0);
    }
  });

  it('(ب) legacy account containing ONLY proven fabricated seed resets active indicators cleanly with backup', () => {
    const legacy = makeLegacyProfile();
    repo.setActiveUserId(legacy.id);
    repo.saveProfilesMap({ [legacy.id]: legacy });

    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('migrated');
    expect(res.migrationReason).toBe('migrated_proven_fabricated');
    expect(res.profile.schemaVersion).toBe(CURRENT_DATA_SCHEMA_VERSION);
    expect(res.profile.name).toBe('');
    expect(res.profile.email).toBe('');
    expect(res.profile.roleTitle).toBe('');
    expect(res.profile.xp).toBe(0);
    expect(res.profile.streakDays).toBe(0);
    expect(res.profile.lastActiveDate).toBeNull();
    expect(res.profile.completedLessonIds).toEqual([]);
    expect(res.profile.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(res.profile.legacyUnverifiedSnapshot?.classification).toBe('proven_fabricated');
    for (const sk of SKILL_ORDER) {
      expect(res.profile.cumulativeSkillScores[sk]).toBeNull();
    }
    expect(Object.values(res.profile.patternCounts).every((c) => c === 0)).toBe(true);
    // Recovery backup created exactly once
    expect(repo.loadLegacyBackup(legacy.id)).toEqual(legacy);
  });

  it('(ج) legacy mixed account preserves real user progress/XP without blind -220 subtraction and rebuilds only from evidence', () => {
    const scenario = ALL_SCENARIOS[0];
    const completedSession = runScenarioToCompletion(scenario.id, 1);
    const report = generateFinalAnalysisReport(scenario, completedSession);
    const microGame = evaluateMicroGameResult({
      gameType: 'impulse_radar',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1200],
      impulsivityIndex: 0,
      workingMemoryRetention: null,
      id: 'mg_real_1',
      timestamp: '2026-12-19T10:00:00.000Z',
    });

    const mixed = makeLegacyProfile({
      id: 'user_mixed',
      name: 'سارة العلي',
      email: 'sara@example.com',
      roleTitle: 'مديرة منتج',
      xp: 340, // 220 legacy + 120 real — must NOT blindly subtract 220
      completedScenarioIds: [scenario.id],
      completedLessonIds: ['acad_first_principles', 'acad_second_order'],
      completedExerciseIds: ['ex_01'],
      unlockedAchievementIds: ['badge_first_compass'],
      skillHistory: [
        {
          date: '2026-12-19',
          scenarioId: scenario.id,
          scenarioTitle: scenario.title,
          decisionQuality: report.overallDecisionQuality,
          outcomeQuality: report.overallOutcomeQuality,
          skills: {
            logical_analysis: report.skillBreakdown.logical_analysis,
            critical_thinking: null,
            alternative_generation: null,
            consequence_foresight: null,
            stakeholder_empathy: null,
            cognitive_flexibility: null,
          },
        },
      ],
      behavioralTelemetry: {
        totalGamesPlayed: 5, // inflated legacy count vs 1 real recorded result
        avgReactionTimeMs: 1450,
        impulseControlScore: 72,
        workingMemoryScore: 74,
        analyticalFilterScore: 73,
        completedDailyTriadDates: [],
        lastTelemetryDiagnosis: 'old',
        recentResults: [microGame],
      },
    });

    repo.setActiveUserId(mixed.id);
    repo.saveProfilesMap({ [mixed.id]: mixed });
    repo.saveSessions(mixed.id, [completedSession]);

    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('migrated');
    expect(res.migrationReason).toBe('migrated_mixed_rebuilt');
    // Identity & progress preserved intact
    expect(res.profile.name).toBe('سارة العلي');
    expect(res.profile.email).toBe('sara@example.com');
    expect(res.profile.roleTitle).toBe('مديرة منتج');
    expect(res.profile.xp).toBe(340);
    expect(res.profile.completedScenarioIds).toEqual([scenario.id]);
    expect(res.profile.completedLessonIds).toEqual(['acad_first_principles', 'acad_second_order']);
    expect(res.profile.completedExerciseIds).toEqual(['ex_01']);
    expect(res.profile.unlockedAchievementIds).toEqual(['badge_first_compass']);
    // Measured skills rebuilt strictly from verifiable evidence
    expect(res.profile.cumulativeSkillScores.logical_analysis).toBe(
      report.skillBreakdown.logical_analysis
    );
    // BOU-024 FIX (Order 07): micro-game recentResults MUST NOT populate cumulativeSkillScores.critical_thinking
    // during legacy migration; raw game telemetry remains rebuilt & preserved intact below.
    expect(res.profile.cumulativeSkillScores.critical_thinking).toBeNull();
    expect(res.profile.skillEvidenceCounts?.critical_thinking).toBe(0);
    // Unverified legacy skills isolated, NOT left active
    expect(res.profile.cumulativeSkillScores.alternative_generation).toBeNull();
    expect(res.profile.legacyUnverifiedSnapshot?.isolatedSkills?.alternative_generation).toBe(70);
    // Telemetry rebuilt strictly from verifiable recentResults
    expect(res.profile.behavioralTelemetry?.totalGamesPlayed).toBe(1);
    expect(res.profile.behavioralTelemetry?.avgReactionTimeMs).toBe(1200);
    expect(res.profile.behavioralTelemetry?.impulseControlScore).toBe(100);
    expect(res.profile.behavioralTelemetry?.workingMemoryScore).toBeNull();
    expect(res.profile.behavioralTelemetry?.analyticalFilterScore).toBeNull();
    // Processed IDs populated to prevent duplicate replay credit
    expect(res.profile.processedSessionIds).toEqual([completedSession.id]);
    expect(res.profile.processedMicroGameIds).toEqual(['mg_real_1']);
  });

  it('(د) preserves a genuine recorded skill score even when it numerically equals an old seed default (74)', () => {
    const legacyWithReal74 = makeLegacyProfile({
      id: 'user_real_74',
      name: 'خالد',
      email: 'khaled@example.com',
      completedScenarioIds: ['prof_01'],
      skillHistory: [
        {
          date: '2026-12-18',
          scenarioId: 'prof_01',
          scenarioTitle: 'اختبار حقيقي',
          decisionQuality: 74,
          outcomeQuality: 70,
          skills: {
            logical_analysis: 74, // Matches old default numerically — MUST be preserved!
            critical_thinking: null,
            alternative_generation: null,
            consequence_foresight: null,
            stakeholder_empathy: null,
            cognitive_flexibility: null,
          },
        },
      ],
    });

    repo.setActiveUserId(legacyWithReal74.id);
    repo.saveProfilesMap({ [legacyWithReal74.id]: legacyWithReal74 });

    const res = loadActiveProfileWithStatus();
    expect(res.profile.cumulativeSkillScores.logical_analysis).toBe(74);
    expect(res.profile.skillEvidenceCounts?.logical_analysis).toBe(1);
    expect(res.profile.cognitiveAssessmentStatus).toBe('PRELIMINARY');
  });

  it('(هـ) isolates unverified legacy profile lacking session/history evidence without deleting user progress', () => {
    const unverified = makeLegacyProfile({
      id: 'user_unverified',
      name: 'منى',
      email: 'mona@example.com',
      xp: 185, // differs from exact seed 220 -> cannot prove seed-only
      streakDays: 2,
      completedLessonIds: ['acad_second_order'],
    });

    repo.setActiveUserId(unverified.id);
    repo.saveProfilesMap({ [unverified.id]: unverified });

    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('migrated');
    expect(res.migrationReason).toBe('migrated_unverified_isolated');
    expect(res.profile.name).toBe('منى');
    expect(res.profile.xp).toBe(185);
    expect(res.profile.completedLessonIds).toEqual(['acad_second_order']);
    expect(res.profile.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(res.profile.cumulativeSkillScores.logical_analysis).toBeNull();
    expect(res.profile.legacyUnverifiedSnapshot?.isolatedSkills?.logical_analysis).toBe(74);
    expect(res.profile.legacyUnverifiedSnapshot?.isolatedPatternCounts?.rushed_closure).toBe(2);
    expect(Object.values(res.profile.patternCounts).every((c) => c === 0)).toBe(true);
  });

  it('(و) & (ك) migration is strictly idempotent with no duplicate backups, XP, sessions, or score drift', () => {
    const scenario = ALL_SCENARIOS[0];
    const completedSession = runScenarioToCompletion(scenario.id, 1);
    const report = generateFinalAnalysisReport(scenario, completedSession);
    const legacy = makeLegacyProfile({
      id: 'user_idem',
      name: 'رامي',
      email: 'rami@example.com',
      xp: 310,
      completedScenarioIds: [scenario.id],
      skillHistory: [
        {
          date: '2026-12-19',
          scenarioId: scenario.id,
          scenarioTitle: scenario.title,
          decisionQuality: report.overallDecisionQuality,
          outcomeQuality: report.overallOutcomeQuality,
          skills: report.skillBreakdown,
        },
      ],
    });

    repo.setActiveUserId(legacy.id);
    repo.saveProfilesMap({ [legacy.id]: legacy });
    repo.saveSessions(legacy.id, [completedSession]);

    const first = loadActiveProfileWithStatus();
    expect(first.status).toBe('migrated');
    const backupAfterFirst = repo.loadLegacyBackup(legacy.id);
    const writesAfterFirst = mem.writes.length;

    const second = loadActiveProfileWithStatus();
    expect(second.status).toBe('loaded');
    expect(second.profile).toEqual(first.profile);
    expect(mem.writes.length).toBe(writesAfterFirst); // zero extra writes
    expect(repo.loadLegacyBackup(legacy.id)).toEqual(backupAfterFirst);
  });

  it('(ز) handles storage quota/write failure during migration without losing backup or stamping schemaVersion 2', () => {
    const legacy = makeLegacyProfile({ id: 'user_quota_fail', name: 'طارق' });
    repo.setActiveUserId(legacy.id);
    repo.saveProfilesMap({ [legacy.id]: legacy });

    mem.setFailOnKeyPrefix(STORAGE_KEYS.PROFILES_MAP);
    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('error');
    expect(res.error).toBeDefined();

    // Backup succeeded first and raw legacy profile remains untouched (no schemaVersion 2)
    mem.setFailOnKeyPrefix(null);
    const rawMap = repo.loadProfilesMap();
    expect(rawMap[legacy.id].schemaVersion).toBeUndefined();
    expect(rawMap[legacy.id].name).toBe('طارق');
    expect(repo.loadLegacyBackup(legacy.id)).toEqual(legacy);

    // Calling saveProfile on readonly fallback must NOT overwrite storage
    saveProfile(res.profile, { markActivity: true });
    expect(repo.loadProfilesMap()[legacy.id].name).toBe('طارق');
  });

  it('(ح) does NOT silently overwrite corrupt JSON with a fresh account', () => {
    const corruptRaw = '{corrupt_json_value';
    mem.map.set(STORAGE_KEYS.ACTIVE_USER_ID, 'user_corrupt');
    mem.map.set(STORAGE_KEYS.PROFILES_MAP, corruptRaw);

    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('error');
    expect(res.error?.userMessage).toContain('تالفة');
    // Original raw string untouched
    expect(mem.map.get(STORAGE_KEYS.PROFILES_MAP)).toBe(corruptRaw);

    saveProfile(res.profile, { markActivity: true });
    expect(mem.map.get(STORAGE_KEYS.PROFILES_MAP)).toBe(corruptRaw);
  });

  it('(ط) rejects unknown schemaVersion without modifying stored data', () => {
    const futureProfile = {
      ...createDefaultProfile('user_future'),
      name: 'مستخدم مستقبلي',
      schemaVersion: 99,
    };
    repo.setActiveUserId(futureProfile.id);
    repo.saveProfilesMap({ [futureProfile.id]: futureProfile });

    const res = loadActiveProfileWithStatus();
    expect(res.status).toBe('error');
    expect(res.error?.userMessage).toContain('إصدار غير معروف');
    expect(repo.loadProfilesMap()[futureProfile.id].schemaVersion).toBe(99);
    expect(repo.loadProfilesMap()[futureProfile.id].name).toBe('مستخدم مستقبلي');
  });

  it('(ي) preserves user-entered identity even if all scores/patterns matched exact old seed', () => {
    const seedWithRealIdentity = makeLegacyProfile({
      id: 'user_real_name_only',
      name: 'أحمد بن علي',
      email: 'ahmed@company.sa',
      roleTitle: 'مهندس برمجيات',
    });
    repo.setActiveUserId(seedWithRealIdentity.id);
    repo.saveProfilesMap({ [seedWithRealIdentity.id]: seedWithRealIdentity });

    const res = loadActiveProfileWithStatus();
    expect(res.migrationReason).toBe('migrated_proven_fabricated');
    expect(res.profile.name).toBe('أحمد بن علي');
    expect(res.profile.email).toBe('ahmed@company.sa');
    expect(res.profile.roleTitle).toBe('مهندس برمجيات');
    expect(res.profile.xp).toBe(0);
    expect(res.profile.cognitiveAssessmentStatus).toBe('UNMEASURED');
  });

  it('(ل) explicit reset after migration clears profile, backup, sessions, and keeps schemaVersion 2', () => {
    const legacy = makeLegacyProfile({ id: 'user_reset_after_mig', name: 'ليلى' });
    repo.setActiveUserId(legacy.id);
    repo.saveProfilesMap({ [legacy.id]: legacy });

    const migrated = loadActiveProfileWithStatus();
    expect(migrated.status).toBe('migrated');
    expect(repo.loadLegacyBackup(legacy.id)).not.toBeNull();

    const reset = resetAllUserData(legacy.id);
    expect(reset.schemaVersion).toBe(CURRENT_DATA_SCHEMA_VERSION);
    expect(reset.xp).toBe(0);
    expect(reset.streakDays).toBe(0);
    expect(reset.lastActiveDate).toBeNull();
    expect(reset.legacyUnverifiedSnapshot).toBeUndefined();
    expect(repo.loadLegacyBackup(legacy.id)).toBeNull();
  });

  it('first real activity updates only measured skills with zero 70% blending and guards duplicate completion', () => {
    const fresh = createDefaultProfile('user_first_flow');
    const scenario = ALL_SCENARIOS[0];
    const session1 = runScenarioToCompletion(scenario.id, 1);
    const report1 = generateFinalAnalysisReport(scenario, session1);

    const afterFirst = recordCompletedScenarioImpact(fresh, scenario, session1, report1);
    expect(afterFirst.xp).toBeGreaterThanOrEqual(report1.xpEarned);
    expect(afterFirst.lastActiveDate).not.toBeNull();
    expect(afterFirst.processedSessionIds).toEqual([session1.id]);

    for (const sk of SKILL_ORDER) {
      if (report1.skillBreakdown[sk] !== null) {
        expect(afterFirst.cumulativeSkillScores[sk]).toBe(Math.round(report1.skillBreakdown[sk]!));
        expect(afterFirst.skillEvidenceCounts?.[sk]).toBe(1);
        expect(getSkillMeasurementStatus(afterFirst.cumulativeSkillScores[sk], 1)).toBe(
          'PRELIMINARY'
        );
      } else {
        expect(afterFirst.cumulativeSkillScores[sk]).toBeNull();
        expect(afterFirst.skillEvidenceCounts?.[sk]).toBe(0);
        expect(getSkillMeasurementStatus(afterFirst.cumulativeSkillScores[sk], 0)).toBe(
          'UNMEASURED'
        );
      }
    }

    // Repeated call with SAME session.id must be a strict NO-OP
    const duplicate = recordCompletedScenarioImpact(afterFirst, scenario, session1, report1);
    expect(duplicate).toEqual(afterFirst);

    // Repeating same scenario in a NEW session.id IS allowed and records legitimately
    const session2 = runScenarioToCompletion(scenario.id, 2);
    expect(session2.id).not.toBe(session1.id);
    const report2 = generateFinalAnalysisReport(scenario, session2);
    const afterSecond = recordCompletedScenarioImpact(afterFirst, scenario, session2, report2);
    expect(afterSecond.processedSessionIds).toHaveLength(2);
    expect(afterSecond.skillHistory).toHaveLength(2);
    expect(afterSecond.xp).toBeGreaterThan(afterFirst.xp);

    // Micro-game duplicate result ID is ignored; new game ID is accepted
    const g1 = evaluateMicroGameResult({
      gameType: 'fact_filter',
      mode: 'warmup',
      accuracyRate: 83.3,
      reactionTimes: [1500, 1800],
      impulsivityIndex: null,
      workingMemoryRetention: null,
      id: 'mg_dup_check',
    });
    const afterGame = recordMicroGameResult(afterSecond, g1, false);
    const dupGame = recordMicroGameResult(afterGame, g1, false);
    expect(dupGame).toEqual(afterGame);
    expect(afterGame.behavioralTelemetry?.totalGamesPlayed).toBe(1);
    expect(afterGame.behavioralTelemetry?.impulseControlScore).toBeNull();
    expect(afterGame.behavioralTelemetry?.workingMemoryScore).toBeNull();
  });

  it('produces safe display values (no NaN, Infinity, null%, undefined%, or fake 70%) across all measurement states', () => {
    const empty = {
      logical_analysis: null,
      critical_thinking: null,
      alternative_generation: null,
      consequence_foresight: null,
      stakeholder_empathy: null,
      cognitive_flexibility: null,
    };
    const zeroOnly = { ...empty, logical_analysis: 0 };
    const partial = { ...empty, logical_analysis: 80, critical_thinking: 60 };

    expect(calculateWeightedSkillScore(empty)).toBeNull();
    expect(calculateWeightedSkillScore(zeroOnly)).toBe(0);
    expect(calculateWeightedSkillScore(partial)).toBe(70);

    for (const status of ['UNMEASURED', 'PRELIMINARY', 'MEASURED'] as const) {
      const label = getMeasurementStatusLabel(status);
      expect(label).not.toMatch(/NaN|Infinity|null|undefined/);
      expect(label.length).toBeGreaterThan(3);
    }

    // Direct call to runLegacyMigrationIfNeeded on already-v2 profile does not create backup
    const v2Profile = createDefaultProfile('u_v2_direct');
    const directRes = runLegacyMigrationIfNeeded(repo, v2Profile.id, v2Profile, ALL_SCENARIOS);
    expect(directRes.migrated).toBe(false);
    expect(directRes.backupCreated).toBe(false);
  });
});
