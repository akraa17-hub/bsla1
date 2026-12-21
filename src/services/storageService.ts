import { CURRENT_DATA_SCHEMA_VERSION } from '../core/constants';
import {
  type CalendarDate,
  computeNextStreakDays,
  getCalendarDateString,
} from '../core/dateTime';
import { SKILL_ORDER } from '../core/cognitiveFramework';
import { StorageError } from '../core/errors';
import { ALL_SCENARIOS } from '../data/scenarios';
import { evaluateNewAchievements, resolveLevelFromXp } from '../engines/achievementEngine';
import { LocalStorageUserDataRepository } from '../repositories/localStorageUserDataRepository';
import type { UserDataRepository } from '../repositories/userDataRepository';
import {
  appendWithCap,
  buildMicroGameActivityRecord,
  buildMicroGameIndirectEvidenceRecord,
  buildScenarioActivityRecord,
  buildScenarioPatternObservations,
  buildScenarioSkillEvidenceRecords,
  buildXpTransaction,
  MAX_STORED_ACTIVITY_RECORDS,
  MAX_STORED_EVIDENCE_RECORDS,
  MAX_STORED_PATTERN_OBSERVATIONS,
  MAX_STORED_XP_TRANSACTIONS,
} from './evidenceTrackingService';
import { runLegacyMigrationIfNeeded } from './legacyMigrationService';
import {
  BehavioralTelemetryProfile,
  CognitiveSkillId,
  FinalAnalysisReport,
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
  ThinkingPatternType,
  UserProfile,
} from '../types/bousalah';

let activeRepository: UserDataRepository = new LocalStorageUserDataRepository();

export function setUserDataRepository(repo: UserDataRepository): void {
  activeRepository = repo;
}

export function getUserDataRepository(): UserDataRepository {
  return activeRepository;
}

export type StorageErrorListener = (error: StorageError) => void;
let storageErrorListener: StorageErrorListener | null = null;

export function setStorageErrorListener(listener: StorageErrorListener | null): void {
  storageErrorListener = listener;
}

function reportStorageFailure(err: unknown): void {
  const typed =
    err instanceof StorageError
      ? err
      : new StorageError('تعذر إتمام عملية التخزين المحلي.', err);
  if (storageErrorListener) {
    storageErrorListener(typed);
  } else if (typeof console !== 'undefined') {
    console.warn('[BOUSALAH Storage]', typed.userMessage);
  }
}

export function createDefaultProfile(
  id = 'user_default',
  name = '',
  email = ''
): UserProfile {
  return {
    id,
    schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    name,
    email,
    roleTitle: '',
    onboardingCompleted: false,
    preferences: {
      preferredWorlds: [],
      preferredDifficulty: 3,
      sessionMinutes: 10,
      goals: [],
    },
    xp: 0,
    level: 1,
    levelTitle: resolveLevelFromXp(0).title,
    streakDays: 0,
    lastActiveDate: null,
    cognitiveAssessmentStatus: 'UNMEASURED',
    completedScenarioIds: [],
    completedLessonIds: [],
    completedExerciseIds: [],
    unlockedAchievementIds: [],
    processedSessionIds: [],
    processedMicroGameIds: [],
    identityLink: {
      identityScope: 'local_only',
      externalAuthUserId: null,
    },
    activityRecords: [],
    evidenceRecords: [],
    patternObservations: [],
    xpTransactions: [],
    cumulativeSkillScores: {
      logical_analysis: null,
      critical_thinking: null,
      alternative_generation: null,
      consequence_foresight: null,
      stakeholder_empathy: null,
      cognitive_flexibility: null,
    },
    skillEvidenceCounts: {
      logical_analysis: 0,
      critical_thinking: 0,
      alternative_generation: 0,
      consequence_foresight: 0,
      stakeholder_empathy: 0,
      cognitive_flexibility: 0,
    },
    skillHistory: [],
    patternCounts: {
      rushed_closure: 0,
      risk_aversion: 0,
      stakeholder_blindness: 0,
      sunk_cost_rigidity: 0,
      analysis_paralysis: 0,
      short_termism: 0,
    },
  };
}

