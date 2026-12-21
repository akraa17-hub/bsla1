import { describe, expect, it } from 'vitest';
import {
  COGNITIVE_EVIDENCE_MATRIX,
  COGNITIVE_INDICATOR_REGISTRY,
  COGNITIVE_OVERLAP_NOTES,
  COGNITIVE_RUBRIC_REGISTRY,
  COGNITIVE_SKILL_REGISTRY,
  COGNITIVE_TERMINOLOGY,
  EVIDENCE_QUALITY_FACTORS,
  getEvidenceMatrixForIndicator,
  getIndicatorsForSkill,
  getRubricForIndicator,
  INDICATOR_ORDER,
  INTERIM_WEIGHT_AUDIT,
  PERFORMANCE_DOMAIN_CONCEPTS,
  RUBRIC_LEVEL_ORDER,
  SKILL_ORDER,
  validateCognitiveFrameworkIntegrity,
} from '../src/core/cognitiveFramework';
import type { ActivityRecord, CognitiveEvidence, PatternObservation, XpTransaction } from '../src/core/evidenceModel';
import { ACADEMY_LESSONS } from '../src/data/academyData';
import { ALL_SCENARIOS } from '../src/data/scenarios';
import { THINKING_LAB_EXERCISES } from '../src/data/thinkingLabData';
import {
  advanceLinearNode,
  createScenarioSession,
  requestAdditionalNodeInfo,
  submitNodeDecision,
} from '../src/engines/decisionEngine';
import { MICRO_GAMES_CATALOG } from '../src/engines/microGameEngine';
import { generateFinalAnalysisReport } from '../src/engines/scoringEngine';
import {
  appendWithCap,
  buildScenarioSkillEvidenceRecords,
  MAX_STORED_ACTIVITY_RECORDS,
  MAX_STORED_EVIDENCE_RECORDS,
  MAX_STORED_PATTERN_OBSERVATIONS,
  MAX_STORED_XP_TRANSACTIONS,
} from '../src/services/evidenceTrackingService';
import {
  createDefaultProfile,
  recordCompletedScenarioImpact,
  setUserDataRepository,
} from '../src/services/storageService';
import type { UserDataRepository } from '../src/repositories/userDataRepository';
import type { ScenarioSession, UserProfile } from '../src/types/bousalah';

function createMemoryRepo(): UserDataRepository {
  let activeId = 'user_retention_test';
  let profiles: Record<string, UserProfile> = {};
  const sessions: Record<string, ScenarioSession[]> = {};
  return {
    getActiveUserId: () => activeId,
    setActiveUserId: (id) => {
      activeId = id;
    },
    loadProfilesMap: () => ({ ...profiles }),
    saveProfilesMap: (map) => {
      profiles = { ...map };
    },
    loadSessions: (uid) => [...(sessions[uid] ?? [])],
    saveSessions: (uid, list) => {
      sessions[uid] = [...list];
    },
    loadGeneratedScenarios: () => [],
    saveGeneratedScenarios: () => {},
    loadLegacyBackup: () => null,
    saveLegacyBackup: () => {},
    clearLegacyBackup: () => {},
    clearUserRecords: (uid) => {
      delete profiles[uid];
      delete sessions[uid];
    },
  };
}

