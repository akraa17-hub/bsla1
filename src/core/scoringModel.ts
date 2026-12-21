/**
 * Pure Central Contracts for the Evidence-Based Cognitive Scoring Engine (Order 07).
 *
 * Strictly independent of React, localStorage, and Gemini APIs.
 * Reuses existing `CognitiveEvidence`, `CognitiveSkillId`, `CognitiveIndicatorId`,
 * and descriptive `RubricLevelKey` (LEVEL_0..LEVEL_4) without duplicating schemas.
 *
 * Non-clinical, educational, versioned, and explicitly refuses:
 * - mixing `0_100` legacy scale with `rubric_level_0_4` ordinal levels
 * - treating XP, streaks, or SelfAssessment as cognitive evidence
 * - treating unmeasured indicators as zero or weakness
 * - multiplying performance by coverage
 */

import type { IsoTimestamp } from './dateTime';
import type { CognitiveIndicatorId } from './cognitiveIndicators';
import type { RubricLevelKey } from './cognitiveRubrics';
import type {
  ActivityRecord,
  CognitiveEvidence,
  EvidenceSourceType,
} from './evidenceModel';
import type {
  BaselineAssessmentSession,
  BaselineResponseStatus,
} from './baselineAssessmentModel';
import type {
  CognitiveSkillId,
  MeasurementStatus,
  MicroGameTelemetryResult,
  Scenario,
  ScenarioSession,
  UserProfile,
} from '../types/bousalah';

export type AssessedRubricLevel = Exclude<RubricLevelKey, 'NOT_ASSESSED'>;

/**
 * Operational performance mode distinguishing recognition/selection from open generation/transfer.
 * Order 07 Section 11 mandatory requirement.
 */
export type PerformanceMode =
  | 'recognition'
  | 'selection'
  | 'explanation'
  | 'generation'
  | 'application'
  | 'revision'
  | 'transfer';

/**
 * Operational evidence category aligned with `mappingStatus` and `sourceType`.
 * Order 07 Section 10.
 */
export type EvidenceCategory =
  | 'direct_appropriate'
  | 'indirect'
  | 'aggregate_estimate'
  | 'legacy_unverified'
  | 'not_suitable'
  | 'pending_assessment';

/**
 * Operational evidence sufficiency levels — decoupled from performance level.
 * Order 07 Section 16. Never claims psychometric/statistical certainty.
 */
export type EvidenceSufficiencyStatus =
  | 'NO_EVIDENCE'
  | 'LIMITED'
  | 'DEVELOPING'
  | 'SUFFICIENT_FOR_TRAINING';

/**
 * Explicit assessment status for an indicator or skill.
 * Order 07 Section 8.
 */
export type IndicatorAssessmentStatus =
  | 'NOT_ASSESSED'
  | 'PENDING_ASSESSMENT'
  | 'INSUFFICIENT_EVIDENCE'
  | 'INVALID_EVIDENCE'
  | 'ASSESSED';

export type EvidenceQualityFactorStatus = 'known' | 'unknown' | 'not_applicable';

export interface EvidenceQualityFactorScore {
  factorId:
    | 'relevance'
    | 'specificity'
    | 'independence'
    | 'diversity'
    | 'recency'
    | 'task_difficulty'
    | 'assistance'
    | 'repeat_attempt'
    | 'evidence_completeness';
  status: EvidenceQualityFactorStatus;
  operationalRating?: 'high' | 'moderate' | 'limited' | 'excluded';
  note: string;
}

/**
 * Assessment of all 9 approved evidence quality factors (Order 07 Section 14).
 * Uses transparent operational ratings — NO uncalibrated numeric weights.
 */
export interface EvidenceQualityAssessment {
  factors: readonly EvidenceQualityFactorScore[];
  knownFactorsCount: number;
  unknownFactorsCount: number;
  notApplicableFactorsCount: number;
  summaryNote: string;
}

