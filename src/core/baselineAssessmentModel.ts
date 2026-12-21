/**
 * Core Contracts for Cognitive Baseline Assessment (Order 06).
 *
 * Strictly reuses the 6 skills, 30 indicators, and descriptive rubrics from Orders 05 / 05-A.
 * Does NOT create a parallel cognitive framework, IQ scores, or clinical labels.
 */

import type { IsoTimestamp } from './dateTime';
import type { CognitiveIndicatorId } from './cognitiveIndicators';
import type { RubricLevelKey } from './cognitiveRubrics';
import type { CognitiveEvidence } from './evidenceModel';
import type { CognitiveSkillId, WorldId } from '../types/bousalah';

export type BaselineDifficultyLevel = 'FOUNDATIONAL' | 'INTERMEDIATE' | 'ADVANCED';

export type BaselineTaskType =
  | 'best_choice'
  | 'information_analysis'
  | 'priority_ranking'
  | 'assumption_detection'
  | 'evidence_comparison'
  | 'missing_information'
  | 'alternative_comparison'
  | 'consequence_prediction'
  | 'decision_revision'
  | 'open_ended_response';

export type BaselineResponseMode =
  | 'single_choice'
  | 'multi_choice'
  | 'ranking'
  | 'two_step_revision'
  | 'written_open';

export type BaselineLifecycleStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'SKIPPED'
  | 'ABANDONED'
  | 'INVALIDATED';

export const ALLOWED_BASELINE_TRANSITIONS: Readonly<
  Record<BaselineLifecycleStatus, readonly BaselineLifecycleStatus[]>
> = {
  NOT_STARTED: ['IN_PROGRESS', 'SKIPPED', 'ABANDONED'],
  IN_PROGRESS: ['PAUSED', 'COMPLETED', 'SKIPPED', 'ABANDONED', 'INVALIDATED'],
  PAUSED: ['IN_PROGRESS', 'SKIPPED', 'ABANDONED', 'INVALIDATED'],
  COMPLETED: ['INVALIDATED'],
  SKIPPED: ['IN_PROGRESS'],
  ABANDONED: ['IN_PROGRESS'],
  INVALIDATED: [],
} as const;

export function canTransitionBaselineStatus(
  from: BaselineLifecycleStatus,
  to: BaselineLifecycleStatus
): boolean {
  return ALLOWED_BASELINE_TRANSITIONS[from].includes(to);
}

export type BaselineAttemptKind = 'initial' | 'resumed' | 'reassessment';

export type AssistanceStatus =
  | 'none'
  | 'unknown'
  | 'clarification_requested'
  | 'hint_requested'
  | 'explanation_received'
  | 'solution_revealed'
  | 'repeat_after_solution';

export type ConfidenceChoice = 'unsure' | 'partially_sure' | 'very_sure';

export type BaselineResponseStatus =
  | 'ASSESSED'
  | 'PENDING_ASSESSMENT'
  | 'SKIPPED'
  | 'NOT_ASSESSED';

export type BaselineIndicatorStatus =
  | RubricLevelKey
  | 'PENDING_ASSESSMENT'
  | 'SKIPPED'
  | 'NOT_PRESENTED';

export type BaselineSkillCoverageLabel =
  | 'توجد مؤشرات أولية'
  | 'تحتاج إلى أدلة إضافية'
  | 'لم تتوفر فرصة كافية للقياس'
  | 'لم تُقيّم بعد';

export const PROHIBITED_BASELINE_TERMS: readonly string[] = [
  'اختبار الذكاء',
  'العمر العقلي',
  'التشخيص العصبي',
  'العبقرية',
  'الذكاء المنخفض',
  'الشخصية الضعيفة',
  'القشرة الجبهية',
  'التشخيص السلوكي',
  'القراءة العصبية',
] as const;

export const CONFIDENCE_CHOICE_LABELS: Readonly<Record<ConfidenceChoice, string>> = {
  unsure: 'غير متأكد',
  partially_sure: 'متأكد جزئيًا',
  very_sure: 'متأكد بدرجة كبيرة',
} as const;

