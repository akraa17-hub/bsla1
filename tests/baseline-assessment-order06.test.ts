import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  BASELINE_ASSESSMENT_VERSION,
  BASELINE_RUBRIC_VERSION,
  COGNITIVE_FRAMEWORK_VERSION,
  CURRENT_DATA_SCHEMA_VERSION,
  VALID_SKILLS,
} from '../src/core/constants';
import { INDICATOR_ORDER } from '../src/core/cognitiveIndicators';
import { StorageError } from '../src/core/errors';
import {
  canTransitionBaselineStatus,
  PROHIBITED_BASELINE_TERMS,
} from '../src/core/baselineAssessmentModel';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import {
  BASELINE_ASSESSMENT_BANK,
  BASELINE_ASSESSMENT_BLUEPRINT,
  validateBaselineAssessmentBank,
} from '../src/data/baselineAssessmentBank';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { THINKING_LAB_EXERCISES } from '../src/data/thinkingLabData';
import {
  completeBaselineSession,
  createBaselineSession,
  generateBaselineReport,
  selectBaselineTasks,
  skipBaselineTask,
  submitBaselineTaskResponse,
} from '../src/engines/baselineAssessmentEngine';
import {
  appendWithCap,
  MAX_STORED_ACTIVITY_RECORDS,
  MAX_STORED_EVIDENCE_RECORDS,
  MAX_STORED_XP_TRANSACTIONS,
} from '../src/services/evidenceTrackingService';
import {
  finalizeBaselineSession,
  getLatestCompletedBaselineSession,
  getOriginalBaselineSession,
  pauseAndSaveBaselineSession,
  recordBaselineResponse,
  recordBaselineTaskSkip,
  saveSelfAssessmentSeparately,
  skipBaselineSession,
  startBaselineReassessment,
  startOrResumeBaselineSession,
} from '../src/services/baselineAssessmentService';
import {
  createDefaultProfile,
  getUserDataRepository,
  loadActiveProfileWithStatus,
  recordMicroGameResult,
  setUserDataRepository,
} from '../src/services/storageService';
import type { UserDataRepository } from '../src/repositories/userDataRepository';
import type {
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
  UserProfile,
} from '../src/core/types';

function createMemoryRepository(options?: {
  throwOnSave?: boolean;
  corruptJson?: boolean;
}): UserDataRepository {
  let activeUserId = 'user_test_06';
  let profilesMap: Record<string, UserProfile> = {};
  const sessionsMap: Record<string, ScenarioSession[]> = {};
  const generatedMap: Record<string, Scenario[]> = {};
  const legacyBackupMap: Record<string, unknown> = {};

  return {
    getActiveUserId: () => activeUserId,
    setActiveUserId: (id) => {
      activeUserId = id;
    },
    loadProfilesMap: () => {
      if (options?.corruptJson) {
        throw new StorageError('تعذر تحليل البيانات المخزنة محليًا (صيغة تالفة).');
      }
      return JSON.parse(JSON.stringify(profilesMap)) as Record<string, UserProfile>;
    },
    saveProfilesMap: (map) => {
      if (options?.throwOnSave) {
        throw new StorageError('مساحة التخزين ممتلئة — فشل الحفظ.');
      }
      profilesMap = JSON.parse(JSON.stringify(map)) as Record<string, UserProfile>;
    },
    loadSessions: (userId) => JSON.parse(JSON.stringify(sessionsMap[userId] ?? [])),
    saveSessions: (userId, sessions) => {
      sessionsMap[userId] = JSON.parse(JSON.stringify(sessions));
    },
    loadGeneratedScenarios: (userId) => JSON.parse(JSON.stringify(generatedMap[userId] ?? [])),
    saveGeneratedScenarios: (userId, scenarios) => {
      generatedMap[userId] = JSON.parse(JSON.stringify(scenarios));
    },
    loadLegacyBackup: (userId) => legacyBackupMap[userId] ?? null,
    saveLegacyBackup: (userId, snapshot) => {
      legacyBackupMap[userId] = snapshot;
    },
    clearLegacyBackup: (userId) => {
      delete legacyBackupMap[userId];
    },
    clearUserRecords: (userId) => {
      delete sessionsMap[userId];
      delete generatedMap[userId];
      delete legacyBackupMap[userId];
    },
  };
}