describe('Order 05-A: 30 Indicators, Rubrics, Evidence Matrix & Concepts', () => {
  const validLessonIds = ACADEMY_LESSONS.map((l) => l.id);
  const validScenarioIds = ALL_SCENARIOS.map((s) => s.id);

  it('passes extended framework integrity validation across skills, 30 indicators, 30 rubrics, and evidence matrix', () => {
    const report = validateCognitiveFrameworkIntegrity(validLessonIds, validScenarioIds);
    expect(report.valid).toBe(true);
    expect(report.weightSum).toBe(1);
    expect(report.indicatorCount).toBe(30);
    expect(report.rubricCount).toBe(30);
    expect(report.matrixEntryCount).toBeGreaterThanOrEqual(30);
    expect(report.issues).toEqual([]);
  });

  it('defines exactly 5 unique indicators for each of the 6 core skills', () => {
    expect(INDICATOR_ORDER).toHaveLength(30);
    expect(new Set(INDICATOR_ORDER).size).toBe(30);

    for (const skillId of SKILL_ORDER) {
      const indicators = getIndicatorsForSkill(skillId);
      expect(indicators).toHaveLength(5);
      for (const ind of indicators) {
        expect(ind.skillId).toBe(skillId);
        expect(ind.arabicName.trim().length).toBeGreaterThan(0);
        expect(ind.englishName.trim().length).toBeGreaterThan(0);
        expect(ind.operationalDefinition.trim().length).toBeGreaterThan(0);
        expect(ind.observableBehaviors.length).toBeGreaterThanOrEqual(2);
        expect(ind.appropriatePerformanceExamples.length).toBeGreaterThanOrEqual(1);
        expect(ind.insufficientEvidenceExamples.length).toBeGreaterThanOrEqual(1);
        expect(ind.suitableActivityTypes.length).toBeGreaterThanOrEqual(1);
        expect(ind.measurementOpportunityConditions.trim().length).toBeGreaterThan(0);
        expect(ind.rubricRef).toBe(`RUBRIC-${ind.id}`);
        expect(ind.interpretationLimits.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides 30 distinct descriptive rubrics with NOT_ASSESSED + Levels 0..4 and no generic copy-paste', () => {
    const level2Descriptions = new Set<string>();
    const level4Descriptions = new Set<string>();

    for (const indId of INDICATOR_ORDER) {
      const rubric = getRubricForIndicator(indId);
      expect(rubric.rubricId).toBe(`RUBRIC-${indId}`);
      expect(rubric.isClinicallyCalibrated).toBe(false);
      expect(Object.keys(rubric.levels)).toHaveLength(6);

      const perRubricSet = new Set<string>();
      for (const levelKey of RUBRIC_LEVEL_ORDER) {
        const text = rubric.levels[levelKey].trim();
        expect(text.length).toBeGreaterThan(10);
        expect(text).not.toMatch(/%/); // no premature percentage conversions
        perRubricSet.add(text);
      }
      expect(perRubricSet.size).toBe(6); // NOT_ASSESSED distinct from LEVEL_0..4
      level2Descriptions.add(rubric.levels.LEVEL_2);
      level4Descriptions.add(rubric.levels.LEVEL_4);
    }

    // Confirm descriptions are tailored per indicator, not cloned boilerplate
    expect(level2Descriptions.size).toBe(30);
    expect(level4Descriptions.size).toBe(30);
  });

  it('does not seed default indicator or skill scores on a new profile', () => {
    const fresh = createDefaultProfile('fresh_user_05a');
    expect(fresh.cognitiveAssessmentStatus).toBe('UNMEASURED');
    expect(fresh.evidenceRecords).toEqual([]);
    for (const skillId of SKILL_ORDER) {
      expect(fresh.cumulativeSkillScores[skillId]).toBeNull();
      expect(fresh.skillEvidenceCounts?.[skillId]).toBe(0);
    }
    expect('indicatorScores' in fresh).toBe(false);
  });

  it('guards evidence matrix integrity including not_suitable links for impulse_radar->CT-01 and MCQ->AG-01', () => {
    for (const indId of INDICATOR_ORDER) {
      const entries = getEvidenceMatrixForIndicator(indId);
      expect(entries.length).toBeGreaterThanOrEqual(1);
    }

    const ct01Microgame = COGNITIVE_EVIDENCE_MATRIX.find(
      (e) => e.indicatorId === 'CT-01' && e.activityType === 'microgame_indirect'
    );
    expect(ct01Microgame?.relationType).toBe('not_suitable');

    const ag01Scenario = COGNITIVE_EVIDENCE_MATRIX.find(
      (e) => e.indicatorId === 'AG-01' && e.activityType === 'scenario_simulation'
    );
    expect(ag01Scenario?.relationType).toBe('not_suitable');
  });

  it('defines all 6 performance concepts, 9 evidence quality factors, 6 overlap rules, and matching weight audit', () => {
    expect(Object.keys(PERFORMANCE_DOMAIN_CONCEPTS)).toEqual([
      'knowledge',
      'understanding',
      'application',
      'performance',
      'mastery',
      'transfer',
    ]);
    expect(Object.keys(EVIDENCE_QUALITY_FACTORS)).toEqual([
      'relevance',
      'specificity',
      'independence',
      'diversity',
      'recency',
      'task_difficulty',
      'assistance',
      'repeat_attempt',
      'evidence_completeness',
    ]);
    expect(COGNITIVE_OVERLAP_NOTES.length).toBeGreaterThanOrEqual(6);
    expect(INTERIM_WEIGHT_AUDIT).toHaveLength(6);
    for (const entry of INTERIM_WEIGHT_AUDIT) {
      expect(COGNITIVE_SKILL_REGISTRY[entry.skillId].weight).toBe(entry.weight);
      expect(entry.origin).toBe('legacy_engine');
    }
    const textBlob = [
      ...Object.values(COGNITIVE_INDICATOR_REGISTRY).map((i) => `${i.arabicName} ${i.operationalDefinition}`),
      ...Object.values(COGNITIVE_RUBRIC_REGISTRY).flatMap((r) => Object.values(r.levels)),
    ].join(' ');
    for (const term of COGNITIVE_TERMINOLOGY.prohibitedTerms) {
      expect(textBlob).not.toContain(term);
    }
  });
});

describe('Order 05-A: Content Audit Grounding & requestedAssistance Integrity', () => {
  it('matches live content counts and exposes real coverage gaps (cognitive_flexibility lab gap, BOU-007 missing lessons)', () => {
    expect(ALL_SCENARIOS).toHaveLength(25);
    expect(ACADEMY_LESSONS).toHaveLength(14);
    expect(THINKING_LAB_EXERCISES).toHaveLength(10);
    expect(Object.keys(MICRO_GAMES_CATALOG).sort()).toEqual([
      'fact_filter',
      'impulse_radar',
      'stakeholder_matrix',
    ]);

    const flexLabCount = THINKING_LAB_EXERCISES.filter(
      (ex) => ex.targetSkill === 'cognitive_flexibility'
    ).length;
    expect(flexLabCount).toBe(0);

    // Every scenario option currently emits skillImpacts for all 6 skills (broad rubric behavior)
    const prof01 = ALL_SCENARIOS.find((s) => s.id === 'prof_01')!;
    const stage1 = prof01.nodes.node_stage1;
    for (const opt of stage1.options ?? []) {
      expect(Object.keys(opt.skillImpacts)).toHaveLength(6);
    }

    // Confirm BOU-007 still has exact 2 missing lessons (deferred to Academy Orders 25-29)
    const lessonSet = new Set(ACADEMY_LESSONS.map((l) => l.id));
    const missingRefs: string[] = [];
    for (const sc of ALL_SCENARIOS) {
      for (const lid of sc.relatedAcademyLessonIds ?? []) {
        if (!lessonSet.has(lid)) missingRefs.push(`${sc.id}:${lid}`);
      }
    }
    expect(missingRefs.sort()).toEqual([
      'fam_04:acad_alternative_generation',
      'phil_03:acad_stakeholder_empathy',
    ]);
  });

  it('never conflates requestedAdditionalInfo with requestedAssistance and keeps indicatorId optional/unset', () => {
    const prof01 = ALL_SCENARIOS.find((s) => s.id === 'prof_01')!;
    const stage1 = prof01.nodes.node_stage1;
    const opt = stage1.options![1]; // investigative path prof_01_o2
    let session = createScenarioSession(prof01, 1);
    session = advanceLinearNode(prof01, session);

    // Case A: user DOES request additional domain info (positive inquiry, NOT assistance)
    session = requestAdditionalNodeInfo(prof01, session);
    const { updatedSession } = submitNodeDecision(prof01, session, opt.id);
    session = updatedSession;
    expect(session.decisions[0].requestedAdditionalInfo).toBe(true);
    const reportWithInfo = generateFinalAnalysisReport(prof01, session);
    const evWithoutHintEvent = buildScenarioSkillEvidenceRecords(
      'user_1',
      prof01,
      session,
      reportWithInfo,
      'act_1'
    );
    expect(evWithoutHintEvent.length).toBe(6);
    for (const ev of evWithoutHintEvent) {
      expect(ev.requestedAssistance).toBeUndefined();
      expect(ev.indicatorId).toBeUndefined(); // never guessed for broad legacy scores
    }

    // Case B: explicit assistance event sets requestedAssistance accurately
    const evWithExplicitHint = buildScenarioSkillEvidenceRecords(
      'user_1',
      prof01,
      session,
      reportWithInfo,
      'act_2',
      undefined,
      { requestedAssistance: true }
    );
    for (const ev of evWithExplicitHint) {
      expect(ev.requestedAssistance).toBe(true);
    }

    const evWithExplicitIndependent = buildScenarioSkillEvidenceRecords(
      'user_1',
      prof01,
      session,
      reportWithInfo,
      'act_3',
      undefined,
      { requestedAssistance: false }
    );
    for (const ev of evWithExplicitIndependent) {
      expect(ev.requestedAssistance).toBe(false);
    }
  });
});

describe('Order 05-A: Retention Cap Overflow Audit (exposing real FIFO eviction behavior)', () => {
  it('enforces exact caps and documents FIFO eviction for 121 activities, 301 evidences, 151 pattern observations, and 151 XP transactions', () => {
    // 1. Activities: 121 -> 120 (oldest #1 dropped)
    const acts: ActivityRecord[] = Array.from({ length: 121 }, (_, i) => ({
      activityId: `act_${i + 1}`,
      userId: 'u1',
      activityType: 'lesson_completed',
      contentId: `lesson_${i + 1}`,
      contentVersion: '1',
      status: 'COMPLETED',
      sourceType: 'learning_activity_check',
      resultRef: { lessonId: `lesson_${i + 1}`, xpAwarded: 10 },
      idempotencyKey: `lesson:${i + 1}`,
    }));
    const cappedActs = appendWithCap([], acts, MAX_STORED_ACTIVITY_RECORDS);
    expect(cappedActs).toHaveLength(120);
    expect(cappedActs.some((a) => a.activityId === 'act_1')).toBe(false);
    expect(cappedActs.some((a) => a.activityId === 'act_121')).toBe(true);

    // 2. Evidences: 301 -> 300 (oldest #1 dropped, orphan ref to act_1 possible)
    const evs: CognitiveEvidence[] = Array.from({ length: 301 }, (_, i) => ({
      evidenceId: `ev_${i + 1}`,
      userId: 'u1',
      skillId: 'logical_analysis',
      activityId: i === 0 ? 'act_1' : 'act_121',
      sourceType: 'scenario_simulation',
      sourceContentId: 'prof_01',
      sourceContentVersion: '1',
      observedAt: '2026-12-21T00:00:00.000Z',
      measurementValue: 75,
      measurementScale: '0_100',
      assessmentMethod: 'test',
      assessmentVersion: '0.3.1',
      evidenceStatus: 'PRELIMINARY',
      mappingStatus: 'direct_rubric',
    }));
    const cappedEvs = appendWithCap([], evs, MAX_STORED_EVIDENCE_RECORDS);
    expect(cappedEvs).toHaveLength(300);
    expect(cappedEvs.some((e) => e.evidenceId === 'ev_1')).toBe(false);

    // Orphan reference check: evidence linked to evicted act_1 cannot resolve in cappedActs
    const evLinkedToEvictedAct: CognitiveEvidence = { ...evs[0], evidenceId: 'ev_orphan', activityId: 'act_1' };
    const storedActIds = new Set(cappedActs.map((a) => a.activityId));
    expect(storedActIds.has(evLinkedToEvictedAct.activityId)).toBe(false);

    // 3. Pattern observations: 151 -> 150
    const pats: PatternObservation[] = Array.from({ length: 151 }, (_, i) => ({
      observationId: `pat_${i + 1}`,
      userId: 'u1',
      patternId: 'rushed_closure',
      sourceType: 'decision_node_response',
      activityId: 'act_121',
      observedAt: '2026-12-21T00:00:00.000Z',
      polarity: 'supporting',
      detectionRulesVersion: '0.3.1',
      status: 'recorded',
    }));
    const cappedPats = appendWithCap([], pats, MAX_STORED_PATTERN_OBSERVATIONS);
    expect(cappedPats).toHaveLength(150);
    expect(cappedPats.some((p) => p.observationId === 'pat_1')).toBe(false);

    // 4. XP transactions: 151 -> 150 (total XP drift between actual 1510 and ledger sum 1500!)
    const txs: XpTransaction[] = Array.from({ length: 151 }, (_, i) => ({
      transactionId: `tx_${i + 1}`,
      userId: 'u1',
      sourceType: 'lesson_completion',
      amount: 10,
      reason: 'test',
      grantedAt: '2026-12-21T00:00:00.000Z',
      idempotencyKey: `tx_${i + 1}`,
    }));
    const trueXpTotal = txs.reduce((acc, t) => acc + t.amount, 0);
    const cappedTxs = appendWithCap([], txs, MAX_STORED_XP_TRANSACTIONS);
    const ledgerSum = cappedTxs.reduce((acc, t) => acc + t.amount, 0);
    expect(cappedTxs).toHaveLength(150);
    expect(trueXpTotal).toBe(1510);
    expect(ledgerSum).toBe(1500); // real documented gap BOU-023: cannot rebuild exact balance after cap
  });

  it('preserves session idempotency via uncapped processedSessionIds even after 121 scenario completions, while exposing ledger/evidence cap drift', () => {
    setUserDataRepository(createMemoryRepo());
    const prof01 = ALL_SCENARIOS.find((s) => s.id === 'prof_01')!;
    const stage1 = prof01.nodes.node_stage1;
    const opt = stage1.options![1];

    let profile = createDefaultProfile('u_overflow');
    let firstSessionId = '';
    let firstActivityId = '';
    let expectedTotalScenarioXp = 0;

    for (let i = 1; i <= 121; i++) {
      let sess = createScenarioSession(prof01, i);
      sess = advanceLinearNode(prof01, sess);
      const { updatedSession } = submitNodeDecision(prof01, sess, opt.id);
      sess = updatedSession;
      const report = generateFinalAnalysisReport(prof01, sess);
      if (i === 1) {
        firstSessionId = sess.id;
      }
      expectedTotalScenarioXp += report.xpEarned;
      profile = recordCompletedScenarioImpact(profile, prof01, sess, report);
      if (i === 1) {
        firstActivityId = profile.activityRecords![0].activityId;
      }
    }

    // Caps enforced:
    expect(profile.activityRecords).toHaveLength(120);
    expect(profile.evidenceRecords).toHaveLength(300); // 121 * 6 = 726 -> capped to 300!
    expect(profile.skillEvidenceCounts?.logical_analysis).toBe(121);
    const storedLogicalEvidences = (profile.evidenceRecords ?? []).filter(
      (e) => e.skillId === 'logical_analysis'
    ).length;
    expect(storedLogicalEvidences).toBeLessThan(121); // real gap: cannot reconstruct 121 evidences from capped 300

    // First activity was evicted while its sessionId stays guarded
    expect(profile.activityRecords?.some((a) => a.activityId === firstActivityId)).toBe(false);
    expect(profile.processedSessionIds).toContain(firstSessionId);

    // Re-recording the evicted first session MUST STILL BE BLOCKED by processedSessionIds
    const xpBeforeReplay = profile.xp;
    const countBeforeReplay = profile.skillEvidenceCounts?.logical_analysis;
    const fakeReplaySess = { ...createScenarioSession(prof01, 1), id: firstSessionId };
    const fakeReplayReport = generateFinalAnalysisReport(prof01, fakeReplaySess);
    const afterReplay = recordCompletedScenarioImpact(profile, prof01, fakeReplaySess, fakeReplayReport);
    expect(afterReplay.xp).toBe(xpBeforeReplay);
    expect(afterReplay.skillEvidenceCounts?.logical_analysis).toBe(countBeforeReplay);

    // Note: total profile.xp includes scenario XP + achievement bonuses, and exceeds capped ledger when >150 txs
    expect(profile.xp).toBeGreaterThanOrEqual(expectedTotalScenarioXp);
  });
});
