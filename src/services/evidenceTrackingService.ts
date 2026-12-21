/**
 * Pure Provenance & Record Builders for Order 04 Unified Data Model.
 *
 * Builds ActivityRecord, CognitiveEvidence, PatternObservation, and XpTransaction
 * records strictly from real engine outputs without fabricating synthetic values.
 */

import {
  ASSESSMENT_RULES_VERSION,
  CONTENT_BASELINE_VERSION,
  LEGACY_UNKNOWN_VERSION,
} from '../core/constants';
import {
  type ActivityRecord,
  type CognitiveEvidence,
  type EvidenceMappingStatus,
  type PatternObservation,
  type XpTransaction,
} from '../core/evidenceModel';
import { SKILL_ORDER } from '../core/cognitiveFramework';
import { generateEntityId } from '../core/idGenerator';
import type {
  FinalAnalysisReport,
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
} from '../types/bousalah';

/** Caps kept to protect localStorage from unbounded growth while preserving recent history. */
export const MAX_STORED_ACTIVITY_RECORDS = 120;
export const MAX_STORED_EVIDENCE_RECORDS = 300;
export const MAX_STORED_PATTERN_OBSERVATIONS = 150;
export const MAX_STORED_XP_TRANSACTIONS = 150;

export function buildScenarioActivityRecord(
  userId: string,
  scenario: Scenario,
  session: ScenarioSession,
  report: FinalAnalysisReport,
  nowIso: string = new Date().toISOString()
): ActivityRecord {
  return {
    activityId: generateEntityId('activity', scenario.id),
    userId,
    activityType: 'scenario_completed',
    contentId: scenario.id,
    contentVersion: session.scenarioVersion ?? scenario.contentVersion ?? CONTENT_BASELINE_VERSION,
    sessionId: session.id,
    worldId: scenario.worldId,
    attemptNumber: session.attemptNumber,
    startedAt: session.startedAt,
    completedAt: session.completedAt ?? nowIso,
    status: 'COMPLETED',
    sourceType: 'scenario_simulation',
    resultRef: {
      endingId: report.ending.id,
      overallDecisionQuality: report.overallDecisionQuality,
      overallOutcomeQuality: report.overallOutcomeQuality,
    },
    idempotencyKey: `scenario_completed:${session.id}`,
  };
}

/**
 * Emits CognitiveEvidence records for each measured skill in a completed scenario.
 * Explicitly classifies mappingStatus:
 * - `direct_rubric` when the skill is listed in `scenario.targetSkills`.
 * - `broad_rubric_estimate` when emitted by legacy options that score non-target skills broadly.
 */
export function buildScenarioSkillEvidenceRecords(
  userId: string,
  scenario: Scenario,
  session: ScenarioSession,
  report: FinalAnalysisReport,
  activityId: string,
  nowIso: string = new Date().toISOString(),
  options?: { requestedAssistance?: boolean }
): CognitiveEvidence[] {
  const targetSet = new Set(scenario.targetSkills);
  const contentVersion =
    session.scenarioVersion ?? scenario.contentVersion ?? CONTENT_BASELINE_VERSION;
  const assessmentVersion = session.assessmentVersion ?? ASSESSMENT_RULES_VERSION;
  const observedAt = session.completedAt ?? nowIso;

  const records: CognitiveEvidence[] = [];
  for (const skillId of SKILL_ORDER) {
    const val = report.skillBreakdown[skillId];
    if (val === null || val === undefined || Number.isNaN(val)) {
      continue;
    }
    const mappingStatus: EvidenceMappingStatus = targetSet.has(skillId)
      ? 'direct_rubric'
      : 'broad_rubric_estimate';

    const record: CognitiveEvidence = {
      evidenceId: generateEntityId('evidence', skillId),
      userId,
      skillId,
      activityId,
      sessionId: session.id,
      sourceType: 'scenario_simulation',
      sourceContentId: scenario.id,
      sourceContentVersion: contentVersion,
      observedAt,
      measurementValue: Math.round(val),
      measurementScale: '0_100',
      assessmentMethod: 'scenario_option_rubric_average',
      assessmentVersion,
      evidenceStatus: 'PRELIMINARY',
      mappingStatus,
      activityDifficulty: scenario.difficulty,
      isRepeatAttempt: session.attemptNumber > 1,
    };
    if (typeof options?.requestedAssistance === 'boolean') {
      record.requestedAssistance = options.requestedAssistance;
    }
    records.push(record);
  }
  return records;
}