export const RUBRIC_LEVEL_ARABIC_LABELS: Readonly<Record<RubricLevelKey, string>> = {
  NOT_ASSESSED: 'لم تُقيّم بعد',
  LEVEL_0: 'فرصة لم يظهر فيها السلوك المستهدف',
  LEVEL_1: 'استجابة أولية محدودة',
  LEVEL_2: 'استجابة أساسية مناسبة',
  LEVEL_3: 'استجابة متماسكة ومدعومة',
  LEVEL_4: 'استجابة متقدمة وحساسة للسياق',
} as const;

export const ONBOARDING_GOAL_OPTIONS: readonly string[] = [
  'تحسين اتخاذ القرارات',
  'تطوير التفكير النقدي',
  'حل المشكلات بطريقة أفضل',
  'تحسين القرارات المهنية',
  'تحسين التعامل مع المواقف الأسرية',
  'التفكير الاستراتيجي',
  'التعامل مع المخاطر وعدم اليقين',
  'تطوير القدرة على تحليل المعلومات',
  'توسيع البدائل',
  'تطوير المرونة في التفكير',
] as const;

export type SelfAssessmentFrequency =
  | 'rarely'
  | 'sometimes'
  | 'often'
  | 'always';

export const SELF_ASSESSMENT_FREQUENCY_LABELS: Readonly<
  Record<SelfAssessmentFrequency, string>
> = {
  rarely: 'نادرًا',
  sometimes: 'أحيانًا',
  often: 'غالبًا',
  always: 'دائمًا',
} as const;

export interface SelfAssessmentQuestion {
  id: string;
  prompt: string;
  relatedSkillId: CognitiveSkillId;
}

export const SELF_ASSESSMENT_QUESTIONS: readonly SelfAssessmentQuestion[] = [
  {
    id: 'sa_seek_info',
    prompt: 'هل تميل إلى البحث عن معلومات إضافية قبل اتخاذ قرار مهم؟',
    relatedSkillId: 'critical_thinking',
  },
  {
    id: 'sa_revise_decision',
    prompt: 'هل تراجع قراراتك عند ظهور معلومات جديدة موثوقة؟',
    relatedSkillId: 'cognitive_flexibility',
  },
  {
    id: 'sa_multiple_options',
    prompt: 'هل تحاول التفكير في أكثر من حل للمشكلة الواحدة؟',
    relatedSkillId: 'alternative_generation',
  },
  {
    id: 'sa_long_term',
    prompt: 'هل تفكر في النتائج بعيدة المدى قبل حسم خياراتك؟',
    relatedSkillId: 'consequence_foresight',
  },
] as const;

/**
 * Stored strictly separately from objective performance evidence.
 * NEVER merged into baseline scores or skill measurements.
 */
export interface SelfAssessmentRecord {
  recordedAt: IsoTimestamp;
  assessmentVersion: string;
  answers: Partial<Record<string, SelfAssessmentFrequency>>;
  customGoal?: string;
}

export interface BaselineTaskOption {
  id: string;
  label: string;
  /** Rubric levels emitted ONLY for indicators this option genuinely distinguishes. */
  indicatorLevels?: Partial<Record<CognitiveIndicatorId, Exclude<RubricLevelKey, 'NOT_ASSESSED'>>>;
  /** Educational note revealed strictly after assessment completion. */
  postCompletionExplanation?: string;
}

export interface BaselineTaskSecondStep {
  newInformationTitle: string;
  newInformationDetail: string;
  prompt: string;
  options: readonly BaselineTaskOption[];
  /** Indicates whether the new evidence actually undermines the core premise of step 1. */
  underminesCorePremise: boolean;
}

