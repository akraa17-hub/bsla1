/**
 * Pure Unified Data Model & Evidence Architecture Contracts for BOUSALAH 2.0 (Order 04).
 *
 * Clearly distinguishes:
 * - Data origin (source_record vs derived_value vs cached_projection vs legacy_snapshot)
 * - Measurement domain (decision performance, cognitive evidence, game performance, mastery, self-assessment, gamification, transfer)
 * - Evidence provenance (10 distinct source types; never treats unverified or indirect sources as equal to direct rubrics)
 * - Activity lifecycle (Discriminated Union + strict transition rules)
 */

import type { CalendarDate, IsoTimestamp } from './dateTime';
import type { CognitiveIndicatorId } from './cognitiveIndicators';
import type {
  CognitiveSkillId,
  MeasurementStatus,
  MicroGameContextMode,
  MicroGameType,
  ThinkingPatternType,
  WorldId,
} from '../types/bousalah';

/** Origin classification for every indicator/record in the platform. */
export type DataOriginClass =
  | 'source_record'
  | 'derived_value'
  | 'cached_projection'
  | 'legacy_snapshot';

/** Distinct measurement domains that must never be conflated. */
export type MeasurementDomain =
  | 'decision_performance'
  | 'cognitive_skill_evidence'
  | 'game_performance'
  | 'learning_mastery'
  | 'self_assessment'
  | 'gamification_progress'
  | 'real_world_transfer';

/**
 * Strict classification of evidence sources (Order 04 Section 10).
 * Sources are NOT interchangeable and must never be blended blindly.
 */
export type EvidenceSourceType =
  | 'scenario_simulation'
  | 'decision_node_response'
  | 'learning_activity_check'
  | 'lab_exercise'
  | 'microgame_indirect'
  | 'written_justification'
  | 'initial_assessment'
  | 'self_assessment'
  | 'ai_assisted_analysis'
  | 'legacy_unverified';

/**
 * Describes how directly a score links to its cognitive skill.
 * - `direct_rubric`: tied directly to an explicit option/target skill rubric.
 * - `broad_rubric_estimate`: emitted by legacy scenario options that score all 6 skills uniformly.
 * - `legacy_unvalidated_mapping`: indirect training link (e.g. micro-game score -> skill) awaiting Order 30–36 review.
 */
export type EvidenceMappingStatus =
  | 'direct_rubric'
  | 'broad_rubric_estimate'
  | 'legacy_unvalidated_mapping';

export type ActivityLifecycleStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ABANDONED'
  | 'INVALIDATED';

export const ALLOWED_ACTIVITY_TRANSITIONS: Readonly<
  Record<ActivityLifecycleStatus, readonly ActivityLifecycleStatus[]>
> = {
  NOT_STARTED: ['IN_PROGRESS', 'ABANDONED'],
  IN_PROGRESS: ['COMPLETED', 'ABANDONED', 'INVALIDATED'],
  COMPLETED: ['INVALIDATED'],
  ABANDONED: ['IN_PROGRESS'],
  INVALIDATED: [],
} as const;

export function canTransitionActivityStatus(
  from: ActivityLifecycleStatus,
  to: ActivityLifecycleStatus
): boolean {
  return ALLOWED_ACTIVITY_TRANSITIONS[from].includes(to);
}

/**
 * Future-ready link allowing local-only profiles to attach to an authenticated account
 * in Order 55 without losing local records.
 */
export interface AuthLinkReference {
  identityScope: 'local_only' | 'linked_account';
  externalAuthUserId: string | null;
  linkedAt?: IsoTimestamp;
}

/**
 * AI / Content Generation provenance metadata (Order 04 Section 31).
 * Never stores API keys or unvalidated raw PII.
 */
export type ContentGenerationSource =
  | 'static_foundational'
  | 'gemini_ai'
  | 'procedural_fallback'
  | 'legacy_unknown';

export interface AiGenerationMetadata {
  generationId: string;
  source: ContentGenerationSource;
  provider?: string;
  modelVersion?: string;
  promptVersion?: string;
  validationStatus: 'validated' | 'warning' | 'unvalidated';
  contentVersion: string;
  generatedAt?: IsoTimestamp;
}

