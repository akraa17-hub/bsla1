/**
 * Pure Runtime Data Validation Utilities for BOUSALAH 2.0 (Order 04).
 *
 * TypeScript types disappear at runtime; these lightweight guards validate
 * persisted, migrated, and externally supplied records without adding external libraries.
 */

import {
  CURRENT_DATA_SCHEMA_VERSION,
  VALID_PATTERNS,
  VALID_SKILLS,
  VALID_WORLDS,
} from './constants';
import { isValidCalendarDate, isValidIsoTimestamp } from './dateTime';
import {
  type ActivityLifecycleStatus,
  type ActivityRecord,
  type CognitiveEvidence,
  type EvidenceSourceType,
} from './evidenceModel';
import { isValidEntityId } from './idGenerator';

export interface RuntimeValidationError {
  field: string;
  message: string;
}

export interface RuntimeValidationResult {
  valid: boolean;
  errors: RuntimeValidationError[];
}

const VALID_MEASUREMENT_STATUSES = new Set(['UNMEASURED', 'PRELIMINARY', 'MEASURED']);
const VALID_EVIDENCE_STATUSES = new Set(['PRELIMINARY', 'MEASURED', 'LEGACY_UNVERIFIED']);
const VALID_EVIDENCE_SOURCES = new Set<EvidenceSourceType>([
  'scenario_simulation',
  'decision_node_response',
  'learning_activity_check',
  'lab_exercise',
  'microgame_indirect',
  'written_justification',
  'initial_assessment',
  'self_assessment',
  'ai_assisted_analysis',
  'legacy_unverified',
]);
const VALID_ACTIVITY_STATUSES = new Set<ActivityLifecycleStatus>([
  'NOT_STARTED',
  'IN_PROGRESS',
  'COMPLETED',
  'ABANDONED',
  'INVALIDATED',
]);

export function isFiniteScore(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  );
}

export function isNullableFiniteScore(value: unknown): value is number | null {
  return value === null || isFiniteScore(value);
}

export function findDuplicateIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates];
}

export function validateCognitiveEvidence(record: unknown): RuntimeValidationResult {
  const errors: RuntimeValidationError[] = [];
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { valid: false, errors: [{ field: 'root', message: 'Evidence must be an object' }] };
  }
  const ev = record as Partial<CognitiveEvidence>;

  if (!isValidEntityId(ev.evidenceId)) {
    errors.push({ field: 'evidenceId', message: 'Invalid evidenceId' });
  }
  if (!isValidEntityId(ev.userId)) {
    errors.push({ field: 'userId', message: 'Invalid userId' });
  }
  if (!ev.skillId || !VALID_SKILLS.includes(ev.skillId)) {
    errors.push({ field: 'skillId', message: 'Unknown cognitive skillId' });
  }
  if (!isValidEntityId(ev.activityId)) {
    errors.push({ field: 'activityId', message: 'Invalid activityId' });
  }
  if (!ev.sourceType || !VALID_EVIDENCE_SOURCES.has(ev.sourceType)) {
    errors.push({ field: 'sourceType', message: 'Invalid evidence sourceType' });
  }
  if (ev.sourceType === 'legacy_unverified' && ev.evidenceStatus === 'MEASURED') {
    errors.push({
      field: 'evidenceStatus',
      message: 'Legacy unverified data cannot be promoted to MEASURED evidence',
    });
  }
  if (!isFiniteScore(ev.measurementValue)) {
    errors.push({ field: 'measurementValue', message: 'measurementValue must be finite [0, 100]' });
  }
  if (ev.measurementScale !== '0_100') {
    errors.push({ field: 'measurementScale', message: 'Unsupported measurementScale' });
  }
  if (!isValidIsoTimestamp(ev.observedAt)) {
    errors.push({ field: 'observedAt', message: 'Invalid ISO timestamp observedAt' });
  }
  if (!ev.evidenceStatus || !VALID_EVIDENCE_STATUSES.has(ev.evidenceStatus)) {
    errors.push({ field: 'evidenceStatus', message: 'Invalid evidenceStatus' });
  }
  if (!ev.assessmentVersion || typeof ev.assessmentVersion !== 'string') {
    errors.push({ field: 'assessmentVersion', message: 'Missing assessmentVersion' });
  }

  return { valid: errors.length === 0, errors };
}

