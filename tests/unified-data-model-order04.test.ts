import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ASSESSMENT_RULES_VERSION,
  CONTENT_BASELINE_VERSION,
  CURRENT_DATA_SCHEMA_VERSION,
  ENGINE_VERSION,
  LEGACY_UNKNOWN_VERSION,
} from '../src/core/constants';
import {
  computeNextStreakDays,
  diffCalendarDays,
  getCalendarDateString,
  isValidCalendarDate,
  isValidIsoTimestamp,
} from '../src/core/dateTime';
import { canTransitionActivityStatus } from '../src/core/evidenceModel';
import {
  ENTITY_ID_PREFIXES,
  generateEntityId,
  isValidEntityId,
  type EntityIdKind,
} from '../src/core/idGenerator';
import {
  findDuplicateIds,
  isFiniteScore,
  validateActivityRecord,
  validateCognitiveEvidence,
  validateUserProfileCore,
} from '../src/core/validation';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import {
  createScenarioSession,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../src/engines/decisionEngine';
import { evaluateMicroGameResult } from '../src/engines/microGameEngine';
import { generateFinalAnalysisReport } from '../src/engines/scoringEngine';
import {
  type KeyValueStorage,
  LocalStorageUserDataRepository,
} from '../src/repositories/localStorageUserDataRepository';
import {
  buildExerciseActivityRecord,
  buildLessonActivityRecord,
} from '../src/services/evidenceTrackingService';
import {
  LEGACY_SEED_SIGNATURE,
} from '../src/services/legacyMigrationService';
import {
  createDefaultProfile,
  loadActiveProfileWithStatus,
  recordCompletedScenarioImpact,
  recordMicroGameResult,
  saveProfile,
  setUserDataRepository,
} from '../src/services/storageService';
import type { ScenarioSession, UserProfile } from '../src/types/bousalah';

function createMemoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function runScenarioToEnd(scenarioId: string, attemptNumber = 1, userId = 'usr_test'): ScenarioSession {
  const scenario = ALL_SCENARIOS.find((s) => s.id === scenarioId) ?? ALL_SCENARIOS[0];
  let session = createScenarioSession(scenario, attemptNumber, userId);
  let guard = 0;
  while (session.status !== 'completed' && guard < 20) {
    guard += 1;
    const node = scenario.nodes[session.currentNodeId];
    if (node.additionalInfoAvailable) {
      session = requestAdditionalNodeInfo(scenario, session);
    }
    if (node.options?.length) {
      session = submitNodeDecision(
        scenario,
        session,
        node.options[0].id,
        'لأن هذا القرار يؤثر على الفريق والبدائل ومخاطر المستقبل.'
      ).updatedSession;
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

describe('Order 04 — Unified Data Model, Evidence Architecture & Streak Integrity', () => {
  let repo: LocalStorageUserDataRepository;

  beforeEach(() => {
    repo = new LocalStorageUserDataRepository(createMemoryStorage());
    setUserDataRepository(repo);
  });

  afterEach(() => {
    setUserDataRepository(new LocalStorageUserDataRepository());
  });

  it('generates unique, prefixed, non-PII entity IDs for all 14 canonical kinds', () => {
    const kinds = Object.keys(ENTITY_ID_PREFIXES) as EntityIdKind[];
    expect(kinds).toHaveLength(14);
    const seen = new Set<string>();
    for (const kind of kinds) {
      const id1 = generateEntityId(kind, 'sample');
      const id2 = generateEntityId(kind, 'sample');
      expect(id1).not.toBe(id2);
      expect(id1.startsWith(`${ENTITY_ID_PREFIXES[kind]}_`)).toBe(true);
      expect(isValidEntityId(id1)).toBe(true);
      expect(seen.has(id1)).toBe(false);
      seen.add(id1);
    }
    expect(isValidEntityId('user@example.com')).toBe(false);
    expect(isValidEntityId('has space')).toBe(false);
    expect(isValidEntityId('')).toBe(false);
  });

  it('enforces activity lifecycle transitions strictly', () => {
    expect(canTransitionActivityStatus('NOT_STARTED', 'IN_PROGRESS')).toBe(true);
    expect(canTransitionActivityStatus('NOT_STARTED', 'COMPLETED')).toBe(false);
    expect(canTransitionActivityStatus('IN_PROGRESS', 'COMPLETED')).toBe(true);
    expect(canTransitionActivityStatus('IN_PROGRESS', 'ABANDONED')).toBe(true);
    expect(canTransitionActivityStatus('ABANDONED', 'IN_PROGRESS')).toBe(true);
    expect(canTransitionActivityStatus('COMPLETED', 'INVALIDATED')).toBe(true);
    expect(canTransitionActivityStatus('INVALIDATED', 'COMPLETED')).toBe(false);
  });

  it('validates date/time policy and fixes qualifying-activity streakDays calculation across all edge cases', () => {
    expect(isValidCalendarDate('2026-12-21')).toBe(true);
    expect(isValidCalendarDate('2026-02-30')).toBe(false);
    expect(isValidCalendarDate('21/12/2026')).toBe(false);
    expect(isValidIsoTimestamp('2026-12-21T09:50:12.000Z')).toBe(true);
    expect(isValidIsoTimestamp('not-a-date')).toBe(false);
    expect(diffCalendarDays('2026-12-20', '2026-12-21')).toBe(1);
    expect(getCalendarDateString(new Date('2026-12-21T23:30:00.000Z'), 'UTC')).toBe('2026-12-21');
    expect(getCalendarDateString(new Date('2026-12-21T23:30:00.000Z'), 'Asia/Riyadh')).toBe('2026-12-22');

    // First qualifying activity -> 1
    expect(computeNextStreakDays(null, 0, '2026-12-21')).toBe(1);
    // Multiple activities on same day -> preserve
    expect(computeNextStreakDays('2026-12-21', 1, '2026-12-21')).toBe(1);
    expect(computeNextStreakDays('2026-12-21', 3, '2026-12-21')).toBe(3);
    // Consecutive next day -> +1
    expect(computeNextStreakDays('2026-12-21', 1, '2026-12-22')).toBe(2);
    // Skipped day (gap >= 2) -> reset to 1
    expect(computeNextStreakDays('2026-12-21', 4, '2026-12-23')).toBe(1);
    // Backward clock/timezone shift -> preserve without penalizing
    expect(computeNextStreakDays('2026-12-22', 3, '2026-12-21')).toBe(3);

    // Integration via saveProfile: markActivity=false does NOT start streak
    const fresh = createDefaultProfile('usr_streak_test');
    const savedNoActivity = saveProfile(fresh, { markActivity: false, activityDate: '2026-12-21' });
    expect(savedNoActivity.streakDays).toBe(0);
    expect(savedNoActivity.lastActiveDate).toBeNull();

    // First qualifying activity starts streak at 1
    const day1 = saveProfile(savedNoActivity, { markActivity: true, activityDate: '2026-12-21' });
    expect(day1.streakDays).toBe(1);
    expect(day1.lastActiveDate).toBe('2026-12-21');

    // Second activity same day keeps 1
    const day1Again = saveProfile(day1, { markActivity: true, activityDate: '2026-12-21' });
    expect(day1Again.streakDays).toBe(1);

    // Next day increments to 2
    const day2 = saveProfile(day1Again, { markActivity: true, activityDate: '2026-12-22' });
    expect(day2.streakDays).toBe(2);

    // Gap resets to 1
    const day5 = saveProfile(day2, { markActivity: true, activityDate: '2026-12-25' });
    expect(day5.streakDays).toBe(1);
  });

  it('traces prof_01 activity, 6-skill evidence mapping, pattern observations, streak, and exact 107+40=147 XP breakdown', () => {
    const scenario = ALL_SCENARIOS.find((s) => s.id === 'prof_01')!;
    const fresh = createDefaultProfile('usr_prof01_trace');
    const session = runScenarioToEnd('prof_01', 1, fresh.id);
    const report = generateFinalAnalysisReport(scenario, session);

    expect(session.scenarioVersion).toBe(CONTENT_BASELINE_VERSION);
    expect(session.engineVersion).toBe(ENGINE_VERSION);
    expect(session.assessmentVersion).toBe(ASSESSMENT_RULES_VERSION);
    expect(session.userId).toBe(fresh.id);
    expect(session.decisions.every((d) => isValidEntityId(d.decisionId))).toBe(true);
    expect(session.decisions.every((d) => Array.isArray(d.availableOptionIds) && d.availableOptionIds.length > 0)).toBe(true);

    const after = recordCompletedScenarioImpact(fresh, scenario, session, report);
    // Streak bug fixed: first qualifying activity starts streak at 1
    expect(after.streakDays).toBe(1);
    expect(after.lastActiveDate).not.toBeNull();

    // Exact XP provenance: 107 scenario + 40 milestone_first_compass = 147
    expect(report.xpEarned).toBe(107);
    expect(after.xp).toBe(147);
    const txTotal = (after.xpTransactions ?? []).reduce((acc, tx) => acc + tx.amount, 0);
    expect(txTotal).toBe(147);
    expect(after.xpTransactions?.some((t) => t.sourceType === 'scenario_completion' && t.amount === 107)).toBe(true);
    expect(after.xpTransactions?.some((t) => t.sourceType === 'achievement_reward' && t.amount === 40)).toBe(true);

    // Activity record valid and linked
    expect(after.activityRecords).toHaveLength(1);
    const act = after.activityRecords![0];
    expect(validateActivityRecord(act).valid).toBe(true);
    expect(act.activityType).toBe('scenario_completed');

    // Evidence mapping honestly differentiates target vs broad rubric skills
    const evList = after.evidenceRecords ?? [];
    expect(evList).toHaveLength(6);
    for (const ev of evList) {
      expect(validateCognitiveEvidence(ev).valid).toBe(true);
      expect(ev.activityId).toBe(act.activityId);
      expect(ev.sessionId).toBe(session.id);
      if (scenario.targetSkills.includes(ev.skillId)) {
        expect(ev.mappingStatus).toBe('direct_rubric');
      } else {
        expect(ev.mappingStatus).toBe('broad_rubric_estimate');
      }
    }

    // Pattern observation recorded with decisionId linkage
    expect(after.patternObservations?.length).toBeGreaterThan(0);
    expect(after.patternObservations![0].sessionId).toBe(session.id);
    expect(isValidEntityId(after.patternObservations![0].decisionId)).toBe(true);

    // Idempotency: re-running same session produces zero duplicate activities/evidence/XP/observations
    const dup = recordCompletedScenarioImpact(after, scenario, session, report);
    expect(dup).toEqual(after);
    expect(validateUserProfileCore(after).valid).toBe(true);
  });

  it('separates raw micro-game performance from indirect unvalidated cognitive evidence mapping', () => {
    const fresh = createDefaultProfile('usr_mg_sep');
    const game = evaluateMicroGameResult({
      gameType: 'impulse_radar',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1200],
      impulsivityIndex: 0,
      workingMemoryRetention: null,
      timestamp: '2026-12-21T10:00:00.000Z',
    });
    expect(isValidEntityId(game.id)).toBe(true);

    const after = recordMicroGameResult(fresh, game, false);
    expect(after.streakDays).toBe(1);
    // Raw game result preserved separately
    expect(after.behavioralTelemetry?.recentResults[0]).toEqual(game);
    // Activity record is microgame_completed
    expect(after.activityRecords).toHaveLength(1);
    expect(after.activityRecords![0].activityType).toBe('microgame_completed');
    // Derived evidence explicitly flagged as indirect legacy unvalidated link
    expect(after.evidenceRecords).toHaveLength(1);
    const ev = after.evidenceRecords![0];
    expect(ev.sourceType).toBe('microgame_indirect');
    expect(ev.mappingStatus).toBe('legacy_unvalidated_mapping');
    expect(ev.sourceContentVersion).toBe(LEGACY_UNKNOWN_VERSION);
    expect(validateCognitiveEvidence(ev).valid).toBe(true);

    // Duplicate microgame ID is ignored
    const dup = recordMicroGameResult(after, game, false);
    expect(dup).toEqual(after);
  });

  it('keeps lesson and exercise activity records distinct from cognitive evidence and mastery', () => {
    const lessonAct = buildLessonActivityRecord('usr_learn', 'acad_first_principles', 25, '2026-12-21T10:00:00.000Z');
    const exAct = buildExerciseActivityRecord('usr_learn', 'ex_01', 30, '2026-12-21T10:05:00.000Z');
    expect(validateActivityRecord(lessonAct).valid).toBe(true);
    expect(validateActivityRecord(exAct).valid).toBe(true);
    expect(lessonAct.sourceType).toBe('learning_activity_check');
    expect(exAct.sourceType).toBe('lab_exercise');
  });

  it('rejects invalid runtime values, duplicate IDs, and promoting legacy_unverified to MEASURED', () => {
    expect(isFiniteScore(0)).toBe(true);
    expect(isFiniteScore(100)).toBe(true);
    expect(isFiniteScore(NaN)).toBe(false);
    expect(isFiniteScore(Infinity)).toBe(false);
    expect(isFiniteScore(-1)).toBe(false);
    expect(isFiniteScore(101)).toBe(false);
    expect(findDuplicateIds(['a', 'b', 'a'])).toEqual(['a']);

    const badEvidence = validateCognitiveEvidence({
      evidenceId: 'evd_bad_1',
      userId: 'usr_1',
      skillId: 'logical_analysis',
      activityId: 'act_1',
      sourceType: 'legacy_unverified',
      sourceContentId: 'prof_01',
      sourceContentVersion: LEGACY_UNKNOWN_VERSION,
      observedAt: '2026-12-21T10:00:00.000Z',
      measurementValue: 74,
      measurementScale: '0_100',
      assessmentMethod: 'legacy',
      assessmentVersion: LEGACY_UNKNOWN_VERSION,
      evidenceStatus: 'MEASURED',
      mappingStatus: 'legacy_unvalidated_mapping',
    });
    expect(badEvidence.valid).toBe(false);

    const badProfile = {
      ...createDefaultProfile('usr_bad'),
      schemaVersion: 99,
      xp: -10,
      cumulativeSkillScores: {
        ...createDefaultProfile('usr_bad').cumulativeSkillScores,
        logical_analysis: 150,
      },
      processedSessionIds: ['s1', 's1'],
    };
    const res = validateUserProfileCore(badProfile);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('keeps legacy isolated values out of evidenceRecords and verifies daily_05 typo fix', () => {
    const legacy: UserProfile = {
      id: 'usr_legacy_o4',
      name: 'منى',
      email: 'mona@example.com',
      roleTitle: '',
      onboardingCompleted: false,
      preferences: { preferredWorlds: [], preferredDifficulty: 3, sessionMinutes: 10, goals: [] },
      xp: 190,
      level: 2,
      levelTitle: 'المستكشف',
      streakDays: 2,
      lastActiveDate: '2026-12-19',
      completedScenarioIds: [],
      completedLessonIds: [],
      completedExerciseIds: [],
      unlockedAchievementIds: [],
      cumulativeSkillScores: { ...LEGACY_SEED_SIGNATURE.SKILLS },
      skillHistory: [],
      patternCounts: { ...LEGACY_SEED_SIGNATURE.PATTERNS },
    };
    repo.setActiveUserId(legacy.id);
    repo.saveProfilesMap({ [legacy.id]: legacy });

    const loaded = loadActiveProfileWithStatus();
    expect(loaded.status).toBe('migrated');
    expect(loaded.profile.schemaVersion).toBe(CURRENT_DATA_SCHEMA_VERSION);
    expect(loaded.profile.legacyUnverifiedSnapshot?.classification).toBe('unverified_isolated');
    expect(loaded.profile.evidenceRecords ?? []).toEqual([]);
    expect(validateUserProfileCore(loaded.profile).valid).toBe(true);

    // Confirm daily_05 typo is fixed to existing academy lesson
    const daily05 = ALL_SCENARIOS.find((s) => s.id === 'daily_05')!;
    const lessonIds = new Set(ACADEMY_LESSONS.map((l) => l.id));
    expect(daily05.relatedAcademyLessonIds).toContain('acad_logical_fallacies');
    expect(daily05.relatedAcademyLessonIds.every((id) => lessonIds.has(id))).toBe(true);
  });
});