export type EvidenceExclusionReasonCode =
  | 'MISSING_EVIDENCE_ID'
  | 'MISSING_SOURCE_METADATA'
  | 'MISSING_LINKED_ACTIVITY'
  | 'MISSING_LINKED_RESPONSE'
  | 'INVALID_SKILL_ID'
  | 'MISSING_OR_INVALID_INDICATOR_ID'
  | 'MISSING_RUBRIC_REFERENCE'
  | 'INVALID_MEASUREMENT_SCALE'
  | 'INVALID_MEASUREMENT_VALUE'
  | 'INCOMPATIBLE_SCALE_LEGACY_0_100'
  | 'NO_OBSERVATION_OPPORTUNITY'
  | 'PENDING_OPEN_ENDED_ASSESSMENT'
  | 'LEGACY_UNVERIFIED_SOURCE'
  | 'MICROGAME_UNVALIDATED_MAPPING'
  | 'BROAD_AGGREGATE_SCENARIO_ESTIMATE'
  | 'SELF_ASSESSMENT_NOT_OBJECTIVE'
  | 'NOT_SUITABLE_FOR_INDICATOR'
  | 'REPEAT_AFTER_SOLUTION_EXCLUDED'
  | 'DUPLICATE_EVIDENCE_ID'
  | 'MISSING_ASSESSMENT_VERSION'
  | 'UNTRACEABLE_SOURCE'
  | 'MISSING_GENERATION_OPPORTUNITY_IN_MCQ';

/**
 * Output of the central Evidence Eligibility Gate (Order 07 Section 9).
 * Excluded evidence is ALWAYS preserved with explicit reasons — never silently deleted.
 */
export interface EvidenceEligibilityResult {
  evidenceId: string;
  evidence: CognitiveEvidence;
  eligible: boolean;
  category: EvidenceCategory;
  performanceMode: PerformanceMode | null;
  reasonCodes: EvidenceExclusionReasonCode[];
  reasonsArabic: string[];
  rubricRef: string | null;
  assistanceClassification:
    | 'independent'
    | 'clarification_only'
    | 'additional_info_inquiry'
    | 'assisted'
    | 'solution_revealed'
    | 'repeat_after_solution'
    | 'unknown';
  recencyClassification: 'recent' | 'historical' | 'unknown';
}

/**
 * Groups multiple indicator mappings emitted from ONE single response/decision source
 * (e.g., `bl_la_01_o2` emitting LA-01, LA-02, LA-05 = 3 mappings, 1 evidenceGroupId).
 * Order 07 Section 12.
 */
export interface EvidenceGroup {
  evidenceGroupId: string;
  sourceKind: 'baseline_response' | 'decision_step' | 'activity' | 'unlinked_single';
  responseOrDecisionId: string | null;
  activityId: string;
  sessionId: string | null;
  sourceContentId: string;
  sourceType: EvidenceSourceType;
  worldContext: string | null;
  observedAt: IsoTimestamp;
  isRepeatAttempt: boolean;
  assistanceClassification: EvidenceEligibilityResult['assistanceClassification'];
  memberEvidenceIds: string[];
  coveredIndicatorIds: CognitiveIndicatorId[];
  eligibleEvidenceCount: number;
  /** Operational independence note: multiple indicators in one group count as 1 source response. */
  independentResponseUnitCount: 1;
}

export interface OrdinalLevelDistribution {
  LEVEL_0: number;
  LEVEL_1: number;
  LEVEL_2: number;
  LEVEL_3: number;
  LEVEL_4: number;
}

/**
 * Per-indicator assessment record (Order 07 Section 17).
 * Strictly separates `performanceLevel` from `evidenceSufficiency`.
 */
export interface IndicatorAssessment {
  indicatorId: CognitiveIndicatorId;
  skillId: CognitiveSkillId;
  rubricRef: string;
  /** Descriptive rubric level (`LEVEL_0`..`LEVEL_4`) or `null` if unassessed/invalid/pending. */
  performanceLevel: AssessedRubricLevel | null;
  performanceLevelArabic: string;
  /** Ordinal level distribution across eligible response groups (no fake decimals). */
  levelDistribution: OrdinalLevelDistribution;
  assessmentStatus: IndicatorAssessmentStatus;
  measurementStatus: MeasurementStatus;
  evidenceSufficiency: EvidenceSufficiencyStatus;
  /** True when eligible contexts differ by >= 2 rubric levels (never hidden by an average). */
  hasContextConflict: boolean;
  conflictSummary?: string;
  eligibleEvidenceCount: number;
  distinctEvidenceGroupCount: number;
  distinctSessionCount: number;
  distinctContextCount: number;
  distinctTaskCount: number;
  sourceActivityCount: number;
  performanceModesObserved: PerformanceMode[];
  evidenceReferences: string[];
  excludedEvidenceReferences: string[];
  latestEvidenceAt: IsoTimestamp | null;
  scoringPolicyVersion: string;
  qualityAssessment: EvidenceQualityAssessment;
  explanation: ScoringExplanation;
}