export function validateActivityRecord(record: unknown): RuntimeValidationResult {
  const errors: RuntimeValidationError[] = [];
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { valid: false, errors: [{ field: 'root', message: 'Activity must be an object' }] };
  }
  const act = record as Partial<ActivityRecord>;

  if (!isValidEntityId(act.activityId)) {
    errors.push({ field: 'activityId', message: 'Invalid activityId' });
  }
  if (!isValidEntityId(act.userId)) {
    errors.push({ field: 'userId', message: 'Invalid userId' });
  }
  if (!act.contentId || typeof act.contentId !== 'string') {
    errors.push({ field: 'contentId', message: 'Missing contentId' });
  }
  if (!act.contentVersion || typeof act.contentVersion !== 'string') {
    errors.push({ field: 'contentVersion', message: 'Missing contentVersion' });
  }
  if (!act.status || !VALID_ACTIVITY_STATUSES.has(act.status)) {
    errors.push({ field: 'status', message: 'Invalid activity status' });
  }
  if (!act.sourceType || !VALID_EVIDENCE_SOURCES.has(act.sourceType)) {
    errors.push({ field: 'sourceType', message: 'Invalid sourceType' });
  }
  if (!act.idempotencyKey || typeof act.idempotencyKey !== 'string') {
    errors.push({ field: 'idempotencyKey', message: 'Missing idempotencyKey' });
  }
  if (act.startedAt !== undefined && !isValidIsoTimestamp(act.startedAt)) {
    errors.push({ field: 'startedAt', message: 'Invalid startedAt timestamp' });
  }
  if (act.completedAt !== undefined && !isValidIsoTimestamp(act.completedAt)) {
    errors.push({ field: 'completedAt', message: 'Invalid completedAt timestamp' });
  }
  if (act.status === 'COMPLETED' && !act.completedAt) {
    errors.push({ field: 'completedAt', message: 'COMPLETED activity requires completedAt' });
  }

  return { valid: errors.length === 0, errors };
}

export function validateUserProfileCore(profile: unknown): RuntimeValidationResult {
  const errors: RuntimeValidationError[] = [];
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    return { valid: false, errors: [{ field: 'root', message: 'Profile must be an object' }] };
  }
  const p = profile as Record<string, unknown>;

  if (!isValidEntityId(p.id)) {
    errors.push({ field: 'id', message: 'Invalid user profile id' });
  }
  if (p.schemaVersion !== undefined) {
    if (
      typeof p.schemaVersion !== 'number' ||
      !Number.isInteger(p.schemaVersion) ||
      p.schemaVersion < 1 ||
      p.schemaVersion > CURRENT_DATA_SCHEMA_VERSION
    ) {
      errors.push({ field: 'schemaVersion', message: 'Unsupported schemaVersion' });
    }
  }
  if (typeof p.xp !== 'number' || !Number.isFinite(p.xp) || p.xp < 0) {
    errors.push({ field: 'xp', message: 'xp must be a finite non-negative number' });
  }
  if (
    typeof p.streakDays !== 'number' ||
    !Number.isFinite(p.streakDays) ||
    p.streakDays < 0 ||
    !Number.isInteger(p.streakDays)
  ) {
    errors.push({ field: 'streakDays', message: 'streakDays must be a non-negative integer' });
  }
  if (p.lastActiveDate !== null && !isValidCalendarDate(p.lastActiveDate)) {
    errors.push({ field: 'lastActiveDate', message: 'lastActiveDate must be null or YYYY-MM-DD' });
  }
  if (
    p.cognitiveAssessmentStatus !== undefined &&
    !VALID_MEASUREMENT_STATUSES.has(String(p.cognitiveAssessmentStatus))
  ) {
    errors.push({ field: 'cognitiveAssessmentStatus', message: 'Invalid cognitiveAssessmentStatus' });
  }

  const skills = p.cumulativeSkillScores as Record<string, unknown> | undefined;
  if (!skills || typeof skills !== 'object') {
    errors.push({ field: 'cumulativeSkillScores', message: 'Missing cumulativeSkillScores' });
  } else {
    for (const sk of VALID_SKILLS) {
      if (!isNullableFiniteScore(skills[sk])) {
        errors.push({
          field: `cumulativeSkillScores.${sk}`,
          message: `Skill score for ${sk} must be null or finite [0, 100]`,
        });
      }
    }
  }

  const patterns = p.patternCounts as Record<string, unknown> | undefined;
  if (!patterns || typeof patterns !== 'object') {
    errors.push({ field: 'patternCounts', message: 'Missing patternCounts' });
  } else {
    for (const pat of VALID_PATTERNS) {
      const val = patterns[pat];
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || !Number.isInteger(val)) {
        errors.push({
          field: `patternCounts.${pat}`,
          message: `Pattern count for ${pat} must be a non-negative integer`,
        });
      }
    }
  }

  const prefs = p.preferences as Record<string, unknown> | undefined;
  if (prefs && Array.isArray(prefs.preferredWorlds)) {
    for (const w of prefs.preferredWorlds) {
      if (!VALID_WORLDS.includes(w as (typeof VALID_WORLDS)[number])) {
        errors.push({ field: 'preferences.preferredWorlds', message: `Unknown worldId: ${String(w)}` });
      }
    }
  }

  if (Array.isArray(p.processedSessionIds)) {
    const dups = findDuplicateIds(p.processedSessionIds as string[]);
    if (dups.length > 0) {
      errors.push({ field: 'processedSessionIds', message: `Duplicate session IDs: ${dups.join(', ')}` });
    }
  }

  if (Array.isArray(p.processedMicroGameIds)) {
    const dups = findDuplicateIds(p.processedMicroGameIds as string[]);
    if (dups.length > 0) {
      errors.push({ field: 'processedMicroGameIds', message: `Duplicate microgame IDs: ${dups.join(', ')}` });
    }
  }

  return { valid: errors.length === 0, errors };
}