function resolveAssessmentStatus(
  evidenceCounts: Record<CognitiveSkillId, number>
): 'UNMEASURED' | 'PRELIMINARY' | 'MEASURED' {
  const counts = Object.values(evidenceCounts);
  if (counts.every((c) => c === 0)) return 'UNMEASURED';
  if (counts.some((c) => c >= 3)) return 'MEASURED';
  return 'PRELIMINARY';
}

function normalizeEvidenceCounts(
  existing?: Partial<Record<CognitiveSkillId, number>>
): Record<CognitiveSkillId, number> {
  return {
    logical_analysis: existing?.logical_analysis ?? 0,
    critical_thinking: existing?.critical_thinking ?? 0,
    alternative_generation: existing?.alternative_generation ?? 0,
    consequence_foresight: existing?.consequence_foresight ?? 0,
    stakeholder_empathy: existing?.stakeholder_empathy ?? 0,
    cognitive_flexibility: existing?.cognitive_flexibility ?? 0,
  };
}

export interface LoadProfileResult {
  profile: UserProfile;
  status: 'fresh' | 'loaded' | 'migrated' | 'error';
  migrationReason?: string;
  error?: StorageError;
}

/**
 * Loads the active user profile, automatically running safe legacy migration
 * when schemaVersion is missing or < CURRENT_DATA_SCHEMA_VERSION.
 * Never overwrites corrupt JSON or unknown schema versions silently.
 */
export function loadActiveProfileWithStatus(
  scenarios: Scenario[] = ALL_SCENARIOS
): LoadProfileResult {
  try {
    const activeId = activeRepository.getActiveUserId();
    const map = activeRepository.loadProfilesMap();
    if (map[activeId]) {
      const migration = runLegacyMigrationIfNeeded(
        activeRepository,
        activeId,
        map[activeId],
        scenarios
      );
      return {
        profile: migration.profile,
        status: migration.migrated ? 'migrated' : 'loaded',
        migrationReason: migration.migrated ? migration.reason : undefined,
      };
    }
    const initial = createDefaultProfile(activeId);
    saveProfile(initial, { markActivity: false });
    return { profile: initial, status: 'fresh' };
  } catch (err) {
    const typed =
      err instanceof StorageError
        ? err
        : new StorageError('تعذرت قراءة ملف المستخدم المحلي. لم يتم استبدال بياناتك.', err);
    reportStorageFailure(typed);
    return {
      profile: createDefaultProfile('user_readonly_fallback'),
      status: 'error',
      error: typed,
    };
  }
}

export function loadActiveProfile(): UserProfile {
  return loadActiveProfileWithStatus().profile;
}

export function saveProfile(
  profile: UserProfile,
  options?: { markActivity?: boolean; activityDate?: CalendarDate }
): UserProfile {
  // Never overwrite corrupt or unknown-version localStorage with an in-memory fallback
  if (profile.id === 'user_readonly_fallback') {
    return profile;
  }
  try {
    const markActivity = options?.markActivity ?? false;
    const activityDate = options?.activityDate ?? getCalendarDateString();
    const lvlInfo = resolveLevelFromXp(profile.xp);
    const updated: UserProfile = {
      ...profile,
      schemaVersion: profile.schemaVersion ?? CURRENT_DATA_SCHEMA_VERSION,
      level: lvlInfo.level,
      levelTitle: lvlInfo.title,
      streakDays: markActivity
        ? computeNextStreakDays(profile.lastActiveDate, profile.streakDays, activityDate)
        : profile.streakDays,
      lastActiveDate: markActivity
        ? activityDate
        : profile.lastActiveDate ?? null,
    };

    const newAchievements = evaluateNewAchievements(updated);
    if (newAchievements.length > 0) {
      const nowIso = new Date().toISOString();
      const bonusXp = newAchievements.reduce((acc, a) => acc + a.xpReward, 0);
      updated.xp += bonusXp;
      updated.unlockedAchievementIds = [
        ...updated.unlockedAchievementIds,
        ...newAchievements.map((a) => a.id),
      ];
      const existingTxKeys = new Set((updated.xpTransactions ?? []).map((t) => t.idempotencyKey));
      const rewardTxs = newAchievements
        .map((a) =>
          buildXpTransaction({
            userId: updated.id,
            sourceType: 'achievement_reward',
            amount: a.xpReward,
            reason: `مكافأة إنجاز: ${a.title} (${a.id})`,
            grantedAt: nowIso,
            idempotencyKey: `achievement_reward:${updated.id}:${a.id}`,
          })
        )
        .filter((tx) => !existingTxKeys.has(tx.idempotencyKey));
      if (rewardTxs.length > 0) {
        updated.xpTransactions = appendWithCap(
          updated.xpTransactions,
          rewardTxs,
          MAX_STORED_XP_TRANSACTIONS
        );
      }
      const nextLvl = resolveLevelFromXp(updated.xp);
      updated.level = nextLvl.level;
      updated.levelTitle = nextLvl.title;
    }

    const map = activeRepository.loadProfilesMap();
    map[updated.id] = updated;
    activeRepository.saveProfilesMap(map);
    activeRepository.setActiveUserId(updated.id);
    return updated;
  } catch (err) {
    reportStorageFailure(err);
    return profile;
  }
}