export interface BaselineTaskDefinition {
  id: string;
  taskVersion: string;
  skillId: CognitiveSkillId;
  targetIndicatorIds: readonly CognitiveIndicatorId[];
  worldContext: WorldId;
  taskType: BaselineTaskType;
  responseMode: BaselineResponseMode;
  difficulty: BaselineDifficultyLevel;
  title: string;
  context: string;
  prompt: string;
  instructionHint: string;
  expectedObservableBehavior: string;
  rubricRefs: readonly string[];
  measurementOpportunityConditions: string;
  interpretationLimits: string;
  evidenceSourceType: 'initial_assessment';
  /** Allows skipping per policy. */
  skippable: boolean;
  /** Asks optional confidence rating after response (never scored). */
  askConfidence?: boolean;
  /** For closed single_choice / multi_choice / ranking / step 1 of two_step_revision. */
  options?: readonly BaselineTaskOption[];
  /** For multi_choice tasks: exact set of expected optimal option IDs for rule evaluation. */
  maxSelections?: number;
  /** For ranking tasks: expected ideal order (top priority first). */
  expectedRankingOrder?: readonly string[];
  /** For two_step_revision tasks: information revealed in step 2. */
  secondStep?: BaselineTaskSecondStep;
  /** For open_ended_response tasks. */
  writtenPlaceholder?: string;
  /** Explicit rule indicating open-ended tasks await semantic review (Order 08). */
  openEndedPolicy?: 'PENDING_ASSESSMENT';
  /** Educational takeaway shown ONLY after baseline completion. */
  postCompletionSummary: string;
  /** Optional validated rule scoring description (non-percentage). */
  ruleDescription: string;
}

export interface AssessmentBlueprint {
  blueprintId: string;
  assessmentVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  defaultSessionTaskCount: number;
  minTasksPerSkill: number;
  maxTasksPerSession: number;
  requiredTaskTypes: readonly BaselineTaskType[];
  targetSkillIds: readonly CognitiveSkillId[];
  explicitlyDeferredIndicatorIds: readonly CognitiveIndicatorId[];
  deferredIndicatorNotes: Readonly<Partial<Record<CognitiveIndicatorId, string>>>;
}

interface AssessmentResponseBase {
  responseId: string;
  assessmentSessionId: string;
  taskId: string;
  taskVersion: string;
  submittedAt: IsoTimestamp;
  assessmentStatus: BaselineResponseStatus;
  assistanceStatus: AssistanceStatus;
  confidenceResponse?: ConfidenceChoice;
  /** Optional duration recorded descriptively — NEVER used for scoring or bonuses. */
  durationMs?: number;
  /** True only if the user explicitly requested clarification text (distinct from hints). */
  requestedClarification?: boolean;
  /** True only if the user explicitly requested additional task info (distinct from assistance). */
  requestedAdditionalInfo?: boolean;
  /** Linked CognitiveEvidence IDs produced from this response. */
  evidenceReferences: string[];
  /** Per-indicator level results for this single response (absent for SKIPPED/PENDING). */
  indicatorResults: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>>;
  /** Order 08: Optional link to validated semantic reasoning record (never mutates original writtenResponse). */
  semanticAnalysisRefId?: string;
  semanticAnalysisUpdatedAt?: IsoTimestamp;
}

export type AssessmentResponse =
  | (AssessmentResponseBase & {
      responseType: 'single_choice';
      selectedOptionIds: [string];
    })
  | (AssessmentResponseBase & {
      responseType: 'multi_choice';
      selectedOptionIds: string[];
    })
  | (AssessmentResponseBase & {
      responseType: 'ranking';
      selectedOptionIds: string[];
    })
  | (AssessmentResponseBase & {
      responseType: 'two_step_revision';
      selectedOptionIds: [string, string];
      initialChoiceId: string;
      revisedChoiceId: string;
      changedDecision: boolean;
      optionalReasonText?: string;
    })
  | (AssessmentResponseBase & {
      responseType: 'written_open';
      selectedOptionIds: [];
      writtenResponse: string;
    })
  | (AssessmentResponseBase & {
      responseType: 'skipped';
      selectedOptionIds: [];
    });

export interface BaselineCoverageSummary {
  totalTasksInSession: number;
  completedTasksCount: number;
  pendingAssessmentTasksCount: number;
  skippedTasksCount: number;
  unansweredTasksCount: number;
  assessedIndicatorsCount: number;
  pendingIndicatorsCount: number;
  skippedIndicatorsCount: number;
  notAssessedIndicatorsCount: number;
  totalFrameworkIndicators: number;
}