/**
 * Skill-level assessment summary built strictly from child indicators (Order 07 Section 18).
 * NEVER multiplies performance by coverage ratio.
 */
export interface SkillAssessment {
  skillId: CognitiveSkillId;
  skillNameArabic: string;
  /** Conservative descriptive summary level across assessed indicators, or null if insufficient. */
  summaryPerformanceLevel: AssessedRubricLevel | null;
  summaryPerformanceLevelArabic: string;
  measurementStatus: MeasurementStatus;
  evidenceSufficiency: EvidenceSufficiencyStatus;
  assessedIndicatorIds: CognitiveIndicatorId[];
  pendingIndicatorIds: CognitiveIndicatorId[];
  notAssessedIndicatorIds: CognitiveIndicatorId[];
  conflictingIndicatorIds: CognitiveIndicatorId[];
  totalSkillIndicators: number;
  /** Coverage ratio e.g. "2 من 5" — NEVER multiplied into performance. */
  coverageRatioLabel: string;
  hasContextConflict: boolean;
  indicators: IndicatorAssessment[];
  explanation: ScoringExplanation;
}

/**
 * Operational scoring explanation answering why a level appeared, what was used/excluded,
 * and what limits apply (Order 07 Section 42).
 */
export interface ScoringExplanation {
  summary: string;
  usedEvidenceReasons: string[];
  excludedEvidenceReasons: { evidenceId: string; reasons: string[] }[];
  assessedIndicators: CognitiveIndicatorId[];
  unassessedIndicators: CognitiveIndicatorId[];
  limits: string[];
  nextEvidenceNeeded: string[];
}

export interface AssessmentCoverage {
  totalFrameworkIndicators: number;
  assessedIndicatorsCount: number;
  pendingIndicatorsCount: number;
  notAssessedIndicatorsCount: number;
  conflictingIndicatorsCount: number;
  skillsWithAnyEvidenceCount: number;
  skillsTotalCount: number;
  coverageLabel: string;
}

/**
 * Four-quadrant separation between Decision Process Quality and Decision Outcome (Order 07 Sections 22–23).
 */
export type DecisionOutcomeQuadrant =
  | 'good_process_good_outcome'
  | 'good_process_bad_outcome'
  | 'weak_process_good_outcome'
  | 'weak_process_bad_outcome'
  | 'mixed_or_insufficient';

export interface DecisionProcessBehaviorObservation {
  behaviorKey:
    | 'problem_framing'
    | 'information_seeking'
    | 'fact_assumption_separation'
    | 'alternative_exploration'
    | 'constraint_consideration'
    | 'risk_analysis'
    | 'stakeholder_consideration'
    | 'conclusion_revision';
  labelArabic: string;
  observed: boolean;
  opportunityAvailable: boolean;
  note: string;
}

export interface DecisionProcessVsOutcomeEvaluation {
  scenarioId: string;
  sessionId: string;
  endingId: string;
  quadrant: DecisionOutcomeQuadrant;
  quadrantLabelArabic: string;
  processScoreLegacy0to100: number;
  endingDecisionQualityLegacy0to100: number;
  outcomeScoreLegacy0to100: number;
  outcomeTypeDeclared: string;
  quadrantSource: 'declared_ending_type' | 'score_threshold';
  hasQuadrantScoreMismatch: boolean;
  quadrantMismatchNote?: string;
  requestedInfoCount: number;
  totalDecisions: number;
  writtenJustificationCount: number;
  observedBehaviors: DecisionProcessBehaviorObservation[];
  processVsOutcomeExplanation: string;
  cognitiveInterpretationLimit: string;
}