interface ActivityRecordBase {
  activityId: string;
  userId: string;
  contentId: string;
  contentVersion: string;
  status: ActivityLifecycleStatus;
  sourceType: EvidenceSourceType;
  startedAt?: IsoTimestamp;
  completedAt?: IsoTimestamp;
  idempotencyKey: string;
}

/**
 * Discriminated Union representing an actual user activity (Order 04 Section 7).
 */
export type ActivityRecord =
  | (ActivityRecordBase & {
      activityType: 'scenario_completed';
      sessionId: string;
      worldId: WorldId;
      attemptNumber: number;
      resultRef: {
        endingId: string;
        overallDecisionQuality: number;
        overallOutcomeQuality: number;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'lesson_completed';
      resultRef: {
        lessonId: string;
        xpAwarded: number;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'exercise_completed';
      resultRef: {
        exerciseId: string;
        xpAwarded: number;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'microgame_completed';
      gameAttemptId: string;
      gameType: MicroGameType;
      gameMode: MicroGameContextMode;
      resultRef: {
        rawScore: number;
        accuracyRate: number;
        xpAwarded: number;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'daily_triad_completed';
      calendarDate: CalendarDate;
      resultRef: {
        gameAttemptIds: string[];
        xpAwarded: number;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'initial_assessment';
      sessionId: string;
      resultRef: {
        assessmentRefId: string;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'real_world_review';
      resultRef: {
        reviewRefId: string;
      };
    })
  | (ActivityRecordBase & {
      activityType: 'spaced_review';
      resultRef: {
        conceptId: string;
      };
    });

/**
 * Unified cognitive skill evidence record (Order 04 Section 9).
 * Represents a single training observation — never a clinical or final judgment.
 */
export interface CognitiveEvidence {
  evidenceId: string;
  userId: string;
  skillId: CognitiveSkillId;
  /** Optional fine-grained indicator link (Order 05-A). Never guessed for historical records. */
  indicatorId?: CognitiveIndicatorId;
  activityId: string;
  sessionId?: string;
  decisionId?: string;
  sourceType: EvidenceSourceType;
  sourceContentId: string;
  sourceContentVersion: string;
  observedAt: IsoTimestamp;
  measurementValue: number;
  measurementScale: '0_100' | 'rubric_level_0_4';
  assessmentMethod: string;
  assessmentVersion: string;
  evidenceStatus: Exclude<MeasurementStatus, 'UNMEASURED'> | 'LEGACY_UNVERIFIED';
  mappingStatus: EvidenceMappingStatus;
  /** Optional contextual metadata (never filled with synthetic defaults). */
  activityDifficulty?: 1 | 2 | 3 | 4 | 5;
  /** True only when an explicit assistance/hint event occurred (distinct from requestedAdditionalInfo). */
  requestedAssistance?: boolean;
  isRepeatAttempt?: boolean;
}

/**
 * Thinking pattern observation contract (foundation for Order 09).
 */
export interface PatternObservation {
  observationId: string;
  userId: string;
  patternId: ThinkingPatternType;
  sourceType: EvidenceSourceType;
  activityId: string;
  sessionId?: string;
  decisionId?: string;
  observedAt: IsoTimestamp;
  polarity: 'supporting' | 'counter';
  detectionRulesVersion: string;
  status: 'recorded' | 'legacy_unverified' | 'invalidated';
}

/**
 * Gamification XP transaction ledger contract (foundation for Order 51).
 */
export interface XpTransaction {
  transactionId: string;
  userId: string;
  sourceType:
    | 'scenario_completion'
    | 'achievement_reward'
    | 'microgame_completion'
    | 'daily_triad_bonus'
    | 'lesson_completion'
    | 'exercise_completion'
    | 'legacy_adjustment';
  amount: number;
  reason: string;
  activityId?: string;
  grantedAt: IsoTimestamp;
  idempotencyKey: string;
}