export interface BaselineAssessmentSession {
  assessmentSessionId: string;
  userId: string;
  attemptKind: BaselineAttemptKind;
  attemptNumber: number;
  reassessmentOfSessionId?: string;
  seed: string;
  assessmentVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  schemaVersion: number;
  selectedTaskIds: string[];
  taskVersions: Record<string, string>;
  startedAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  completedAt?: IsoTimestamp;
  status: BaselineLifecycleStatus;
  currentTaskIndex: number;
  responses: AssessmentResponse[];
  evidenceReferences: string[];
  coverageSummary: BaselineCoverageSummary;
  idempotencyKey: string;
}

export interface BaselineSkillCoverageEntry {
  skillId: CognitiveSkillId;
  skillName: string;
  statusLabel: BaselineSkillCoverageLabel;
  assessedIndicatorIds: CognitiveIndicatorId[];
  pendingIndicatorIds: CognitiveIndicatorId[];
  skippedIndicatorIds: CognitiveIndicatorId[];
  notAssessedIndicatorIds: CognitiveIndicatorId[];
  totalSkillIndicators: number;
  coverageRatioLabel: string; // e.g., "3 من 5" — coverage ONLY, never mastery/IQ
  observedLevels: Partial<Record<CognitiveIndicatorId, RubricLevelKey>>;
  performanceSummary: string;
}

export type BaselineRecommendationKind =
  | 'skill_development'
  | 'more_evidence'
  | 'new_concept';

export type BaselineRecommendationTargetType =
  | 'lesson'
  | 'exercise'
  | 'scenario';

export interface BaselineRecommendation {
  id: string;
  kind: BaselineRecommendationKind;
  kindLabel: string;
  targetType: BaselineRecommendationTargetType;
  targetId: string;
  title: string;
  skillId: CognitiveSkillId;
  reason: string;
  validatedReference: true;
}

export interface BaselineTaskFeedbackEntry {
  taskId: string;
  taskTitle: string;
  skillId: CognitiveSkillId;
  responseStatus: BaselineResponseStatus;
  explanation: string;
  postCompletionSummary: string;
  indicatorOutcomes: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>>;
}

export interface BaselineAssessmentReport {
  reportId: string;
  assessmentSessionId: string;
  attemptKind: BaselineAttemptKind;
  generatedAt: IsoTimestamp;
  assessmentVersion: string;
  frameworkVersion: string;
  rubricVersion: string;
  completedTasksCount: number;
  incompleteTasksCount: number;
  pendingAssessmentTasksCount: number;
  skippedTasksCount: number;
  /** Explicit completion separation (Order 07 Section 32). */
  sessionCompletionStatus?: 'FULL' | 'PARTIAL_WITH_UNANSWERED' | 'WITH_PENDING_OPEN_ENDED' | 'NOT_COMPLETED';
  assessmentCompletionStatus?: 'COMPLETE' | 'PENDING_OPEN_ENDED' | 'INCOMPLETE';
  isPartialReport?: boolean;
  skillsWithEvidence: CognitiveSkillId[];
  skillsNeedingMoreEvidence: CognitiveSkillId[];
  assessedIndicatorIds: CognitiveIndicatorId[];
  unassessedIndicatorIds: CognitiveIndicatorId[];
  pendingIndicatorIds: CognitiveIndicatorId[];
  skillCoverage: BaselineSkillCoverageEntry[];
  recommendations: BaselineRecommendation[];
  taskFeedback: BaselineTaskFeedbackEntry[];
  limitations: string[];
  reassessmentNotice?: string;
  isOverallIntelligenceScoreIncluded: false;
  isUserRankingIncluded: false;
  isLegacyScoresMixedIn: false;
  isSelfAssessmentMixedIn: false;
}

/**
 * Protected baseline store living on UserProfile.
 * Kept OUTSIDE appendWithCap FIFO eviction lists (BOU-023 mitigation)
 * so completed baseline sessions, responses, and evidence remain traceable.
 * Acts as the single canonical source of truth for baseline assessment data.
 */
export interface ProtectedBaselineStore {
  sessions: BaselineAssessmentSession[];
  activeSessionId: string | null;
  originalBaselineSessionId: string | null;
  protectedEvidence: CognitiveEvidence[];
}