/**
 * Strict persistence variant for flows (such as Baseline Assessment, Order 06)
 * that must never claim a save succeeded if storage throws.
 */
export function persistProfileStrict(
  profile: UserProfile,
  options?: { markActivity?: boolean; activityDate?: CalendarDate }
): UserProfile {
  if (profile.id === 'user_readonly_fallback') {
    throw new StorageError('التخزين المحلي في وضع القراءة فقط حاليًا. تعذر حفظ البيانات.');
  }
  const markActivity = options?.markActivity ?? false;
  const activityDate = options?.activityDate ?? getCalendarDateString();
  const lvlInfo = resolveLevelFromXp(profile.xp);
  const updated: UserProfile = {
    ...profile,
    schemaVersion: profile.schemaVersion ?? CURRENT_DATA_SCHEMA_VERSION,
    level: lvlInfo.level,
    levelTitle: lvlInfo.title,
    streakDays: markActivity
      ? computeNextStreakDays(profile.lastActiveDate, profile.streakDays, activityDate)
      : profile.streakDays,
    lastActiveDate: markActivity ? activityDate : profile.lastActiveDate ?? null,
  };
  const map = activeRepository.loadProfilesMap();
  map[updated.id] = updated;
  activeRepository.saveProfilesMap(map);
  activeRepository.setActiveUserId(updated.id);
  return updated;
}

export function loadUserSessions(userId: string): ScenarioSession[] {
  try {
    return activeRepository.loadSessions(userId);
  } catch (err) {
    reportStorageFailure(err);
    return [];
  }
}

export function saveUserSession(userId: string, session: ScenarioSession): ScenarioSession[] {
  try {
    const sessions = loadUserSessions(userId);
    const idx = sessions.findIndex((s) => s.id === session.id);
    let next: ScenarioSession[];
    if (idx >= 0) {
      next = [...sessions];
      next[idx] = session;
    } else {
      next = [session, ...sessions];
    }
    activeRepository.saveSessions(userId, next);
    return next;
  } catch (err) {
    reportStorageFailure(err);
    return [session];
  }
}

/**
 * Updates user profile metrics after completing a scenario and generating its Final Analysis Report.
 */
