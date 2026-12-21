/**
 * Pure Semantic Reasoning & Justification Analysis Contracts (Order 08).
 *
 * Strictly educational, non-clinical, versioned, and independent from
 * UI frameworks, browser storage, and external AI SDKs.
 *
 * Enforces all Order 08 governing principles:
 * - Preserves verbatim user response text without mutating it
 * - Separates analysis execution lifecycle from cognitive evaluation status
 * - Distinguishes verified original-text quotes from unverified/fabricated claims
 * - Separates user performance level from AI output clarity/confidence
 * - Prevents PII leakage via minimized API payloads
 * - Links every indicator assessment to canonical 6×30 framework + Rubrics
 */

import type { IsoTimestamp } from './dateTime';
import type { CognitiveIndicatorId } from './cognitiveIndicators';
import type { RubricLevelKey } from './cognitiveRubrics';
import type { AssistanceStatus } from './baselineAssessmentModel';
import type { CognitiveSkillId, WorldId } from '../types/bousalah';

/** Execution lifecycle of a semantic analysis request (Order 08 Section 35). */
export type ReasoningAnalysisLifecycleStatus =
  | 'NOT_REQUESTED'
  | 'PENDING'
  | 'PROCESSING'
  | 'VALIDATED'
  | 'REJECTED'
  | 'FAILED'
  | 'RETRYABLE'
  | 'CANCELLED'
  | 'SUPERSEDED';

/** Cognitive evaluation status of the user's response (distinct from request lifecycle). */
export type ReasoningEvaluationStatus =
  | 'UNASSESSED'
  | 'PENDING_ANALYSIS'
  | 'ASSESSED_STRUCTURALLY_VALIDATED'
  | 'NEEDS_CLARIFICATION'
  | 'NO_OPPORTUNITY'
  | 'ANALYSIS_FAILED';

/** Distinction between types of claims/evidence inside user text (Section 11). */
export type ReasoningEvidenceKind =
  | 'situation_fact'
  | 'user_stated_fact'
  | 'unverified_claim'
  | 'personal_experience'
  | 'inference'
  | 'assumption'
  | 'opinion'
  | 'expectation';

/** Explicitness classification for detected assumptions (Section 12). */
export type AssumptionExplicitness =
  | 'explicit_stated'
  | 'clearly_entailed'
  | 'possible_uncertain';

/** Distinction for how a user interacted with alternatives (Section 14). */
export type AlternativeActionType =
  | 'select_existing'
  | 'rephrase_existing'
  | 'modify_existing'
  | 'combine_existing'
  | 'generate_new';

/** Distinction for why an indicator can or cannot be assessed on a task (Section 20). */
export type IndicatorOpportunityKind =
  | 'required'
  | 'incidental_justifiable'
  | 'no_opportunity'
  | 'requires_other_response';

/** Distinction between absence of behavior vs weak performance (Section 23). */
export type BehaviorPresenceStatus =
  | 'no_opportunity'
  | 'opportunity_insufficient_response'
  | 'limited_observed'
  | 'actual_zero_performance'
  | 'needs_clarification';

/** Exact span reference anchored in the user's ORIGINAL verbatim response text (Section 22). */
export interface EvidenceSpan {
  spanId: string;
  quote: string;
  startOffset: number;
  endOffset: number;
  /** Programmatically verified against originalText (never trust AI claims blindly). */
  verifiedInOriginalText: boolean;
}

/** Task option descriptor passed safely to the analyzer (no future answers/solutions). */
export interface ReasoningTaskOptionSummary {
  id: string;
  label: string;
}

/** Allowed indicator slot with rubric metadata computed BEFORE analysis (Section 20). */
export interface IndicatorOpportunitySlot {
  indicatorId: CognitiveIndicatorId;
  skillId: CognitiveSkillId;
  rubricId: string;
  rubricVersion: string;
  opportunityKind: IndicatorOpportunityKind;
  rationale: string;
}

