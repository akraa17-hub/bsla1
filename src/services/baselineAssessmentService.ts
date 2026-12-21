/**
 * Protected Baseline Assessment Service (Order 06).
 *
 * Persists baseline sessions, responses, and their core CognitiveEvidence
 * inside `profile.baselineAssessment` (OUTSIDE appendWithCap FIFO eviction lists — BOU-023 mitigation)
 * using the existing UserDataRepository / storageService pipeline.
 *
 * Never mutates cumulativeSkillScores, skillEvidenceCounts, behavioralTelemetry, or XP.
 * Never claims save succeeded when storage write throws.
 */

import { StorageError } from '../core/errors';
import type {
  BaselineAssessmentReport,
  BaselineAssessmentSession,
  ProtectedBaselineStore,
  SelfAssessmentRecord,
} from '../core/baselineAssessmentModel';
import {
  completeBaselineSession,
  createBaselineSession,
  generateBaselineReport,
  markBaselineSessionSkipped,
  pauseBaselineSession,
  resumeBaselineSession,
  skipBaselineTask,
  submitBaselineTaskResponse,
  type SubmitTaskResponseInput,
} from '../engines/baselineAssessmentEngine';
import { BASELINE_ASSESSMENT_BANK } from '../data/baselineAssessmentBank';
import {
  appendWithCap,
  MAX_STORED_ACTIVITY_RECORDS,
} from './evidenceTrackingService';
import { persistProfileStrict } from './storageService';
import type { UserProfile } from '../types/bousalah';

export type BaselineServiceResult<T = void> =
  | {
      ok: true;
      profile: UserProfile;
      session?: BaselineAssessmentSession;
      report?: BaselineAssessmentReport;
      data?: T;
      wasDuplicate?: boolean;
    }
  | {
      ok: false;
      error: StorageError;
    };

function emptyStore(): ProtectedBaselineStore {
  return {
    sessions: [],
    activeSessionId: null,
    originalBaselineSessionId: null,
    protectedEvidence: [],
  };
}

export function getProtectedBaselineStore(profile: UserProfile): ProtectedBaselineStore {
  return profile.baselineAssessment ?? emptyStore();
}

export function getActiveBaselineSession(
  profile: UserProfile
): BaselineAssessmentSession | null {
  const store = getProtectedBaselineStore(profile);
  if (!store.activeSessionId) return null;
  return store.sessions.find((s) => s.assessmentSessionId === store.activeSessionId) ?? null;
}

export function getOriginalBaselineSession(
  profile: UserProfile
): BaselineAssessmentSession | null {
  const store = getProtectedBaselineStore(profile);
  if (!store.originalBaselineSessionId) return null;
  return (
    store.sessions.find(
      (s) => s.assessmentSessionId === store.originalBaselineSessionId
    ) ?? null
  );
}

export function getLatestCompletedBaselineSession(
  profile: UserProfile
): BaselineAssessmentSession | null {
  const store = getProtectedBaselineStore(profile);
  const completed = store.sessions.filter((s) => s.status === 'COMPLETED');
  if (completed.length === 0) return null;
  return completed[completed.length - 1];
}

function persistUpdatedStore(
  profile: UserProfile,
  nextStore: ProtectedBaselineStore,
  extraProfilePatch?: Partial<Pick<UserProfile, 'selfAssessment' | 'activityRecords'>>
): UserProfile {
  const nextProfile: UserProfile = {
    ...profile,
    baselineAssessment: nextStore,
    ...(extraProfilePatch ?? {}),
  };
  return persistProfileStrict(nextProfile, { markActivity: false });
}

function wrapStorageError(err: unknown): StorageError {
  return err instanceof StorageError
    ? err
    : new StorageError('تعذر حفظ تقدم التقييم الأولي محليًا.', err);
}

function upsertSession(
  sessions: BaselineAssessmentSession[],
  updated: BaselineAssessmentSession
): BaselineAssessmentSession[] {
  const idx = sessions.findIndex(
    (s) => s.assessmentSessionId === updated.assessmentSessionId
  );
  if (idx === -1) return [...sessions, updated];
  const copy = [...sessions];
  copy[idx] = updated;
  return copy;
}