export function recordCompletedScenarioImpact(
  profile: UserProfile,
  scenario: Scenario,
  session: ScenarioSession,
  report: FinalAnalysisReport
): UserProfile {
  // Idempotency guard: prevent duplicate XP, pattern increments, history entries,
  // or skill re-blending when the same completed session is processed more than once.
  const alreadyProcessedSessions = profile.processedSessionIds ?? [];
  if (alreadyProcessedSessions.includes(session.id)) {
    return profile;
  }

  const isCompletedAlready = profile.completedScenarioIds.includes(scenario.id);
  const completedScenarioIds = isCompletedAlready
    ? profile.completedScenarioIds
    : [...profile.completedScenarioIds, scenario.id];

  // Update ONLY skills that have actual evidence from this scenario report.
  // First measurement uses the actual evidence score directly (no blending with 70).
  const newCumulative = { ...profile.cumulativeSkillScores };
  const nextEvidenceCounts = normalizeEvidenceCounts(profile.skillEvidenceCounts);

  for (const skillId of SKILL_ORDER) {
    const curr = report.skillBreakdown[skillId];
    if (curr === null || curr === undefined || Number.isNaN(curr)) {
      continue;
    }
    const prev = profile.cumulativeSkillScores[skillId];
    if (prev === null || prev === undefined || Number.isNaN(prev)) {
      newCumulative[skillId] = Math.round(curr);
    } else {
      newCumulative[skillId] = Math.round(prev * 0.65 + curr * 0.35);
    }
    nextEvidenceCounts[skillId] += 1;
  }

  // Update pattern counts from chosen options
  const newPatternCounts: Record<ThinkingPatternType, number> = {
    ...profile.patternCounts,
  };
  for (const d of session.decisions) {
    const node = scenario.nodes[d.nodeId];
    const opt = node?.options?.find((o) => o.id === d.optionId);
    if (opt?.patternSignal) {
      newPatternCounts[opt.patternSignal] = (newPatternCounts[opt.patternSignal] ?? 0) + 1;
    }
  }

  const nowIso = new Date().toISOString();
  const activityDate = getCalendarDateString(new Date(nowIso));
  const nextHistory = [
    ...profile.skillHistory,
    {
      date: activityDate,
      sessionId: session.id,
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      decisionQuality: report.overallDecisionQuality,
      outcomeQuality: report.overallOutcomeQuality,
      skills: report.skillBreakdown,
    },
  ];

  const activityRecord = buildScenarioActivityRecord(
    profile.id,
    scenario,
    session,
    report,
    nowIso
  );
  const evidenceRecords = buildScenarioSkillEvidenceRecords(
    profile.id,
    scenario,
    session,
    report,
    activityRecord.activityId,
    nowIso
  );
  const patternObservations = buildScenarioPatternObservations(
    profile.id,
    scenario,
    session,
    activityRecord.activityId,
    nowIso
  );
  const xpTx = buildXpTransaction({
    userId: profile.id,
    sourceType: 'scenario_completion',
    amount: report.xpEarned,
    reason: `إتمام سيناريو: ${scenario.title} (${scenario.id})`,
    activityId: activityRecord.activityId,
    grantedAt: nowIso,
    idempotencyKey: `xp:${activityRecord.idempotencyKey}`,
  });

  const updatedProfile: UserProfile = {
    ...profile,
    schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    xp: profile.xp + report.xpEarned,
    completedScenarioIds,
    processedSessionIds: [...alreadyProcessedSessions, session.id],
    cumulativeSkillScores: newCumulative,
    skillEvidenceCounts: nextEvidenceCounts,
    cognitiveAssessmentStatus: resolveAssessmentStatus(nextEvidenceCounts),
    skillHistory: nextHistory,
    patternCounts: newPatternCounts,
    activityRecords: appendWithCap(
      profile.activityRecords,
      [activityRecord],
      MAX_STORED_ACTIVITY_RECORDS
    ),
    evidenceRecords: appendWithCap(
      profile.evidenceRecords,
      evidenceRecords,
      MAX_STORED_EVIDENCE_RECORDS
    ),
    patternObservations: appendWithCap(
      profile.patternObservations,
      patternObservations,
      MAX_STORED_PATTERN_OBSERVATIONS
    ),
    xpTransactions: appendWithCap(
      profile.xpTransactions,
      [xpTx],
      MAX_STORED_XP_TRANSACTIONS
    ),
  };

  return saveProfile(updatedProfile, { markActivity: true, activityDate });
}

/**
 * Updates user profile quick-exercise indicators, targeted skill, and pattern counts
 * using ONLY actual data emitted by the completed micro-game.
 * Never seeds artificial reaction times or scores for unplayed games.
 */