/** Context describing the situation presented to the user (Section 7). */
export interface ReasoningContext {
  sourceKind: 'baseline_open_ended' | 'scenario_decision_justification' | 'historical_reanalysis';
  scenarioId?: string;
  taskId?: string;
  nodeId?: string;
  worldContext?: WorldId;
  contentVersion: string;
  situationText: string;
  availableInformation: string[];
  constraints: string[];
  question: string;
  options?: ReasoningTaskOptionSummary[];
  chosenOptionId?: string;
  chosenOptionLabel?: string;
  /** True if the user saw additional revealed info prior to justifying. */
  requestedAdditionalInfo?: boolean;
}

/** Full internal input model for semantic reasoning analysis (Section 7). */
export interface ReasoningAnalysisInput {
  /** Internal only — stripped before any external AI API call (Section 33). */
  userId?: string;
  activityId: string;
  sessionId: string;
  responseId: string;
  responseVersion: number;
  context: ReasoningContext;
  /** Original text strictly verbatim as written by the user (Section 8). */
  originalText: string;
  /** Optional normalized read-only analysis copy (linked to original; never overwrites original). */
  normalizedAnalysisCopy?: string;
  /** Indicators explicitly eligible to be assessed for this task BEFORE calling provider. */
  allowedIndicators: IndicatorOpportunitySlot[];
  assistanceStatus: AssistanceStatus;
  attemptNumber: number;
  isRepeatAttempt: boolean;
  /** True if the model answer / final solution was already revealed to the user. */
  solutionAlreadyKnown: boolean;
  language: 'ar' | 'ar-en-mixed';
}

/** Minimized external API payload containing ZERO PII or unrelated profile history (Section 33). */
export interface MinimizedReasoningApiPayload {
  responseId: string;
  responseVersion: number;
  contentVersion: string;
  sourceKind: ReasoningContext['sourceKind'];
  situationText: string;
  availableInformation: string[];
  constraints: string[];
  question: string;
  options?: ReasoningTaskOptionSummary[];
  chosenOptionId?: string;
  chosenOptionLabel?: string;
  originalText: string;
  allowedIndicatorIds: CognitiveIndicatorId[];
  assistanceStatus: AssistanceStatus;
  isRepeatAttempt: boolean;
  solutionAlreadyKnown: boolean;
  language: 'ar' | 'ar-en-mixed';
  policyVersion: string;
  promptVersion: string;
  schemaVersion: string;
}

/** Claim & conclusion extraction (Section 10). */
export interface ReasoningClaim {
  claimId: string;
  claimRole: 'main_claim' | 'conclusion' | 'supporting_reason' | 'secondary_claim';
  text: string;
  needsAdditionalSupport: boolean;
  linkToConclusion?: 'supports' | 'contradicts' | 'weak_link' | 'unclear';
  span?: EvidenceSpan;
}

/** Assumption extraction (Section 12). */
export interface ReasoningAssumption {
  assumptionId: string;
  statement: string;
  explicitness: AssumptionExplicitness;
  rationale: string;
  treatedAsFactByUser: boolean;
  span?: EvidenceSpan;
}

/** Categorized evidence reference inside user response (Section 11). */
export interface ReasoningEvidenceReference {
  referenceId: string;
  kind: ReasoningEvidenceKind;
  statement: string;
  relevanceToConclusion: 'relevant' | 'partially_relevant' | 'irrelevant' | 'unclear';
  verifiedExternally: false;
  span?: EvidenceSpan;
}

/** Structured observable reasoning note anchored in original text or explicit omission. */
export interface ReasoningObservation {
  observationId: string;
  dimension:
    | 'claims'
    | 'evidence'
    | 'assumptions'
    | 'causality'
    | 'alternatives'
    | 'risks_outcomes'
    | 'stakeholders'
    | 'flexibility'
    | 'consistency'
    | 'uncertainty';
  summary: string;
  alternativeActionType?: AlternativeActionType;
  isExplicitOmission?: boolean;
  span?: EvidenceSpan;
}

/** Per-indicator assessment linked to the canonical 6×30 framework & Rubrics (Section 21). */
export interface ReasoningIndicatorAssessment {
  skillId: CognitiveSkillId;
  indicatorId: CognitiveIndicatorId;
  rubricId: string;
  rubricVersion: string;
  opportunityKind: IndicatorOpportunityKind;
  behaviorStatus: BehaviorPresenceStatus;
  performanceLevel: RubricLevelKey;
  responseReference: string;
  evidenceSpan: EvidenceSpan | null;
  assessmentMethod: 'semantic_reasoning_structurally_validated';
  assessmentPolicyVersion: string;
  explanation: string;
  /** True only when structurally validated against schema, allowlist, and verbatim span check. */
  isEvidenceEligible: boolean;
  exclusionReason?: string;
}