function answerAllTasksWithOptimal(
  profile: UserProfile,
  sessionId: string
): UserProfile {
  let current = profile;
  const session = current.baselineAssessment!.sessions.find(
    (s) => s.assessmentSessionId === sessionId
  )!;
  const bankMap = new Map(BASELINE_ASSESSMENT_BANK.map((t) => [t.id, t]));

  for (const taskId of session.selectedTaskIds) {
    const task = bankMap.get(taskId)!;
    if (task.responseMode === 'written_open') {
      const res = recordBaselineResponse(current, sessionId, taskId, {
        writtenResponse:
          'أقترح جدولة الإصلاح العاجل الآن على دفعتين مع تقليص تكلفة السفر عبر مشاركة مرنة لأن ذلك دليل عملي يوازن بين الميزانية والوقت والالتزامات.',
        confidenceResponse: 'partially_sure',
        assistanceStatus: 'none',
      });
      expect(res.ok).toBe(true);
      if (res.ok) current = res.profile;
    } else if (task.responseMode === 'two_step_revision') {
      const step1 = task.options![1].id;
      const step2 = task.secondStep!.options.find((o) => o.id.includes('revise'))!.id;
      const res = recordBaselineResponse(current, sessionId, taskId, {
        initialChoiceId: step1,
        revisedChoiceId: step2,
        confidenceResponse: 'very_sure',
        assistanceStatus: 'none',
      });
      expect(res.ok).toBe(true);
      if (res.ok) current = res.profile;
    } else {
      const bestOpt =
        task.options!.find((o) =>
          Object.values(o.indicatorLevels ?? {}).some((l) => l === 'LEVEL_4' || l === 'LEVEL_3')
        ) ?? task.options![0];
      const res = recordBaselineResponse(current, sessionId, taskId, {
        selectedOptionId: bestOpt.id,
        assistanceStatus: 'none',
      });
      expect(res.ok).toBe(true);
      if (res.ok) current = res.profile;
    }
  }
  return current;
}