/** Academic knowledge summary strictly separated from cognitive skill performance (Section 29). */
export interface AcademicKnowledgeSummary {
  completedLessonIds: string[];
  completedLessonCount: number;
  completedExerciseIds: string[];
  completedExerciseCount: number;
  note: string;
}

/** Microgame performance summary strictly separated from cognitive skill performance (Sections 26–28). */
export interface MicrogamePerformanceSummary {
  totalGamesPlayed: number;
  gamesPlayedByType: Partial<Record<MicroGameTelemetryResult['gameType'], number>>;
  avgReactionTimeMs: number | null;
  impulseControlScore: number | null;
  workingMemoryScore: number | null;
  analyticalFilterScore: number | null;
  recentResultsCount: number;
  excludedFromCognitiveScoring: true;
  note: string;
}

/** Transfer evidence summary (strictly empty unless real-world/cross-context transfer evidence exists). */
export interface TransferEvidenceSummary {
  transferEvidenceCount: number;
  evidenceIds: string[];
  note: string;
}

/** Separate preserved legacy `0_100` summary (never mixed with `rubric_level_0_4`). */
export interface LegacyAssessmentSummary {
  hasLegacySkillScores: boolean;
  legacySkillScores: Record<CognitiveSkillId, number | null>;
  legacyEvidenceCounts: Record<CognitiveSkillId, number>;
  legacyCognitiveAssessmentStatus: MeasurementStatus;
  legacyScale0to100EvidenceCount: number;
  excludedFromNewRubricScoring: true;
  note: string;
}

/**
 * Orphan / retention loss audit for BOU-023 (Order 07 Section 39).
 * General archiving/Supabase/IndexedDB stays in Orders 54–56.
 */
export interface OrphanEvidenceAudit {
  isRecordHistoryComplete: boolean;
  totalEvidenceRecordsInspected: number;
  protectedBaselineEvidenceCount: number;
  orphanActivityRefEvidenceIds: string[];
  missingResponseRefEvidenceIds: string[];
  countMismatches: {
    skillId: CognitiveSkillId;
    storedSkillEvidenceCount: number;
    actualTraceableEvidenceCount: number;
  }[];
  partialRebuildOnly: boolean;
  notes: string[];
}

export interface ScoringRecommendation {
  id: string;
  kind: 'improve_observed_performance' | 'gather_more_evidence' | 'expand_coverage' | 'learn_concept';
  kindLabelArabic: string;
  targetType: 'lesson' | 'exercise' | 'scenario';
  targetId: string;
  title: string;
  skillId: CognitiveSkillId;
  reason: string;
  validatedReference: true;
}

/**
 * Versioned operational scoring policy (Order 07 Sections 14, 16, 19, 20, 47).
 */
export interface ScoringPolicy {
  scoringPolicyVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  assessmentRulesVersion: string;
  allowScaleMixing0to100And0to4: false;
  allowArithmeticMeanOfOrdinalLevels: false;
  allowAutoMeasuredAtThreeAttempts: false;
  allowMicrogameDirectSkillWrite: false;
  allowXpInCognitiveScoring: false;
  allowSelfAssessmentInCognitiveScoring: false;
  allowRegexJustificationInCognitiveScoring: false;
  conflictSpreadThresholdLevels: number;
  recencyWindowDays: number;
  sufficiencyRules: {
    limitedMinGroups: number;
    developingMinGroups: number;
    developingMinSessions: number;
    sufficientMinGroups: number;
    sufficientMinSessions: number;
    sufficientMinContexts: number;
    sufficientMinTasks: number;
  };
  aggregationMethod: 'conservative_ordinal_median_lower_with_distribution';
  isClinicallyCalibrated: false;
}

/**
 * Input contract for the central deterministic Evidence-Based Cognitive Scoring Engine.
 */
export interface CognitiveScoringInput {
  userId: string;
  evidenceRecords: readonly CognitiveEvidence[];
  activityRecords?: readonly ActivityRecord[];
  baselineSessions?: readonly BaselineAssessmentSession[];
  protectedBaselineEvidence?: readonly CognitiveEvidence[];
  scenarioSessions?: readonly ScenarioSession[];
  scenarios?: readonly Scenario[];
  completedLessonIds?: readonly string[];
  completedExerciseIds?: readonly string[];
  behavioralTelemetry?: UserProfile['behavioralTelemetry'];
  legacySnapshot?: {
    cumulativeSkillScores: Record<CognitiveSkillId, number | null>;
    skillEvidenceCounts: Record<CognitiveSkillId, number>;
    cognitiveAssessmentStatus: MeasurementStatus;
  };
  /** Reference timestamp for deterministic recency classification. */
  referenceNowIso?: IsoTimestamp;
  policy?: ScoringPolicy;
}