/** Actionable, non-diagnostic educational feedback (Sections 43 & 45). */
export interface ReasoningFeedback {
  strengths: string[];
  needsSupport: string[];
  assumptionToReview?: string;
  helpfulAdditionalInfo?: string;
  clarifyingQuestion?: string;
  summaryArabic: string;
  educationalOnlyNotice: string;
}

/** Technical provenance and version metadata (Sections 26 & 53). */
export interface AnalysisProvenance {
  providerId: string;
  providerKind: 'gemini_server' | 'mock_test_provider' | 'none';
  modelVersion: string | null;
  promptVersion: string;
  policyVersion: string;
  outputSchemaVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  analyzedAt: IsoTimestamp;
  durationMs?: number;
  /** Distinguishes structural validation from scientific/empirical calibration (Section 37). */
  validationTier: 'structurally_validated_only' | 'unvalidated' | 'rejected';
  isClinicallyValidated: false;
  isEmpiricallyCalibrated: false;
}

/** Quality audit of the automated analysis itself (Section 25). */
export interface AnalysisQualityMeta {
  responseClarity: 'clear' | 'brief_but_clear' | 'ambiguous' | 'empty_or_minimal';
  spanGroundingRatio: number; // 0..1 computed programmatically from verified spans
  rejectedObservationsCount: number;
  rejectedIndicatorsCount: number;
  promptInjectionDetected: boolean;
  promptInjectionSignals: string[];
  /** Explicit statement that model confidence never alters user rubric levels. */
  modelConfidenceUsedForScoring: false;
}

export interface AnalysisValidationIssue {
  code:
    | 'INVALID_JSON'
    | 'UNKNOWN_TOP_LEVEL_FIELD'
    | 'INVALID_FIELD_TYPE'
    | 'UNKNOWN_INDICATOR_ID'
    | 'UNKNOWN_SKILL_ID'
    | 'SKILL_INDICATOR_MISMATCH'
    | 'INDICATOR_NOT_ALLOWED_FOR_TASK'
    | 'INVALID_RUBRIC_LEVEL'
    | 'INVALID_RUBRIC_ID'
    | 'FABRICATED_QUOTE'
    | 'DUPLICATE_OBSERVATION'
    | 'DUPLICATE_INDICATOR_ASSESSMENT'
    | 'DIAGNOSTIC_OR_CLINICAL_LANGUAGE'
    | 'EXECUTABLE_OR_UNSAFE_CONTENT'
    | 'OVERREACH_MISSING_OPPORTUNITY'
    | 'UNSUPPORTED_NUMERIC_PROBABILITY'
    | 'EMPTY_EXPLANATION';
  field?: string;
  message: string;
  severity: 'error' | 'warning';
}

/** Output of the independent validation layer (Section 29). */
export interface AnalysisValidationResult {
  isValid: boolean;
  validationStatus: 'VALIDATED' | 'VALIDATED_WITH_REJECTIONS' | 'REJECTED';
  issues: AnalysisValidationIssue[];
  sanitizedResult?: ReasoningAnalysisResult;
}