export function saveSelfAssessmentSeparately(
  profile: UserProfile,
  selfAssessment: SelfAssessmentRecord
): BaselineServiceResult {
  try {
    const saved = persistProfileStrict(
      {
        ...profile,
        selfAssessment,
      },
      { markActivity: false }
    );
    return { ok: true, profile: saved };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function startOrResumeBaselineSession(
  profile: UserProfile,
  options?: { seed?: string; maxTasks?: number; nowIso?: string }
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const existingActive = store.activeSessionId
      ? store.sessions.find((s) => s.assessmentSessionId === store.activeSessionId)
      : undefined;

    if (
      existingActive &&
      (existingActive.status === 'IN_PROGRESS' ||
        existingActive.status === 'PAUSED' ||
        existingActive.status === 'SKIPPED')
    ) {
      const resumed = resumeBaselineSession(existingActive, options?.nowIso);
      const nextStore: ProtectedBaselineStore = {
        ...store,
        sessions: upsertSession(store.sessions, resumed),
        activeSessionId: resumed.assessmentSessionId,
      };
      const saved = persistUpdatedStore(profile, nextStore);
      return { ok: true, profile: saved, session: resumed };
    }

    const attemptNumber = store.sessions.length + 1;
    const isInitial = !store.originalBaselineSessionId;
    const created = createBaselineSession({
      userId: profile.id,
      attemptKind: isInitial ? 'initial' : 'reassessment',
      attemptNumber,
      reassessmentOfSessionId: isInitial
        ? undefined
        : store.originalBaselineSessionId ?? undefined,
      seed: options?.seed,
      maxTasks: options?.maxTasks,
      nowIso: options?.nowIso,
    });

    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: [...store.sessions, created],
      activeSessionId: created.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: created };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

/**
 * Explicitly starts a distinct re-assessment while keeping the original baseline
 * session, responses, and protected evidence intact.
 */
export function startBaselineReassessment(
  profile: UserProfile,
  options?: { seed?: string; maxTasks?: number; nowIso?: string }
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const attemptNumber = store.sessions.length + 1;
    const created = createBaselineSession({
      userId: profile.id,
      attemptKind: 'reassessment',
      attemptNumber,
      reassessmentOfSessionId: store.originalBaselineSessionId ?? undefined,
      seed: options?.seed ?? `${profile.id}:reassessment:${attemptNumber}`,
      maxTasks: options?.maxTasks,
      nowIso: options?.nowIso,
    });
    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: [...store.sessions, created],
      activeSessionId: created.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: created };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function recordBaselineResponse(
  profile: UserProfile,
  sessionId: string,
  taskId: string,
  input: SubmitTaskResponseInput
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const session = store.sessions.find((s) => s.assessmentSessionId === sessionId);
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === taskId);
    if (!session || !task) {
      return {
        ok: false,
        error: new StorageError('تعذر العثور على جلسة التقييم أو المهمة المطلوبة.'),
      };
    }

    const updated = submitBaselineTaskResponse(session, task, input);
    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: upsertSession(store.sessions, updated),
      activeSessionId: updated.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: updated };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function recordBaselineTaskSkip(
  profile: UserProfile,
  sessionId: string,
  taskId: string,
  nowIso?: string
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const session = store.sessions.find((s) => s.assessmentSessionId === sessionId);
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === taskId);
    if (!session || !task) {
      return {
        ok: false,
        error: new StorageError('تعذر العثور على جلسة التقييم أو المهمة المطلوبة.'),
      };
    }

    const updated = skipBaselineTask(session, task, nowIso);
    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: upsertSession(store.sessions, updated),
      activeSessionId: updated.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: updated };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function pauseAndSaveBaselineSession(
  profile: UserProfile,
  sessionId: string,
  nowIso?: string
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const session = store.sessions.find((s) => s.assessmentSessionId === sessionId);
    if (!session) {
      return {
        ok: false,
        error: new StorageError('تعذر العثور على جلسة التقييم لحفظها مؤقتًا.'),
      };
    }
    const paused = pauseBaselineSession(session, nowIso);
    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: upsertSession(store.sessions, paused),
      activeSessionId: paused.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: paused };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function skipBaselineSession(
  profile: UserProfile,
  sessionId?: string,
  nowIso?: string
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const targetId = sessionId ?? store.activeSessionId;
    if (!targetId) {
      return { ok: true, profile };
    }
    const session = store.sessions.find((s) => s.assessmentSessionId === targetId);
    if (!session) {
      return { ok: true, profile };
    }
    const skipped = markBaselineSessionSkipped(session, nowIso);
    const nextStore: ProtectedBaselineStore = {
      ...store,
      sessions: upsertSession(store.sessions, skipped),
      activeSessionId: skipped.assessmentSessionId,
    };
    const saved = persistUpdatedStore(profile, nextStore);
    return { ok: true, profile: saved, session: skipped };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}

export function finalizeBaselineSession(
  profile: UserProfile,
  sessionId: string,
  nowIso?: string
): BaselineServiceResult {
  try {
    const store = getProtectedBaselineStore(profile);
    const session = store.sessions.find((s) => s.assessmentSessionId === sessionId);
    if (!session) {
      return {
        ok: false,
        error: new StorageError('تعذر العثور على جلسة التقييم لإكمالها.'),
      };
    }

    const result = completeBaselineSession(session, { nowIso });
    if (result.wasDuplicate) {
      const existingReport = generateBaselineReport(result.session, profile.preferences);
      return {
        ok: true,
        profile,
        session: result.session,
        report: existingReport,
        wasDuplicate: true,
      };
    }

    // Deduplicate protected evidence by evidenceId (never evicted by appendWithCap!)
    const existingProtectedIds = new Set(
      store.protectedEvidence.map((e) => e.evidenceId)
    );
    const mergedProtectedEvidence = [
      ...store.protectedEvidence,
      ...result.newEvidence.filter((e) => !existingProtectedIds.has(e.evidenceId)),
    ];

    const nextOriginalId =
      store.originalBaselineSessionId ?? result.session.assessmentSessionId;

    const nextStore: ProtectedBaselineStore = {
      sessions: upsertSession(store.sessions, result.session),
      activeSessionId: null,
      originalBaselineSessionId: nextOriginalId,
      protectedEvidence: mergedProtectedEvidence,
    };

    // Keep unified activityRecords updated idempotently WITHOUT touching general evidenceRecords cap or XP
    const existingActivityKeys = new Set(
      (profile.activityRecords ?? []).map((a) => a.idempotencyKey)
    );
    const nextActivities =
      result.activityRecord &&
      !existingActivityKeys.has(result.activityRecord.idempotencyKey)
        ? appendWithCap(
            profile.activityRecords,
            [result.activityRecord],
            MAX_STORED_ACTIVITY_RECORDS
          )
        : profile.activityRecords;

    const saved = persistUpdatedStore(profile, nextStore, {
      activityRecords: nextActivities,
    });
    const report = generateBaselineReport(result.session, saved.preferences);

    return {
      ok: true,
      profile: saved,
      session: result.session,
      report,
      wasDuplicate: false,
    };
  } catch (err) {
    return { ok: false, error: wrapStorageError(err) };
  }
}