/**
 * Full deterministic output of the Evidence-Based Cognitive Scoring Engine.
 */
export interface CognitiveScoringResult {
  userId: string;
  computedAt: IsoTimestamp;
  scoringPolicyVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  assessmentRulesVersion: string;
  policy: ScoringPolicy;
  overallMeasurementStatus: MeasurementStatus;
  coverage: AssessmentCoverage;
  skills: Record<CognitiveSkillId, SkillAssessment>;
  indicators: Record<CognitiveIndicatorId, IndicatorAssessment>;
  evidenceEligibilityResults: EvidenceEligibilityResult[];
  eligibleEvidenceIds: string[];
  excludedEvidenceIds: string[];
  evidenceGroups: EvidenceGroup[];
  decisionProcessEvaluations: DecisionProcessVsOutcomeEvaluation[];
  academicKnowledge: AcademicKnowledgeSummary;
  microgamePerformance: MicrogamePerformanceSummary;
  transferEvidence: TransferEvidenceSummary;
  legacyAssessmentSummary: LegacyAssessmentSummary;
  orphanAudit: OrphanEvidenceAudit;
  recommendations: ScoringRecommendation[];
  explanation: ScoringExplanation;
  /** Explicit safety invariants guaranteed by the engine. */
  invariants: {
    noOverallIqScore: true;
    noScaleMixingPerformed: true;
    noCoveragePenaltyApplied: true;
    xpIsolated: true;
    selfAssessmentIsolated: true;
    microgamesExcludedFromCognitiveSkills: true;
    regexJustificationExcludedFromCognitiveSkills: true;
    isPartialRederivation: boolean;
  };
}

/**
 * Explicit baseline session completion breakdown (Order 07 Section 32).
 * Fixes ambiguity where unanswered non-skipped tasks were reported under `COMPLETED`.
 */
export type BaselineSessionCompletionStatus =
  | 'FULL'
  | 'PARTIAL_WITH_UNANSWERED'
  | 'WITH_PENDING_OPEN_ENDED'
  | 'NOT_COMPLETED';

export type BaselineAssessmentCompletionStatus =
  | 'COMPLETE'
  | 'PENDING_OPEN_ENDED'
  | 'INCOMPLETE';

export type BaselineResponseCompletionSummary = {
  totalTasks: number;
  answeredAssessedCount: number;
  pendingOpenEndedCount: number;
  skippedCount: number;
  unansweredCount: number;
  byStatus: Partial<Record<BaselineResponseStatus, number>>;
};

/**
 * Side-by-side comparison contract: Legacy 0–100 scoring vs Evidence-Based Rubric scoring
 * on identical inputs (Order 07 Sections 25 & 52).
 */
export interface LegacyVsNewScoringComparison {
  subjectLabel: string;
  legacyEngine: {
    cumulativeSkillScores: Record<CognitiveSkillId, number | null>;
    skillEvidenceCounts: Record<CognitiveSkillId, number>;
    cognitiveAssessmentStatus: MeasurementStatus;
    weightedOverallScore: number | null;
    notes: string[];
  };
  newEngine: {
    scoringPolicyVersion: string;
    overallMeasurementStatus: MeasurementStatus;
    skillSummaries: Record<
      CognitiveSkillId,
      {
        summaryPerformanceLevel: AssessedRubricLevel | null;
        measurementStatus: MeasurementStatus;
        evidenceSufficiency: EvidenceSufficiencyStatus;
        coverageRatioLabel: string;
        eligibleEvidenceCount: number;
      }
    >;
    eligibleEvidenceCount: number;
    excludedEvidenceCount: number;
    evidenceGroupCount: number;
  };
  differencesAndReasons: string[];
  excludedLegacyArtifacts: string[];
  interpretationLimits: string[];
}