describe('Order 06 — Cognitive Baseline Assessment', () => {
  let previousRepo: UserDataRepository;

  beforeEach(() => {
    previousRepo = getUserDataRepository();
    setUserDataRepository(createMemoryRepository());
  });

  afterEach(() => {
    setUserDataRepository(previousRepo);
  });

  it('validates blueprint and task bank integrity with zero errors and no prohibited terms', () => {
    const report = validateBaselineAssessmentBank();
    expect(report.valid).toBe(true);
    expect(report.taskCount).toBe(12);
    expect(report.issues.filter((i) => i.severity === 'error')).toHaveLength(0);
    // Explicitly covers 29/30 indicators (FL-04 transparently deferred)
    expect(report.deferredIndicatorIds).toEqual(['FL-04']);
    expect(report.uncoveredIndicatorIds).toHaveLength(0);
    expect(report.coveredIndicatorIds.length).toBe(29);
    // Targets Order 05-A gap indicators
    for (const gap of ['CT-02', 'CT-05', 'AG-01', 'AG-04', 'AG-05', 'FL-05'] as const) {
      expect(report.coveredIndicatorIds).toContain(gap);
    }
    // Every skill covered by at least 2 tasks
    for (const skillId of VALID_SKILLS) {
      expect(BASELINE_ASSESSMENT_BANK.filter((t) => t.skillId === skillId).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('selects balanced tasks deterministically by seed and preserves exact list on reload/resume', () => {
    const a = selectBaselineTasks('stable-seed-42');
    const b = selectBaselineTasks('stable-seed-42');
    expect(a.selectedTaskIds).toEqual(b.selectedTaskIds);
    expect(a.taskVersions).toEqual(b.taskVersions);

    const shortSelection = selectBaselineTasks('short-seed', { maxTasks: 6 });
    expect(shortSelection.selectedTaskIds).toHaveLength(6);
    const shortSkills = new Set(
      shortSelection.selectedTaskIds.map(
        (id) => BASELINE_ASSESSMENT_BANK.find((t) => t.id === id)!.skillId
      )
    );
    expect(shortSkills.size).toBe(6);

    // Ensure session keeps exact selectedTaskIds after pause & resume
    let profile = createDefaultProfile('user_seed');
    const started = startOrResumeBaselineSession(profile, { seed: 'user-fixed-seed' });
    expect(started.ok).toBe(true);
    if (!started.ok || !started.session) return;
    const originalIds = [...started.session.selectedTaskIds];
    const paused = pauseAndSaveBaselineSession(started.profile, started.session.assessmentSessionId);
    expect(paused.ok).toBe(true);
    if (!paused.ok) return;
    const resumed = startOrResumeBaselineSession(paused.profile);
    expect(resumed.ok).toBe(true);
    if (!resumed.ok || !resumed.session) return;
    expect(resumed.session.selectedTaskIds).toEqual(originalIds);
    expect(resumed.session.attemptKind).toBe('resumed');
  });

  it('supports Journey 1: new account -> onboarding/self-assessment -> baseline -> report -> valid recommendation', () => {
    let profile = createDefaultProfile('user_j1');
    profile.onboardingCompleted = true;
    profile.preferences.goals = ['تطوير التفكير النقدي'];
    profile.preferences.preferredWorlds = ['professional'];

    // Self-assessment stored separately
    const saRes = saveSelfAssessmentSeparately(profile, {
      recordedAt: '2026-12-21T10:00:00.000Z',
      assessmentVersion: BASELINE_ASSESSMENT_VERSION,
      answers: { sa_seek_info: 'always', sa_revise_decision: 'always' },
    });
    expect(saRes.ok).toBe(true);
    if (!saRes.ok) return;
    profile = saRes.profile;
    // Onboarding + self-assessment must NOT auto-complete baseline
    expect(profile.baselineAssessment).toBeUndefined();

    const started = startOrResumeBaselineSession(profile, { seed: 'j1-seed' });
    expect(started.ok).toBe(true);
    if (!started.ok || !started.session) return;
    profile = answerAllTasksWithOptimal(started.profile, started.session.assessmentSessionId);

    const done = finalizeBaselineSession(profile, started.session.assessmentSessionId);
    expect(done.ok).toBe(true);
    if (!done.ok || !done.report || !done.session) return;

    expect(done.session.status).toBe('COMPLETED');
    expect(done.session.assessmentVersion).toBe(BASELINE_ASSESSMENT_VERSION);
    expect(done.session.frameworkVersion).toBe(COGNITIVE_FRAMEWORK_VERSION);
    expect(done.session.rubricVersion).toBe(BASELINE_RUBRIC_VERSION);
    expect(done.session.schemaVersion).toBe(CURRENT_DATA_SCHEMA_VERSION);
    expect(done.report.isOverallIntelligenceScoreIncluded).toBe(false);
    expect(done.report.isUserRankingIncluded).toBe(false);
    expect(done.report.isLegacyScoresMixedIn).toBe(false);
    expect(done.report.isSelfAssessmentMixedIn).toBe(false);
    // Open-ended task counted as pending, NOT assessed
    expect(done.report.pendingAssessmentTasksCount).toBe(1);
    expect(done.report.completedTasksCount).toBe(11);
    // All recommendations point to real existing content (never missing BOU-007 IDs!)
    const lessonIds = new Set(ACADEMY_LESSONS.map((l) => l.id));
    const exerciseIds = new Set(THINKING_LAB_EXERCISES.map((e) => e.id));
    const scenarioIds = new Set(ALL_SCENARIOS.map((s) => s.id));
    for (const rec of done.report.recommendations) {
      expect(rec.validatedReference).toBe(true);
      if (rec.targetType === 'lesson') expect(lessonIds.has(rec.targetId)).toBe(true);
      if (rec.targetType === 'exercise') expect(exerciseIds.has(rec.targetId)).toBe(true);
      if (rec.targetType === 'scenario') expect(scenarioIds.has(rec.targetId)).toBe(true);
    }
    // Check no prohibited terms in generated report text
    const reportJson = JSON.stringify(done.report);
    for (const term of PROHIBITED_BASELINE_TERMS) {
      expect(reportJson).not.toContain(term);
    }
  });

  it('supports Journey 2 & Journey 3: skip -> return -> partial answer -> reload -> resume -> complete', () => {
    let profile = createDefaultProfile('user_j23');
    const started = startOrResumeBaselineSession(profile, { seed: 'j23-seed' });
    expect(started.ok).toBe(true);
    if (!started.ok || !started.session) return;

    const skipped = skipBaselineSession(started.profile, started.session.assessmentSessionId);
    expect(skipped.ok).toBe(true);
    if (!skipped.ok || !skipped.session) return;
    expect(skipped.session.status).toBe('SKIPPED');
    expect(skipped.profile.xp).toBe(0);

    // Return & answer first task, skip second task
    const resumed = startOrResumeBaselineSession(skipped.profile);
    expect(resumed.ok).toBe(true);
    if (!resumed.ok || !resumed.session) return;
    const t1 = BASELINE_ASSESSMENT_BANK.find((t) => t.id === resumed.session!.selectedTaskIds[0])!;
    const t2 = BASELINE_ASSESSMENT_BANK.find((t) => t.id === resumed.session!.selectedTaskIds[1])!;

    const afterT1 =
      t1.responseMode === 'written_open'
        ? recordBaselineResponse(resumed.profile, resumed.session.assessmentSessionId, t1.id, {
            writtenResponse: 'حل مقترح',
          })
        : t1.responseMode === 'two_step_revision'
        ? recordBaselineResponse(resumed.profile, resumed.session.assessmentSessionId, t1.id, {
            initialChoiceId: t1.options![0].id,
            revisedChoiceId: t1.secondStep!.options[1].id,
          })
        : recordBaselineResponse(resumed.profile, resumed.session.assessmentSessionId, t1.id, {
            selectedOptionId: t1.options![0].id,
          });
    expect(afterT1.ok).toBe(true);
    if (!afterT1.ok) return;

    const afterSkipT2 = recordBaselineTaskSkip(
      afterT1.profile,
      resumed.session.assessmentSessionId,
      t2.id
    );
    expect(afterSkipT2.ok).toBe(true);
    if (!afterSkipT2.ok) return;

    // Reload from repository
    const loaded = loadActiveProfileWithStatus();
    expect(loaded.status).toBe('loaded');
    const persistedSession = loaded.profile.baselineAssessment!.sessions[0];
    expect(persistedSession.responses).toHaveLength(2);
    expect(persistedSession.selectedTaskIds).toEqual(resumed.session.selectedTaskIds);
    expect(persistedSession.responses.find((r) => r.taskId === t2.id)?.assessmentStatus).toBe(
      'SKIPPED'
    );
  });

  it('never converts skipped, unseen, or open-ended tasks to 0 or guessed scores', () => {
    let session = createBaselineSession({ userId: 'user_open', seed: 'open-seed' });
    const openTask = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_ag_01')!;
    const skippedTask = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_la_01')!;

    // Long text containing keywords "لأن" and "دليل" must STILL be PENDING_ASSESSMENT!
    session = submitBaselineTaskResponse(session, openTask, {
      writtenResponse:
        'لأن هذا دليل واضح جدًا سأقترح عشرة بدائل متنوعة ومفصلة للغاية لأنني أبحث دائمًا عن دليل قوي في كل خطوة. '.repeat(
          4
        ),
      confidenceResponse: 'very_sure',
      assistanceStatus: 'none',
    });
    session = skipBaselineTask(session, skippedTask);

    const completed = completeBaselineSession(session);
    expect(completed.wasDuplicate).toBe(false);
    // ZERO CognitiveEvidence emitted for open-ended PENDING_ASSESSMENT, SKIPPED, or unseen tasks!
    expect(completed.newEvidence).toHaveLength(0);
    const openResp = completed.session.responses.find((r) => r.taskId === 'bl_ag_01')!;
    expect(openResp.assessmentStatus).toBe('PENDING_ASSESSMENT');
    expect(openResp.indicatorResults['AG-01']).toBe('PENDING_ASSESSMENT');
    expect(openResp.indicatorResults['AG-05']).toBe('PENDING_ASSESSMENT');

    const skipResp = completed.session.responses.find((r) => r.taskId === 'bl_la_01')!;
    expect(skipResp.assessmentStatus).toBe('SKIPPED');
    expect(skipResp.indicatorResults['LA-01']).toBe('SKIPPED');

    const report = generateBaselineReport(completed.session);
    expect(report.assessedIndicatorIds).toHaveLength(0);
    expect(report.pendingIndicatorIds).toEqual(['AG-01', 'AG-05']);
    expect(report.unassessedIndicatorIds).toHaveLength(INDICATOR_ORDER.length - 2);
  });

  it('strictly isolates baseline results from BOU-024 (3 high impulse_radar scores, legacy scores, XP, and SelfAssessment)', () => {
    // Baseline User A: clean fresh account
    let clean = createDefaultProfile('user_bou024_clean');
    const sA = startOrResumeBaselineSession(clean, { seed: 'same-seed-024' });
    if (!sA.ok || !sA.session) throw new Error('failed start A');
    clean = answerAllTasksWithOptimal(sA.profile, sA.session.assessmentSessionId);
    const doneA = finalizeBaselineSession(clean, sA.session.assessmentSessionId);
    if (!doneA.ok || !doneA.report || !doneA.session) throw new Error('failed finalize A');

    // Baseline User B: polluted with 3 high impulse_radar results + legacy scores + XP + SelfAssessment
    let polluted = createDefaultProfile('user_bou024_polluted');
    polluted.xp = 950;
    polluted.cumulativeSkillScores.critical_thinking = 99;
    polluted.skillEvidenceCounts!.critical_thinking = 12;
    polluted.selfAssessment = {
      recordedAt: '2026-12-21T08:00:00.000Z',
      assessmentVersion: BASELINE_ASSESSMENT_VERSION,
      answers: { sa_seek_info: 'rarely', sa_revise_decision: 'rarely' },
    };
    for (let i = 1; i <= 3; i += 1) {
      const game: MicroGameTelemetryResult = {
        id: `mg_imp_${i}`,
        gameType: 'impulse_radar',
        mode: 'daily_triad',
        score: 98,
        accuracyRate: 100,
        avgReactionTimeMs: 420,
        impulsivityIndex: 5,
        workingMemoryRetention: null,
        xpEarned: 35,
        targetSkill: 'critical_thinking',
        targetedPattern: 'rushed_closure',
        diagnosticSummary: 'أداء سريع جدًا',
        timestamp: `2026-12-21T09:0${i}:00.000Z`,
      };
      polluted = recordMicroGameResult(polluted, game, false);
    }

    const sB = startOrResumeBaselineSession(polluted, { seed: 'same-seed-024' });
    if (!sB.ok || !sB.session) throw new Error('failed start B');
    polluted = answerAllTasksWithOptimal(sB.profile, sB.session.assessmentSessionId);
    const doneB = finalizeBaselineSession(polluted, sB.session.assessmentSessionId);
    if (!doneB.ok || !doneB.report || !doneB.session) throw new Error('failed finalize B');

    // Identical baseline skill coverage & rubric levels regardless of impulse_radar/legacy/XP/selfAssessment!
    expect(doneB.report.skillCoverage).toEqual(doneA.report.skillCoverage);
    expect(doneB.report.assessedIndicatorIds).toEqual(doneA.report.assessedIndicatorIds);
    expect(doneB.profile.baselineAssessment!.protectedEvidence.map((e) => e.measurementValue)).toEqual(
      doneA.profile.baselineAssessment!.protectedEvidence.map((e) => e.measurementValue)
    );
    // Original micro-game results preserved untouched
    expect(doneB.profile.behavioralTelemetry?.totalGamesPlayed).toBe(3);
    expect(doneB.profile.xp).toBeGreaterThan(950);
  });

  it('supports Journey 4: preserves existing users progress and does not auto-complete baseline', () => {
    const existing = createDefaultProfile('user_legacy_06');
    existing.xp = 420;
    existing.completedScenarioIds = ['prof_01', 'daily_01'];
    existing.completedLessonIds = ['acad_critical_thinking'];
    existing.cumulativeSkillScores.logical_analysis = 74;
    existing.cognitiveAssessmentStatus = 'PRELIMINARY';

    const loadedBaseline = getLatestCompletedBaselineSession(existing);
    expect(loadedBaseline).toBeNull();

    const started = startOrResumeBaselineSession(existing, { seed: 'legacy-seed' });
    expect(started.ok).toBe(true);
    if (!started.ok || !started.session) return;
    const completed = finalizeBaselineSession(
      answerAllTasksWithOptimal(started.profile, started.session.assessmentSessionId),
      started.session.assessmentSessionId
    );
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;

    expect(completed.profile.xp).toBe(420);
    expect(completed.profile.completedScenarioIds).toEqual(['prof_01', 'daily_01']);
    expect(completed.profile.completedLessonIds).toEqual(['acad_critical_thinking']);
    expect(completed.profile.cumulativeSkillScores.logical_analysis).toBe(74);
  });

  it('supports Journey 5: protects baseline session and evidence from BOU-023 FIFO eviction', () => {
    let profile = createDefaultProfile('user_bou023');
    const started = startOrResumeBaselineSession(profile, { seed: 'bou023-seed' });
    if (!started.ok || !started.session) throw new Error('start failed');
    profile = answerAllTasksWithOptimal(started.profile, started.session.assessmentSessionId);
    const done = finalizeBaselineSession(profile, started.session.assessmentSessionId);
    if (!done.ok || !done.session) throw new Error('finalize failed');
    profile = done.profile;

    const originalEvidenceCount = profile.baselineAssessment!.protectedEvidence.length;
    expect(originalEvidenceCount).toBeGreaterThan(20);
    const originalSessionId = done.session.assessmentSessionId;

    // Overflow general FIFO-capped logs far beyond 120 / 300 / 150
    const dummyActivities = Array.from({ length: MAX_STORED_ACTIVITY_RECORDS + 30 }, (_, i) => ({
      activityId: `act_overflow_${i}`,
      userId: profile.id,
      activityType: 'lesson_completed' as const,
      contentId: 'acad_critical_thinking',
      contentVersion: '1.0.0',
      status: 'COMPLETED' as const,
      sourceType: 'learning_activity_check' as const,
      idempotencyKey: `k_act_${i}`,
      resultRef: { lessonId: 'acad_critical_thinking', xpAwarded: 10 },
    }));
    profile.activityRecords = appendWithCap(
      profile.activityRecords,
      dummyActivities,
      MAX_STORED_ACTIVITY_RECORDS
    );
    const dummyEvidence = Array.from({ length: MAX_STORED_EVIDENCE_RECORDS + 50 }, (_, i) => ({
      evidenceId: `ev_overflow_${i}`,
      userId: profile.id,
      skillId: 'logical_analysis' as const,
      activityId: `act_overflow_${i}`,
      sourceType: 'scenario_simulation' as const,
      sourceContentId: 'prof_01',
      sourceContentVersion: '1.0.0',
      observedAt: '2026-12-21T12:00:00.000Z',
      measurementValue: 70,
      measurementScale: '0_100' as const,
      assessmentMethod: 'legacy',
      assessmentVersion: '0.3.1',
      evidenceStatus: 'PRELIMINARY' as const,
      mappingStatus: 'direct_rubric' as const,
    }));
    profile.evidenceRecords = appendWithCap(
      profile.evidenceRecords,
      dummyEvidence,
      MAX_STORED_EVIDENCE_RECORDS
    );
    const dummyTxs = Array.from({ length: MAX_STORED_XP_TRANSACTIONS + 40 }, (_, i) => ({
      transactionId: `tx_overflow_${i}`,
      userId: profile.id,
      sourceType: 'lesson_completion' as const,
      amount: 10,
      reason: 'overflow',
      grantedAt: '2026-12-21T12:00:00.000Z',
      idempotencyKey: `k_tx_${i}`,
    }));
    profile.xpTransactions = appendWithCap(
      profile.xpTransactions,
      dummyTxs,
      MAX_STORED_XP_TRANSACTIONS
    );

    // Confirm general activity log DID evict the baseline activity entry (BOU-023 still exists!)
    expect(profile.activityRecords.some((a) => a.activityType === 'initial_assessment')).toBe(false);
    // Confirm protected baseline store & evidence survived 100% intact!
    const preserved = getOriginalBaselineSession(profile);
    expect(preserved?.assessmentSessionId).toBe(originalSessionId);
    expect(preserved?.status).toBe('COMPLETED');
    expect(profile.baselineAssessment!.protectedEvidence).toHaveLength(originalEvidenceCount);
    const rebuiltReport = generateBaselineReport(preserved!, profile.preferences);
    expect(rebuiltReport.completedTasksCount).toBe(11);
  });

  it('supports Journey 6: reassessment preserves historical original baseline untouched', () => {
    let profile = createDefaultProfile('user_reassess');
    const first = startOrResumeBaselineSession(profile, { seed: 'first-seed' });
    if (!first.ok || !first.session) throw new Error('first failed');
    profile = answerAllTasksWithOptimal(first.profile, first.session.assessmentSessionId);
    const done1 = finalizeBaselineSession(profile, first.session.assessmentSessionId);
    if (!done1.ok || !done1.session) throw new Error('done1 failed');
    const originalId = done1.session.assessmentSessionId;

    const second = startBaselineReassessment(done1.profile, { seed: 'second-seed' });
    if (!second.ok || !second.session) throw new Error('second failed');
    expect(second.session.attemptKind).toBe('reassessment');
    expect(second.session.reassessmentOfSessionId).toBe(originalId);
    const done2 = finalizeBaselineSession(
      answerAllTasksWithOptimal(second.profile, second.session.assessmentSessionId),
      second.session.assessmentSessionId
    );
    if (!done2.ok || !done2.report) throw new Error('done2 failed');

    expect(done2.report.reassessmentNotice).toBeDefined();
    expect(getOriginalBaselineSession(done2.profile)?.assessmentSessionId).toBe(originalId);
    expect(getLatestCompletedBaselineSession(done2.profile)?.assessmentSessionId).toBe(
      second.session.assessmentSessionId
    );
    expect(done2.profile.baselineAssessment!.sessions).toHaveLength(2);
  });

  it('enforces idempotency on repeated completion and separates assistance from clarification/info', () => {
    let profile = createDefaultProfile('user_idem');
    const started = startOrResumeBaselineSession(profile, { seed: 'idem-seed' });
    if (!started.ok || !started.session) throw new Error('start failed');
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_la_01')!;
    const answered = recordBaselineResponse(
      started.profile,
      started.session.assessmentSessionId,
      task.id,
      {
        selectedOptionId: 'bl_la_01_o2',
        assistanceStatus: 'clarification_requested',
        requestedClarification: true,
        requestedAdditionalInfo: true,
      }
    );
    expect(answered.ok).toBe(true);
    if (!answered.ok) return;

    const firstComplete = finalizeBaselineSession(
      answered.profile,
      started.session.assessmentSessionId
    );
    expect(firstComplete.ok).toBe(true);
    if (!firstComplete.ok) return;
    expect(firstComplete.wasDuplicate).toBe(false);
    const evCount = firstComplete.profile.baselineAssessment!.protectedEvidence.length;
    expect(evCount).toBe(3); // LA-01, LA-02, LA-05 ONLY (never all 6 skills!)
    for (const ev of firstComplete.profile.baselineAssessment!.protectedEvidence) {
      // Clarification / additional info MUST NOT be flagged as requestedAssistance
      expect(ev.requestedAssistance).toBeUndefined();
      // Shared responseId proves non-independence
      expect(ev.decisionId).toBe(`blr_${started.session.assessmentSessionId}_bl_la_01`);
      expect(ev.measurementScale).toBe('rubric_level_0_4');
    }

    // Repeat completion replay
    const replay = finalizeBaselineSession(
      firstComplete.profile,
      started.session.assessmentSessionId
    );
    expect(replay.ok).toBe(true);
    if (!replay.ok) return;
    expect(replay.wasDuplicate).toBe(true);
    expect(replay.profile.baselineAssessment!.protectedEvidence).toHaveLength(evCount);
    expect(replay.profile.activityRecords).toHaveLength(1);
    expect(replay.profile.xp).toBe(0);
  });

  it('reports storage failures honestly and handles corrupt storage safely', () => {
    setUserDataRepository(createMemoryRepository({ throwOnSave: true }));
    const profile = createDefaultProfile('user_fail_save');
    const res = startOrResumeBaselineSession(profile, { seed: 'fail-seed' });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toBeInstanceOf(StorageError);
    }

    setUserDataRepository(createMemoryRepository({ corruptJson: true }));
    const loaded = loadActiveProfileWithStatus();
    expect(loaded.status).toBe('error');
    expect(loaded.profile.id).toBe('user_readonly_fallback');
    const writeOnFallback = startOrResumeBaselineSession(loaded.profile);
    expect(writeOnFallback.ok).toBe(false);

    // State transition guard
    expect(canTransitionBaselineStatus('COMPLETED', 'IN_PROGRESS')).toBe(false);
    expect(canTransitionBaselineStatus('INVALIDATED', 'COMPLETED')).toBe(false);
    expect(canTransitionBaselineStatus('PAUSED', 'IN_PROGRESS')).toBe(true);
  });
});