/** Raw JSON schema structure returned by any SemanticAnalysisProvider (Section 28). */
export interface RawProviderReasoningOutput {
  analysisId: string;
  responseId: string;
  analysisStatus: 'COMPLETED' | 'NEEDS_CLARIFICATION' | 'INSUFFICIENT_TEXT';
  responseClarity: 'clear' | 'brief_but_clear' | 'ambiguous' | 'empty_or_minimal';
  observations: Array<{
    observationId: string;
    dimension: ReasoningObservation['dimension'];
    summary: string;
    quote?: string;
    alternativeActionType?: AlternativeActionType;
    isExplicitOmission?: boolean;
  }>;
  claims: Array<{
    claimId: string;
    claimRole: ReasoningClaim['claimRole'];
    text: string;
    needsAdditionalSupport: boolean;
    linkToConclusion?: ReasoningClaim['linkToConclusion'];
    quote?: string;
  }>;
  assumptions: Array<{
    assumptionId: string;
    statement: string;
    explicitness: AssumptionExplicitness;
    rationale: string;
    treatedAsFactByUser: boolean;
    quote?: string;
  }>;
  evidenceReferences: Array<{
    referenceId: string;
    kind: ReasoningEvidenceKind;
    statement: string;
    relevanceToConclusion: ReasoningEvidenceReference['relevanceToConclusion'];
    quote?: string;
  }>;
  indicatorAssessments: Array<{
    skillId: string;
    indicatorId: string;
    rubricId: string;
    performanceLevel: string;
    behaviorStatus: BehaviorPresenceStatus;
    quote?: string;
    explanation: string;
  }>;
  feedback: {
    strengths: string[];
    needsSupport: string[];
    assumptionToReview?: string;
    helpfulAdditionalInfo?: string;
    clarifyingQuestion?: string;
    summaryArabic: string;
  };
  limitations: string[];
}

/** Validated, policy-compliant semantic reasoning analysis result. */
export interface ReasoningAnalysisResult {
  analysisId: string;
  responseId: string;
  responseVersion: number;
  idempotencyKey: string;
  lifecycleStatus: ReasoningAnalysisLifecycleStatus;
  evaluationStatus: ReasoningEvaluationStatus;
  /** Original response text preserved verbatim (Section 8). */
  originalText: string;
  /** Normalized copy kept strictly alongside original when used. */
  normalizedAnalysisCopy: string;
  /** Single source group key preventing amplification of multiple notes from one response (Section 38). */
  sourceGroupKey: string;
  observations: ReasoningObservation[];
  claims: ReasoningClaim[];
  assumptions: ReasoningAssumption[];
  evidenceReferences: ReasoningEvidenceReference[];
  indicatorAssessments: ReasoningIndicatorAssessment[];
  feedback: ReasoningFeedback;
  limitations: string[];
  qualityMeta: AnalysisQualityMeta;
  provenance: AnalysisProvenance;
  validationIssues: AnalysisValidationIssue[];
}

/** Central policy governing semantic reasoning analysis and validation (Order 08). */
export interface SemanticAnalysisPolicy {
  policyVersion: string;
  promptVersion: string;
  outputSchemaVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  maxAllowedIndicatorsPerResponse: number;
  maxObservationsPerResponse: number;
  requireVerbatimQuoteForPositiveLevel: boolean;
  forbidLengthBasedScoring: true;
  forbidKeywordBasedScoring: true;
  forbidLanguageQualityPenalty: true;
  forbidModelConfidenceScoreAdjustment: true;
  forbidClinicalOrDiagnosticTerms: true;
  forbidDirectSkillMutation: true;
  singleSourceGroupPerResponse: true;
  /** Arabic/English diagnostic or clinical terms rejected from automated outputs. */
  blockedDiagnosticPatterns: readonly string[];
}

/** Persisted, versioned record stored in UserProfile.reasoningAnalyses (outside appendWithCap — BOU-023). */
export interface ReasoningAnalysisRecord {
  recordId: string;
  idempotencyKey: string;
  responseId: string;
  responseVersion: number;
  activityId: string;
  sessionId: string;
  sourceKind: ReasoningContext['sourceKind'];
  scenarioId?: string;
  taskId?: string;
  nodeId?: string;
  contentVersion: string;
  /** Verbatim original response text (never overwritten). */
  originalText: string;
  /** User chose whether external AI analysis may be invoked. */
  externalAiConsentGranted: boolean;
  lifecycleStatus: ReasoningAnalysisLifecycleStatus;
  evaluationStatus: ReasoningEvaluationStatus;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  lastErrorMessage?: string;
  isRetryable?: boolean;
  result?: ReasoningAnalysisResult;
  /** Evidence IDs emitted from this record via Order 07-compatible conversion. */
  emittedEvidenceIds: string[];
  /** Previous version record ID if user edited the text and re-submitted. */
  supersedesRecordId?: string;
}

/** Protected store for semantic reasoning records (immune to FIFO cap eviction — BOU-023). */
export interface ProtectedReasoningStore {
  records: ReasoningAnalysisRecord[];
}