export function recordMicroGameResult(
  profile: UserProfile,
  result: MicroGameTelemetryResult,
  completedFullDailyTriad = false
): UserProfile {
  // Idempotency guard: never double-count the same micro-game result ID
  const alreadyProcessedGames = profile.processedMicroGameIds ?? [];
  if (alreadyProcessedGames.includes(result.id)) {
    return profile;
  }

  const prevTelemetry: BehavioralTelemetryProfile = profile.behavioralTelemetry || {
    totalGamesPlayed: 0,
    gamesPlayedByType: {},
    avgReactionTimeMs: null,
    impulseControlScore: null,
    workingMemoryScore: null,
    analyticalFilterScore: null,
    completedDailyTriadDates: [],
    lastTelemetryDiagnosis: '',
    recentResults: [],
  };

  const count = prevTelemetry.totalGamesPlayed;
  const nextTotal = count + 1;
  const nextByType = {
    ...(prevTelemetry.gamesPlayedByType || {}),
    [result.gameType]: (prevTelemetry.gamesPlayedByType?.[result.gameType] ?? 0) + 1,
  };

  // Update avg reaction time only from actual reaction time measurements
  let nextAvgReaction: number | null = prevTelemetry.avgReactionTimeMs;
  if (result.avgReactionTimeMs !== null && !Number.isNaN(result.avgReactionTimeMs)) {
    const prevWithReaction = prevTelemetry.recentResults.filter(
      (r) => r.avgReactionTimeMs !== null
    ).length;
    if (prevTelemetry.avgReactionTimeMs === null || prevWithReaction === 0) {
      nextAvgReaction = Math.round(result.avgReactionTimeMs);
    } else {
      nextAvgReaction = Math.round(
        (prevTelemetry.avgReactionTimeMs * prevWithReaction + result.avgReactionTimeMs) /
          (prevWithReaction + 1)
      );
    }
  }

  // Update only the specific metric measured by this game type; first result sets value directly
  let nextImpulseControl: number | null = prevTelemetry.impulseControlScore;
  if (result.gameType === 'impulse_radar' && result.impulsivityIndex !== null) {
    const measured = Math.round(100 - result.impulsivityIndex);
    nextImpulseControl =
      prevTelemetry.impulseControlScore === null
        ? measured
        : Math.round(prevTelemetry.impulseControlScore * 0.6 + measured * 0.4);
  }

  let nextWorkingMemory: number | null = prevTelemetry.workingMemoryScore;
  if (result.gameType === 'stakeholder_matrix' && result.workingMemoryRetention !== null) {
    const measured = Math.round(result.workingMemoryRetention);
    nextWorkingMemory =
      prevTelemetry.workingMemoryScore === null
        ? measured
        : Math.round(prevTelemetry.workingMemoryScore * 0.6 + measured * 0.4);
  }

  let nextAnalyticalFilter: number | null = prevTelemetry.analyticalFilterScore;
  if (result.gameType === 'fact_filter') {
    const measured = Math.round(result.accuracyRate);
    nextAnalyticalFilter =
      prevTelemetry.analyticalFilterScore === null
        ? measured
        : Math.round(prevTelemetry.analyticalFilterScore * 0.6 + measured * 0.4);
  }

  const today = new Date().toISOString().split('T')[0];
  const nextTriadDates =
    completedFullDailyTriad && !prevTelemetry.completedDailyTriadDates.includes(today)
      ? [...prevTelemetry.completedDailyTriadDates, today]
      : prevTelemetry.completedDailyTriadDates;

  // BOU-024 FIX (Order 07): Micro-games (impulse_radar, stakeholder_matrix, fact_filter)
  // MUST NOT write into cumulativeSkillScores, skillEvidenceCounts, or cognitiveAssessmentStatus.
  // Raw game telemetry, recentResults, XP, and legacy-tagged indirectEvidence are preserved intact.

  // Update pattern counts based strictly on actual game signals (never fabricate on null)
  const updatedPatterns = { ...profile.patternCounts };
  if (result.impulsivityIndex !== null && result.impulsivityIndex >= 50) {
    updatedPatterns.rushed_closure = (updatedPatterns.rushed_closure ?? 0) + 1;
  } else if (result.score >= 80 && (result.mode === 'corrective' || result.mode === 'daily_triad')) {
    const currentCount = updatedPatterns[result.targetedPattern] ?? 0;
    if (currentCount > 1) {
      updatedPatterns[result.targetedPattern] = currentCount - 1;
    }
  }

  const activityRecord = buildMicroGameActivityRecord(profile.id, result);
  const indirectEvidence = buildMicroGameIndirectEvidenceRecord(
    profile.id,
    result,
    activityRecord.activityId
  );
  const xpTxs = [
    buildXpTransaction({
      userId: profile.id,
      sourceType: 'microgame_completion',
      amount: result.xpEarned,
      reason: `إكمال تمرين سريع: ${result.gameType}`,
      activityId: activityRecord.activityId,
      grantedAt: result.timestamp,
      idempotencyKey: `xp:${activityRecord.idempotencyKey}`,
    }),
  ];
  if (completedFullDailyTriad) {
    xpTxs.push(
      buildXpTransaction({
        userId: profile.id,
        sourceType: 'daily_triad_bonus',
        amount: 45,
        reason: `مكافأة إكمال الثلاثية اليومية (${today})`,
        activityId: activityRecord.activityId,
        grantedAt: result.timestamp,
        idempotencyKey: `xp:daily_triad_bonus:${profile.id}:${today}`,
      })
    );
  }

  const nextProfile: UserProfile = {
    ...profile,
    schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    xp: profile.xp + result.xpEarned + (completedFullDailyTriad ? 45 : 0),
    processedMicroGameIds: [...alreadyProcessedGames, result.id],
    patternCounts: updatedPatterns,
    behavioralTelemetry: {
      totalGamesPlayed: nextTotal,
      gamesPlayedByType: nextByType,
      avgReactionTimeMs: nextAvgReaction,
      impulseControlScore: nextImpulseControl,
      workingMemoryScore: nextWorkingMemory,
      analyticalFilterScore: nextAnalyticalFilter,
      completedDailyTriadDates: nextTriadDates,
      lastTelemetryDiagnosis: result.diagnosticSummary,
      recentResults: [result, ...prevTelemetry.recentResults].slice(0, 12),
    },
    activityRecords: appendWithCap(
      profile.activityRecords,
      [activityRecord],
      MAX_STORED_ACTIVITY_RECORDS
    ),
    evidenceRecords: appendWithCap(
      profile.evidenceRecords,
      [indirectEvidence],
      MAX_STORED_EVIDENCE_RECORDS
    ),
    xpTransactions: appendWithCap(
      profile.xpTransactions,
      xpTxs,
      MAX_STORED_XP_TRANSACTIONS
    ),
  };

  return saveProfile(nextProfile, { markActivity: true, activityDate: today });
}