export function buildScenarioPatternObservations(
  userId: string,
  scenario: Scenario,
  session: ScenarioSession,
  activityId: string,
  nowIso: string = new Date().toISOString()
): PatternObservation[] {
  const observations: PatternObservation[] = [];
  for (const d of session.decisions) {
    const node = scenario.nodes[d.nodeId];
    const opt = node?.options?.find((o) => o.id === d.optionId);
    if (opt?.patternSignal) {
      observations.push({
        observationId: generateEntityId('pattern_observation', opt.patternSignal),
        userId,
        patternId: opt.patternSignal,
        sourceType: 'decision_node_response',
        activityId,
        sessionId: session.id,
        decisionId: d.decisionId,
        observedAt: d.timestamp || nowIso,
        polarity: 'supporting',
        detectionRulesVersion: session.assessmentVersion ?? ASSESSMENT_RULES_VERSION,
        status: 'recorded',
      });
    }
  }
  return observations;
}

export function buildMicroGameActivityRecord(
  userId: string,
  result: MicroGameTelemetryResult
): ActivityRecord {
  return {
    activityId: generateEntityId('activity', result.gameType),
    userId,
    activityType: 'microgame_completed',
    contentId: result.gameType,
    contentVersion: CONTENT_BASELINE_VERSION,
    gameAttemptId: result.id,
    gameType: result.gameType,
    gameMode: result.mode,
    completedAt: result.timestamp,
    status: 'COMPLETED',
    sourceType: 'microgame_indirect',
    resultRef: {
      rawScore: result.score,
      accuracyRate: result.accuracyRate,
      xpAwarded: result.xpEarned,
    },
    idempotencyKey: `microgame_completed:${result.id}`,
  };
}

/**
 * Separates raw micro-game performance from the derived cognitive indicator.
 * Explicitly flags existing micro-game -> skill links as `legacy_unvalidated_mapping`
 * pending Order 30–36 review (does NOT silently invent a new mapping).
 */
export function buildMicroGameIndirectEvidenceRecord(
  userId: string,
  result: MicroGameTelemetryResult,
  activityId: string
): CognitiveEvidence {
  return {
    evidenceId: generateEntityId('evidence', result.targetSkill),
    userId,
    skillId: result.targetSkill,
    activityId,
    sourceType: 'microgame_indirect',
    sourceContentId: result.gameType,
    sourceContentVersion: LEGACY_UNKNOWN_VERSION,
    observedAt: result.timestamp,
    measurementValue: Math.round(result.score),
    measurementScale: '0_100',
    assessmentMethod: 'microgame_composite_score_legacy_link',
    assessmentVersion: ASSESSMENT_RULES_VERSION,
    evidenceStatus: 'PRELIMINARY',
    mappingStatus: 'legacy_unvalidated_mapping',
  };
}

export function buildLessonActivityRecord(
  userId: string,
  lessonId: string,
  xpAwarded: number,
  nowIso: string = new Date().toISOString()
): ActivityRecord {
  return {
    activityId: generateEntityId('activity', 'lesson'),
    userId,
    activityType: 'lesson_completed',
    contentId: lessonId,
    contentVersion: CONTENT_BASELINE_VERSION,
    completedAt: nowIso,
    status: 'COMPLETED',
    sourceType: 'learning_activity_check',
    resultRef: { lessonId, xpAwarded },
    idempotencyKey: `lesson_completed:${userId}:${lessonId}`,
  };
}

export function buildExerciseActivityRecord(
  userId: string,
  exerciseId: string,
  xpAwarded: number,
  nowIso: string = new Date().toISOString()
): ActivityRecord {
  return {
    activityId: generateEntityId('activity', 'exercise'),
    userId,
    activityType: 'exercise_completed',
    contentId: exerciseId,
    contentVersion: CONTENT_BASELINE_VERSION,
    completedAt: nowIso,
    status: 'COMPLETED',
    sourceType: 'lab_exercise',
    resultRef: { exerciseId, xpAwarded },
    idempotencyKey: `exercise_completed:${userId}:${exerciseId}`,
  };
}

export function buildXpTransaction(params: {
  userId: string;
  sourceType: XpTransaction['sourceType'];
  amount: number;
  reason: string;
  activityId?: string;
  grantedAt?: string;
  idempotencyKey: string;
}): XpTransaction {
  return {
    transactionId: generateEntityId('xp_transaction'),
    userId: params.userId,
    sourceType: params.sourceType,
    amount: Math.round(params.amount),
    reason: params.reason,
    activityId: params.activityId,
    grantedAt: params.grantedAt ?? new Date().toISOString(),
    idempotencyKey: params.idempotencyKey,
  };
}

export function appendWithCap<T>(existing: readonly T[] | undefined, items: readonly T[], cap: number): T[] {
  const combined = [...(existing ?? []), ...items];
  return combined.length > cap ? combined.slice(combined.length - cap) : combined;
}
