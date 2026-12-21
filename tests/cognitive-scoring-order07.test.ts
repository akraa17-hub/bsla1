import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCORING_POLICY_VERSION, VALID_SKILLS } from '../src/core/constants';
import { INDICATOR_ORDER } from '../src/core/cognitiveIndicators';
import type { ActivityRecord, CognitiveEvidence } from '../src/core/evidenceModel';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { BASELINE_ASSESSMENT_BANK } from '../src/data/baselineAssessmentBank';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { THINKING_LAB_EXERCISES } from '../src/data/thinkingLabData';
import {
  completeBaselineSession,
  createBaselineSession,
  generateBaselineReport,
  skipBaselineTask,
  submitBaselineTaskResponse,
} from '../src/engines/baselineAssessmentEngine';
import {
  advanceLinearNode,
  createScenarioSession,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../src/engines/decisionEngine';
import {
  aggregateOrdinalLevels,
  BASELINE_TASK_PERFORMANCE_MODE,
  compareLegacyVsNewScoring,
  computeCognitiveScoring,
  DEFAULT_SCORING_POLICY,
  evaluateDecisionProcessVsOutcome,
  scoreUserProfile,
  THINKING_LAB_PERFORMANCE_MODE,
} from '../src/engines/evidenceScoringEngine';
import { evaluateMicroGameResult } from '../src/engines/microGameEngine';
import {
  KeyValueStorage,
  LocalStorageUserDataRepository,
} from '../src/repositories/localStorageUserDataRepository';
import {
  createDefaultProfile,
  recordMicroGameResult,
  setUserDataRepository,
} from '../src/services/storageService';

function createMemoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function makeRubricEvidence(overrides: Partial<CognitiveEvidence> = {}): CognitiveEvidence {
  return {
    evidenceId: overrides.evidenceId ?? 'ev_test_1',
    userId: overrides.userId ?? 'u_test',
    skillId: overrides.skillId ?? 'logical_analysis',
    indicatorId: overrides.indicatorId ?? 'LA-01',
    activityId: overrides.activityId ?? 'act_1',
    sessionId: overrides.sessionId ?? 'sess_1',
    decisionId: overrides.decisionId ?? 'resp_1',
    sourceType: overrides.sourceType ?? 'initial_assessment',
    sourceContentId: overrides.sourceContentId ?? 'bl_la_01',
    sourceContentVersion: overrides.sourceContentVersion ?? '1.0.0',
    observedAt: overrides.observedAt ?? '2026-12-20T10:00:00.000Z',
    measurementValue: overrides.measurementValue ?? 3,
    measurementScale: overrides.measurementScale ?? 'rubric_level_0_4',
    assessmentMethod: overrides.assessmentMethod ?? 'baseline_rubric_v1',
    assessmentVersion: overrides.assessmentVersion ?? '1.0.0',
    evidenceStatus: overrides.evidenceStatus ?? 'PRELIMINARY',
    mappingStatus: overrides.mappingStatus ?? 'direct_rubric',
    activityDifficulty: overrides.activityDifficulty ?? 2,
    requestedAssistance: overrides.requestedAssistance,
    isRepeatAttempt: overrides.isRepeatAttempt ?? false,
  };
}

describe('Order 07 — Evidence-Based Cognitive Scoring Engine & 17 Reference Cases', () => {
  beforeEach(() => {
    setUserDataRepository(new LocalStorageUserDataRepository(createMemoryStorage()));
  });

  afterEach(() => {
    setUserDataRepository(new LocalStorageUserDataRepository());
  });

  it('Ref Case 1: brand new user without evidence stays UNMEASURED with NO_EVIDENCE and null levels', () => {
    const fresh = createDefaultProfile('u_fresh');
    const result = scoreUserProfile(fresh, { referenceNowIso: '2026-12-21T10:00:00.000Z' });

    expect(result.scoringPolicyVersion).toBe(SCORING_POLICY_VERSION);
    expect(result.overallMeasurementStatus).toBe('UNMEASURED');
    expect(result.coverage.assessedIndicatorsCount).toBe(0);
    expect(result.coverage.totalFrameworkIndicators).toBe(30);
    expect(result.eligibleEvidenceIds).toHaveLength(0);
    expect(result.invariants.noOverallIqScore).toBe(true);
    expect(result.invariants.noScaleMixingPerformed).toBe(true);

    for (const sk of VALID_SKILLS) {
      expect(result.skills[sk].summaryPerformanceLevel).toBeNull();
      expect(result.skills[sk].evidenceSufficiency).toBe('NO_EVIDENCE');
      expect(result.skills[sk].measurementStatus).toBe('UNMEASURED');
    }
    for (const indId of INDICATOR_ORDER) {
      expect(result.indicators[indId].performanceLevel).toBeNull();
      expect(result.indicators[indId].assessmentStatus).toBe('NOT_ASSESSED');
    }
  });

  it('Ref Case 2: single high-performance evidence keeps LEVEL_4 without downgrading for LIMITED sufficiency', () => {
    const ev = makeRubricEvidence({
      evidenceId: 'ev_single_high',
      skillId: 'critical_thinking',
      indicatorId: 'CT-01',
      sourceContentId: 'bl_ct_01',
      measurementValue: 4,
      requestedAssistance: false,
    });
    const res = computeCognitiveScoring({
      userId: 'u_single',
      evidenceRecords: [ev],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    const ct01 = res.indicators['CT-01'];
    expect(ct01.performanceLevel).toBe('LEVEL_4');
    expect(ct01.evidenceSufficiency).toBe('LIMITED');
    expect(ct01.measurementStatus).toBe('PRELIMINARY');
    expect(res.skills.critical_thinking.summaryPerformanceLevel).toBe('LEVEL_4');
    expect(res.skills.critical_thinking.coverageRatioLabel).toBe('1 من 5');
  });

  it('Ref Case 3: bl_la_01_o2 emits LA-01, LA-02, LA-05 as 3 mappings from 1 EvidenceGroup / 1 response source', () => {
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_la_01')!;
    let session = createBaselineSession({ userId: 'u_grp', seed: 'grp_seed', nowIso: '2026-12-21T08:00:00.000Z' });
    session = submitBaselineTaskResponse(session, task, {
      selectedOptionId: 'bl_la_01_o2',
      assistanceStatus: 'none',
      nowIso: '2026-12-21T08:05:00.000Z',
    });
    const completed = completeBaselineSession(session, { nowIso: '2026-12-21T08:10:00.000Z' });
    expect(completed.newEvidence).toHaveLength(3);

    const res = computeCognitiveScoring({
      userId: 'u_grp',
      baselineSessions: [completed.session],
      protectedBaselineEvidence: completed.newEvidence,
      evidenceRecords: [],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.eligibleEvidenceIds).toHaveLength(3);
    expect(res.evidenceGroups).toHaveLength(1);
    expect(res.evidenceGroups[0].coveredIndicatorIds).toEqual(['LA-01', 'LA-02', 'LA-05']);
    expect(res.evidenceGroups[0].independentResponseUnitCount).toBe(1);
    expect(res.skills.logical_analysis.evidenceSufficiency).toBe('LIMITED');
    expect(res.skills.logical_analysis.measurementStatus).toBe('PRELIMINARY');
  });

  it('Ref Case 4: diverse independent groups across sessions & contexts reach SUFFICIENT_FOR_TRAINING', () => {
    const evs: CognitiveEvidence[] = [
      makeRubricEvidence({
        evidenceId: 'ev_d1',
        skillId: 'logical_analysis',
        indicatorId: 'LA-02',
        sessionId: 's1',
        decisionId: 'd1',
        activityId: 'a1',
        sourceContentId: 'bl_la_01',
        measurementValue: 3,
        requestedAssistance: false,
      }),
      makeRubricEvidence({
        evidenceId: 'ev_d2',
        skillId: 'logical_analysis',
        indicatorId: 'LA-02',
        sessionId: 's2',
        decisionId: 'd2',
        activityId: 'a2',
        sourceContentId: 'bl_la_02',
        measurementValue: 3,
        requestedAssistance: false,
      }),
      makeRubricEvidence({
        evidenceId: 'ev_d3',
        skillId: 'logical_analysis',
        indicatorId: 'LA-02',
        sessionId: 's3',
        decisionId: 'd3',
        activityId: 'a3',
        sourceContentId: 'ex_root_01',
        sourceType: 'lab_exercise',
        measurementValue: 2,
        requestedAssistance: false,
      }),
    ];

    const res = computeCognitiveScoring({
      userId: 'u_div',
      evidenceRecords: evs,
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    const la02 = res.indicators['LA-02'];
    expect(la02.distinctEvidenceGroupCount).toBe(3);
    expect(la02.distinctSessionCount).toBe(3);
    expect(la02.distinctContextCount).toBe(2);
    expect(la02.evidenceSufficiency).toBe('SUFFICIENT_FOR_TRAINING');
    expect(la02.measurementStatus).toBe('MEASURED');
    expect(la02.performanceLevel).toBe('LEVEL_3'); // lower median of [2, 3, 3]
    expect(la02.levelDistribution).toEqual({
      LEVEL_0: 0,
      LEVEL_1: 0,
      LEVEL_2: 1,
      LEVEL_3: 2,
      LEVEL_4: 0,
    });
  });

  it('Ref Case 5 & 6: distinguishes genuine LEVEL_0 performance from unmeasured null/NOT_ASSESSED', () => {
    const zeroEv = makeRubricEvidence({
      evidenceId: 'ev_zero',
      skillId: 'logical_analysis',
      indicatorId: 'LA-03',
      sourceContentId: 'bl_la_02',
      measurementValue: 0,
    });
    const res = computeCognitiveScoring({
      userId: 'u_zero',
      evidenceRecords: [zeroEv],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.indicators['LA-03'].performanceLevel).toBe('LEVEL_0');
    expect(res.indicators['LA-03'].assessmentStatus).toBe('ASSESSED');
    expect(res.indicators['LA-03'].measurementStatus).toBe('PRELIMINARY');
    expect(res.indicators['LA-04'].performanceLevel).toBeNull();
    expect(res.indicators['LA-04'].assessmentStatus).toBe('NOT_ASSESSED');
    expect(res.indicators['LA-04'].measurementStatus).toBe('UNMEASURED');
  });

  it('Ref Case 7: open-ended baseline task stays PENDING_ASSESSMENT without speculative scoring', () => {
    const openTask = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_ag_01')!;
    let session = createBaselineSession({ userId: 'u_open', seed: 'open_seed', nowIso: '2026-12-21T08:00:00.000Z' });
    session = submitBaselineTaskResponse(session, openTask, {
      writtenResponse: 'لأن السبب الجذري واضح ولدي بديل ومخاطر وافتراض ودليل طويل جدًا '.repeat(10),
      nowIso: '2026-12-21T08:05:00.000Z',
    });
    const done = completeBaselineSession(session, { nowIso: '2026-12-21T08:10:00.000Z' });
    expect(done.newEvidence).toHaveLength(0);

    const res = computeCognitiveScoring({
      userId: 'u_open',
      baselineSessions: [done.session],
      protectedBaselineEvidence: [],
      evidenceRecords: [],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.indicators['AG-01'].assessmentStatus).toBe('PENDING_ASSESSMENT');
    expect(res.indicators['AG-01'].performanceLevel).toBeNull();
    expect(res.indicators['AG-05'].assessmentStatus).toBe('PENDING_ASSESSMENT');
    expect(res.indicators['AG-05'].performanceLevel).toBeNull();
  });

  it('Ref Case 8 (BOU-024): 3 high micro-game scores do NOT affect critical_thinking, evidence counts, or status while preserving raw telemetry and XP', () => {
    let profile = createDefaultProfile('u_bou024');

    for (let i = 1; i <= 3; i += 1) {
      const radar = evaluateMicroGameResult({
        id: `radar_${i}`,
        gameType: 'impulse_radar',
        mode: 'warmup',
        accuracyRate: 100,
        reactionTimes: [1100, 1200],
        impulsivityIndex: 0,
        workingMemoryRetention: null,
        timestamp: `2026-12-21T0${i}:00:00.000Z`,
      });
      profile = recordMicroGameResult(profile, radar, false);
    }

    // Raw telemetry, recentResults, XP preserved intact
    expect(profile.behavioralTelemetry?.totalGamesPlayed).toBe(3);
    expect(profile.behavioralTelemetry?.impulseControlScore).toBe(100);
    expect(profile.behavioralTelemetry?.recentResults).toHaveLength(3);
    expect(profile.xp).toBeGreaterThan(0);

    // BOU-024 fixed on legacy write path too
    expect(profile.cumulativeSkillScores.critical_thinking).toBeNull();
    expect(profile.skillEvidenceCounts?.critical_thinking).toBe(0);
    expect(profile.cognitiveAssessmentStatus).toBe('UNMEASURED');

    // New central scoring engine strictly excludes all microgame_indirect records
    const scored = scoreUserProfile(profile, { referenceNowIso: '2026-12-21T10:00:00.000Z' });
    expect(scored.microgamePerformance.totalGamesPlayed).toBe(3);
    expect(scored.microgamePerformance.excludedFromCognitiveScoring).toBe(true);
    expect(scored.eligibleEvidenceIds).toHaveLength(0);
    expect(scored.excludedEvidenceIds).toHaveLength(3);
    expect(scored.skills.critical_thinking.summaryPerformanceLevel).toBeNull();
    expect(scored.skills.critical_thinking.evidenceSufficiency).toBe('NO_EVIDENCE');
    for (const r of scored.evidenceEligibilityResults) {
      expect(r.eligible).toBe(false);
      expect(r.reasonCodes).toContain('MICROGAME_UNVALIDATED_MAPPING');
    }

    // Verify all 3 micro-games stay isolated
    const factRes = evaluateMicroGameResult({
      id: 'ff_1',
      gameType: 'fact_filter',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1500],
      impulsivityIndex: null,
      workingMemoryRetention: null,
    });
    const matRes = evaluateMicroGameResult({
      id: 'sm_1',
      gameType: 'stakeholder_matrix',
      mode: 'warmup',
      accuracyRate: 100,
      reactionTimes: [1800],
      impulsivityIndex: null,
      workingMemoryRetention: 100,
    });
    profile = recordMicroGameResult(profile, factRes, false);
    profile = recordMicroGameResult(profile, matRes, false);
    expect(profile.cumulativeSkillScores.logical_analysis).toBeNull();
    expect(profile.cumulativeSkillScores.stakeholder_empathy).toBeNull();
  });

  it('Ref Case 9: high XP, completed lessons, and SelfAssessment produce zero cognitive skill scores', () => {
    const profile = createDefaultProfile('u_xp_only');
    profile.xp = 5000;
    profile.completedLessonIds = ['acad_first_principles', 'acad_critical_thinking'];
    profile.completedExerciseIds = ['ex_root_01'];
    profile.selfAssessment = {
      recordedAt: '2026-12-21T09:00:00.000Z',
      assessmentVersion: '1.0.0',
      answers: { sa_seek_info: 'always', sa_revise_decision: 'always' },
    };

    const res = scoreUserProfile(profile, { referenceNowIso: '2026-12-21T10:00:00.000Z' });
    expect(res.overallMeasurementStatus).toBe('UNMEASURED');
    expect(res.academicKnowledge.completedLessonCount).toBe(2);
    expect(res.academicKnowledge.completedExerciseCount).toBe(1);
    expect(res.invariants.xpIsolated).toBe(true);
    expect(res.invariants.selfAssessmentIsolated).toBe(true);
  });

  it('Ref Case 10 & 11: separates Decision Process from Decision Outcome (all 4 quadrants supported)', () => {
    const prof01 = ALL_SCENARIOS.find((s) => s.id === 'prof_01')!;
    const runProf01 = (sc: typeof prof01, opts: string[], reqInfo: boolean) => {
      let s = createScenarioSession(sc, 1, 'u_q');
      while (sc.nodes[s.currentNodeId]?.type !== 'DECISION' && sc.nodes[s.currentNodeId]?.type !== 'CHALLENGE') {
        s = advanceLinearNode(sc, s);
      }
      if (reqInfo) s = requestAdditionalNodeInfo(sc, s);
      for (const optId of opts) {
        s = submitNodeDecision(sc, s, optId).updatedSession;
      }
      return s;
    };

    // Actual E3 path in prof_01: prof_01_o2 -> node_branch_B -> prof_01_b2 -> node_ending_E3 (weak_decision_good_outcome)
    const sessE3 = runProf01(prof01, ['prof_01_o2', 'prof_01_b2'], true);
    const evalE3 = evaluateDecisionProcessVsOutcome(prof01, sessE3);
    expect(evalE3.quadrant).toBe('weak_process_good_outcome');

    // Synthetic scenario copy with good_decision_bad_outcome to verify zero cognitive penalty
    const badOutcomeEndingScenario = {
      ...prof01,
      nodes: {
        ...prof01.nodes,
        node_ending_E1: {
          ...prof01.nodes.node_ending_E1,
          endingData: {
            ...prof01.nodes.node_ending_E1.endingData!,
            outcomeType: 'good_decision_bad_outcome' as const,
            decisionQuality: 92,
            outcomeQuality: 30,
          },
        },
      },
    };
    const sessGoodBad = runProf01(badOutcomeEndingScenario, ['prof_01_o2', 'prof_01_b1'], true);
    const evalGoodBad = evaluateDecisionProcessVsOutcome(badOutcomeEndingScenario, sessGoodBad);
    expect(evalGoodBad.quadrant).toBe('good_process_bad_outcome');
    expect(evalGoodBad.processScoreLegacy0to100).toBeGreaterThanOrEqual(85);
    expect(evalGoodBad.outcomeScoreLegacy0to100).toBe(30);
    expect(evalGoodBad.processVsOutcomeExplanation).toContain('لا يُعاقب المستخدم معرفيًا');
  });

  it('Ref Case 12: detects conflicting performance across contexts without hiding spread', () => {
    const evs: CognitiveEvidence[] = [
      makeRubricEvidence({
        evidenceId: 'ev_conf_prof',
        skillId: 'critical_thinking',
        indicatorId: 'CT-01',
        sourceContentId: 'bl_ct_01', // professional
        sessionId: 's1',
        decisionId: 'd1',
        measurementValue: 4,
      }),
      makeRubricEvidence({
        evidenceId: 'ev_conf_daily',
        skillId: 'critical_thinking',
        indicatorId: 'CT-01',
        sourceContentId: 'ex_info_01', // different context
        sourceType: 'lab_exercise',
        sessionId: 's2',
        decisionId: 'd2',
        measurementValue: 1,
      }),
    ];
    const res = computeCognitiveScoring({
      userId: 'u_conf',
      evidenceRecords: evs,
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.indicators['CT-01'].hasContextConflict).toBe(true);
    expect(res.indicators['CT-01'].conflictSummary).toContain('LEVEL_1');
    expect(res.indicators['CT-01'].conflictSummary).toContain('LEVEL_4');
    expect(res.indicators['CT-01'].levelDistribution).toEqual({
      LEVEL_0: 0,
      LEVEL_1: 1,
      LEVEL_2: 0,
      LEVEL_3: 0,
      LEVEL_4: 1,
    });
    expect(res.skills.critical_thinking.hasContextConflict).toBe(true);
  });

  it('Ref Case 13: repeat_after_solution is excluded from independent scoring and sufficiency inflation', () => {
    const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_la_02')!;
    let session = createBaselineSession({ userId: 'u_rep', seed: 'rep_seed', nowIso: '2026-12-21T08:00:00.000Z' });
    session = submitBaselineTaskResponse(session, task, {
      selectedOptionId: 'bl_la_02_o1',
      assistanceStatus: 'solution_revealed',
      nowIso: '2026-12-21T08:01:00.000Z',
    });
    session = submitBaselineTaskResponse(session, task, {
      selectedOptionId: 'bl_la_02_o2',
      assistanceStatus: 'none', // engine preserves repeat_after_solution!
      nowIso: '2026-12-21T08:02:00.000Z',
    });
    const done = completeBaselineSession(session, { nowIso: '2026-12-21T08:05:00.000Z' });

    const res = computeCognitiveScoring({
      userId: 'u_rep',
      baselineSessions: [done.session],
      protectedBaselineEvidence: done.newEvidence,
      evidenceRecords: [],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });
    expect(res.eligibleEvidenceIds).toHaveLength(0);
    expect(res.excludedEvidenceIds.length).toBeGreaterThan(0);
    expect(
      res.evidenceEligibilityResults.every((r) =>
        r.reasonCodes.includes('REPEAT_AFTER_SOLUTION_EXCLUDED')
      )
    ).toBe(true);
  });

  it('Ref Case 14 & 15: detects BOU-023 orphan evidence & count mismatch while preserving protectedBaselineEvidence', () => {
    const orphanEv = makeRubricEvidence({
      evidenceId: 'ev_orphan',
      activityId: 'act_evicted_fifo_999',
      sourceType: 'lab_exercise',
      sourceContentId: 'ex_root_01',
    });
    const existingAct: ActivityRecord = {
      activityId: 'act_real_1',
      userId: 'u_b23',
      activityType: 'exercise_completed',
      contentId: 'ex_root_01',
      contentVersion: '1.0.0',
      status: 'COMPLETED',
      sourceType: 'lab_exercise',
      idempotencyKey: 'ex:1',
      resultRef: { exerciseId: 'ex_root_01', xpAwarded: 20 },
    };
    const protectedEv = makeRubricEvidence({
      evidenceId: 'ev_protected_bl',
      skillId: 'critical_thinking',
      indicatorId: 'CT-02',
      sourceType: 'initial_assessment',
      sourceContentId: 'bl_ct_01',
      activityId: 'act_bl_1',
      decisionId: 'blr_1',
      measurementValue: 3,
    });

    const res = computeCognitiveScoring({
      userId: 'u_b23',
      evidenceRecords: [orphanEv],
      protectedBaselineEvidence: [protectedEv],
      activityRecords: [existingAct],
      legacySnapshot: {
        cumulativeSkillScores: {
          logical_analysis: 70,
          critical_thinking: null,
          alternative_generation: null,
          consequence_foresight: null,
          stakeholder_empathy: null,
          cognitive_flexibility: null,
        },
        skillEvidenceCounts: {
          logical_analysis: 25, // higher than actual traceable count!
          critical_thinking: 0,
          alternative_generation: 0,
          consequence_foresight: 0,
          stakeholder_empathy: 0,
          cognitive_flexibility: 0,
        },
        cognitiveAssessmentStatus: 'MEASURED',
      },
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.orphanAudit.isRecordHistoryComplete).toBe(false);
    expect(res.orphanAudit.partialRebuildOnly).toBe(true);
    expect(res.orphanAudit.orphanActivityRefEvidenceIds).toContain('ev_orphan');
    expect(res.orphanAudit.protectedBaselineEvidenceCount).toBe(1);
    expect(res.orphanAudit.countMismatches.length).toBeGreaterThan(0);
    expect(res.invariants.isPartialRederivation).toBe(true);
    // Protected baseline evidence still works intact
    expect(res.indicators['CT-02'].performanceLevel).toBe('LEVEL_3');
  });

  it('Ref Case 16: never mixes legacy 0_100 scale with rubric_level_0_4 scale', () => {
    const legacyEv = makeRubricEvidence({
      evidenceId: 'ev_old_80',
      skillId: 'logical_analysis',
      indicatorId: 'LA-01',
      measurementValue: 80,
      measurementScale: '0_100',
      mappingStatus: 'broad_rubric_estimate',
      sourceType: 'scenario_simulation',
    });
    const newEv = makeRubricEvidence({
      evidenceId: 'ev_new_3',
      skillId: 'logical_analysis',
      indicatorId: 'LA-01',
      measurementValue: 3,
      measurementScale: 'rubric_level_0_4',
    });

    const res = computeCognitiveScoring({
      userId: 'u_mix',
      evidenceRecords: [legacyEv, newEv],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(res.eligibleEvidenceIds).toEqual(['ev_new_3']);
    expect(res.excludedEvidenceIds).toEqual(['ev_old_80']);
    expect(res.indicators['LA-01'].performanceLevel).toBe('LEVEL_3');
    expect(res.legacyAssessmentSummary.legacyScale0to100EvidenceCount).toBe(1);
    expect(res.invariants.noScaleMixingPerformed).toBe(true);
    const oldGate = res.evidenceEligibilityResults.find((r) => r.evidenceId === 'ev_old_80')!;
    expect(oldGate.reasonCodes).toContain('INCOMPATIBLE_SCALE_LEGACY_0_100');
  });

  it('Ref Case 17: Order 06 baseline completion strictly separates FULL vs PARTIAL_WITH_UNANSWERED vs WITH_PENDING_OPEN_ENDED', () => {
    const la1 = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_la_01')!;
    const ag1 = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_ag_01')!;
    const ct2 = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_ct_02')!;

    let partialSession = createBaselineSession({
      userId: 'u_part',
      seed: 'part_seed',
      nowIso: '2026-12-21T08:00:00.000Z',
    });
    partialSession = submitBaselineTaskResponse(partialSession, la1, {
      selectedOptionId: 'bl_la_01_o2',
      assistanceStatus: 'none',
    });
    partialSession = submitBaselineTaskResponse(partialSession, ag1, {
      writtenResponse: 'استجابة مفتوحة للمراجعة',
    });
    partialSession = skipBaselineTask(partialSession, ct2);

    // Strict mode MUST reject completing with 9 unanswered non-skipped tasks
    const blocked = completeBaselineSession(partialSession, { allowPartialCompletion: false });
    expect(blocked.session.status).toBe('IN_PROGRESS');
    expect(blocked.newEvidence).toHaveLength(0);

    // Explicit partial report carries honest flags
    const allowedPartial = completeBaselineSession(partialSession, { allowPartialCompletion: true });
    const report = generateBaselineReport(allowedPartial.session);
    expect(report.completedTasksCount).toBe(1);
    expect(report.pendingAssessmentTasksCount).toBe(1);
    expect(report.skippedTasksCount).toBe(1);
    expect(report.incompleteTasksCount).toBe(9);
    expect(report.isPartialReport).toBe(true);
    expect(report.sessionCompletionStatus).toBe('PARTIAL_WITH_UNANSWERED');
    expect(report.assessmentCompletionStatus).toBe('INCOMPLETE');
  });

  it('guarantees determinism, order independence, duplicate rejection, MCQ generation guard, and validated recommendations', () => {
    const e1 = makeRubricEvidence({ evidenceId: 'ev_z', indicatorId: 'LA-01', decisionId: 'd1', sessionId: 's1', measurementValue: 2 });
    const e2 = makeRubricEvidence({ evidenceId: 'ev_a', indicatorId: 'LA-01', decisionId: 'd2', sessionId: 's2', measurementValue: 4 });
    const mcqGen = makeRubricEvidence({
      evidenceId: 'ev_mcq_ag01',
      skillId: 'alternative_generation',
      indicatorId: 'AG-01',
      sourceContentId: 'bl_ag_02', // single_choice!
      measurementValue: 4,
    });

    const r1 = computeCognitiveScoring({
      userId: 'u_det',
      evidenceRecords: [e1, e2, e2, mcqGen],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });
    const r2 = computeCognitiveScoring({
      userId: 'u_det',
      evidenceRecords: [mcqGen, e2, e1],
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(r1.eligibleEvidenceIds).toEqual(r2.eligibleEvidenceIds);
    expect(r1.indicators['LA-01'].performanceLevel).toBe(r2.indicators['LA-01'].performanceLevel);
    expect(r1.indicators['AG-01'].performanceLevel).toBeNull();
    expect(
      r1.evidenceEligibilityResults.find((x) => x.evidenceId === 'ev_mcq_ag01')?.reasonCodes
    ).toContain('MISSING_GENERATION_OPPORTUNITY_IN_MCQ');

    // No NaN / Infinity in ordinal aggregation
    const aggCheck = aggregateOrdinalLevels([{ ordinal: NaN, context: null }, { ordinal: Infinity, context: null }]);
    expect(aggCheck.summaryLevel).toBeNull();

    // All recommendations point to real existing content
    const realIds = new Set([
      ...ACADEMY_LESSONS.map((l) => l.id),
      ...THINKING_LAB_EXERCISES.map((e) => e.id),
      ...ALL_SCENARIOS.map((s) => s.id),
    ]);
    for (const rec of r1.recommendations) {
      expect(realIds.has(rec.targetId)).toBe(true);
    }

    // All 12 baseline tasks & all 10 lab exercises mapped in performance mode tables
    expect(Object.keys(BASELINE_TASK_PERFORMANCE_MODE)).toHaveLength(12);
    expect(Object.keys(THINKING_LAB_PERFORMANCE_MODE)).toHaveLength(10);
    expect(DEFAULT_SCORING_POLICY.allowScaleMixing0to100And0to4).toBe(false);
  });

  it('produces side-by-side legacy vs new comparison on identical profile inputs', () => {
    const profile = createDefaultProfile('u_cmp');
    profile.cumulativeSkillScores.logical_analysis = 82;
    profile.cumulativeSkillScores.critical_thinking = 76;
    profile.skillEvidenceCounts = {
      logical_analysis: 3,
      critical_thinking: 2,
      alternative_generation: 0,
      consequence_foresight: 0,
      stakeholder_empathy: 0,
      cognitive_flexibility: 0,
    };
    profile.cognitiveAssessmentStatus = 'MEASURED';

    const cmp = compareLegacyVsNewScoring({
      subjectLabel: 'مقارنة مرجعية prof_01',
      profile,
      referenceNowIso: '2026-12-21T10:00:00.000Z',
    });

    expect(cmp.legacyEngine.weightedOverallScore).toBe(79);
    expect(cmp.newEngine.overallMeasurementStatus).toBe('UNMEASURED');
    expect(cmp.differencesAndReasons.length).toBeGreaterThanOrEqual(2);
  });
});