export function loadGeneratedScenarios(userId: string): Scenario[] {
  try {
    return activeRepository.loadGeneratedScenarios(userId);
  } catch (err) {
    reportStorageFailure(err);
    return [];
  }
}

export function saveGeneratedScenario(userId: string, scenario: Scenario): Scenario[] {
  try {
    const existing = loadGeneratedScenarios(userId);
    const filtered = existing.filter((s) => s.id !== scenario.id);
    const next = [scenario, ...filtered];
    activeRepository.saveGeneratedScenarios(userId, next);
    return next;
  } catch (err) {
    reportStorageFailure(err);
    return [scenario];
  }
}

export function deleteGeneratedScenario(userId: string, scenarioId: string): Scenario[] {
  try {
    const existing = loadGeneratedScenarios(userId);
    const next = existing.filter((s) => s.id !== scenarioId);
    activeRepository.saveGeneratedScenarios(userId, next);
    return next;
  } catch (err) {
    reportStorageFailure(err);
    return [];
  }
}

export function resetAllUserData(userId: string): UserProfile {
  try {
    activeRepository.clearUserRecords(userId);
  } catch (err) {
    reportStorageFailure(err);
  }
  const fresh = createDefaultProfile(userId);
  return saveProfile(fresh, { markActivity: false });
}

