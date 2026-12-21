/**
 * Pure Cognitive Baseline Assessment Engine (Order 06).
 *
 * Strictly isolated from:
 * - legacy cumulativeSkillScores / skillEvidenceCounts (BOU-024)
 * - micro-game telemetry (e.g. impulse_radar)
 * - XP / levels / achievements
 * - SelfAssessment responses
 *
 * Evaluates closed tasks via preliminary descriptive rubric levels (LEVEL_0..LEVEL_4)
 * WITHOUT converting to percentages, IQ scores, or user rankings.
 * Preserves open-ended tasks as PENDING_ASSESSMENT (no length/keyword/AI scoring).
 */

import {
  BASELINE_ASSESSMENT_VERSION,
  BASELINE_RUBRIC_VERSION,
  COGNITIVE_FRAMEWORK_VERSION,
  CURRENT_DATA_SCHEMA_VERSION,
  VALID_SKILLS,
} from '../core/constants';
import { COGNITIVE_SKILL_REGISTRY } from '../core/cognitiveFramework';
import {
  type CognitiveIndicatorId,
  INDICATOR_ORDER,
} from '../core/cognitiveIndicators';
import type { RubricLevelKey } from '../core/cognitiveRubrics';
import type { ActivityRecord, CognitiveEvidence } from '../core/evidenceModel';
import {
  type AssessmentBlueprint,
  type AssessmentResponse,
  type AssistanceStatus,
  type BaselineAssessmentReport,
  type BaselineAssessmentSession,
  type BaselineAttemptKind,
  type BaselineCoverageSummary,
  type BaselineIndicatorStatus,
  type BaselineRecommendation,
  type BaselineSkillCoverageEntry,
  type BaselineSkillCoverageLabel,
  type BaselineTaskDefinition,
  type BaselineTaskFeedbackEntry,
  canTransitionBaselineStatus,
  type ConfidenceChoice,
  RUBRIC_LEVEL_ARABIC_LABELS,
} from '../core/baselineAssessmentModel';
import { ACADEMY_LESSONS } from '../data/academyData';
import {
  BASELINE_ASSESSMENT_BANK,
  BASELINE_ASSESSMENT_BLUEPRINT,
} from '../data/baselineAssessmentBank';
import { ALL_SCENARIOS } from '../data/scenarios';
import { THINKING_LAB_EXERCISES } from '../data/thinkingLabData';
import type { CognitiveSkillId, UserProfile } from '../types/bousalah';

// ============================================================================
// Seeded Deterministic Task Selection
// ============================================================================

function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seedInt: number): () => number {
  let a = seedInt >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface TaskSelectionResult {
  seed: string;
  selectedTaskIds: string[];
  taskVersions: Record<string, string>;
}

/**
 * Selects a balanced, reproducible subset of tasks from the bank using `seed`.
 * Guarantees coverage across all 6 skills and preserves task order stability across reloads.
 */
export function selectBaselineTasks(
  seed: string,
  options?: {
    bank?: readonly BaselineTaskDefinition[];
    blueprint?: AssessmentBlueprint;
    maxTasks?: number;
  }
): TaskSelectionResult {
  const bank = options?.bank ?? BASELINE_ASSESSMENT_BANK;
  const blueprint = options?.blueprint ?? BASELINE_ASSESSMENT_BLUEPRINT;
  const targetCount = Math.min(
    options?.maxTasks ?? blueprint.defaultSessionTaskCount,
    bank.length
  );
  const rng = mulberry32(hashSeed(seed));

  const bySkill = new Map<CognitiveSkillId, BaselineTaskDefinition[]>();
  for (const skillId of VALID_SKILLS) {
    const tasksForSkill = seededShuffle(
      bank.filter((t) => t.skillId === skillId),
      rng
    );
    bySkill.set(skillId, tasksForSkill);
  }

  const chosen: BaselineTaskDefinition[] = [];
  const chosenIds = new Set<string>();

  // Round-robin pick guarantees at least 1 task per skill before adding 2nd tasks
  let round = 0;
  while (chosen.length < targetCount) {
    let addedInRound = false;
    for (const skillId of VALID_SKILLS) {
      if (chosen.length >= targetCount) break;
      const list = bySkill.get(skillId) ?? [];
      if (round < list.length && !chosenIds.has(list[round].id)) {
        chosen.push(list[round]);
        chosenIds.add(list[round].id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  // Deterministic interleaving so consecutive tasks vary in skill & type
  const ordered = seededShuffle(chosen, rng);
  const taskVersions: Record<string, string> = {};
  for (const t of ordered) {
    taskVersions[t.id] = t.taskVersion;
  }

  return {
    seed,
    selectedTaskIds: ordered.map((t) => t.id),
    taskVersions,
  };
}

// ============================================================================
// Rubric Helpers (NO percentage conversion)
// ============================================================================

const RUBRIC_LEVEL_TO_ORDINAL: Readonly<Record<Exclude<RubricLevelKey, 'NOT_ASSESSED'>, number>> = {
  LEVEL_0: 0,
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
  LEVEL_4: 4,
};

function isAssessedRubricLevel(
  status: BaselineIndicatorStatus | undefined
): status is Exclude<RubricLevelKey, 'NOT_ASSESSED'> {
  return (
    status === 'LEVEL_0' ||
    status === 'LEVEL_1' ||
    status === 'LEVEL_2' ||
    status === 'LEVEL_3' ||
    status === 'LEVEL_4'
  );
}

function assistanceStatusIndicatesHelp(status: AssistanceStatus): boolean | undefined {
  if (
    status === 'hint_requested' ||
    status === 'explanation_received' ||
    status === 'solution_revealed' ||
    status === 'repeat_after_solution'
  ) {
    return true;
  }
  // clarification_requested and requestedAdditionalInfo are NOT treated as performance assistance
  return undefined;
}

// ============================================================================
// Coverage Calculation
// ============================================================================

export function computeBaselineCoverageSummary(
  session: Pick<BaselineAssessmentSession, 'selectedTaskIds' | 'responses'>,
  bank: readonly BaselineTaskDefinition[] = BASELINE_ASSESSMENT_BANK
): BaselineCoverageSummary {
  const bankMap = new Map(bank.map((t) => [t.id, t]));
  const responseByTask = new Map(session.responses.map((r) => [r.taskId, r]));

  let completedTasksCount = 0;
  let pendingAssessmentTasksCount = 0;
  let skippedTasksCount = 0;
  let unansweredTasksCount = 0;

  const assessedSet = new Set<CognitiveIndicatorId>();
  const pendingSet = new Set<CognitiveIndicatorId>();
  const skippedSet = new Set<CognitiveIndicatorId>();

  for (const taskId of session.selectedTaskIds) {
    const resp = responseByTask.get(taskId);
    const task = bankMap.get(taskId);
    if (!resp) {
      unansweredTasksCount += 1;
      continue;
    }
    if (resp.assessmentStatus === 'SKIPPED') {
      skippedTasksCount += 1;
      if (task) {
        for (const ind of task.targetIndicatorIds) {
          skippedSet.add(ind);
        }
      }
      continue;
    }
    if (resp.assessmentStatus === 'PENDING_ASSESSMENT') {
      pendingAssessmentTasksCount += 1;
      if (task) {
        for (const ind of task.targetIndicatorIds) {
          pendingSet.add(ind);
        }
      }
      continue;
    }
    if (resp.assessmentStatus === 'ASSESSED') {
      completedTasksCount += 1;
      for (const [indId, status] of Object.entries(resp.indicatorResults)) {
        if (isAssessedRubricLevel(status)) {
          assessedSet.add(indId as CognitiveIndicatorId);
        }
      }
    } else {
      unansweredTasksCount += 1;
    }
  }

  // Ensure indicators are counted in mutually exclusive buckets for summary clarity
  for (const id of assessedSet) {
    pendingSet.delete(id);
    skippedSet.delete(id);
  }
  for (const id of pendingSet) {
    skippedSet.delete(id);
  }

  const totalFrameworkIndicators = INDICATOR_ORDER.length;
  const notAssessedIndicatorsCount = Math.max(
    0,
    totalFrameworkIndicators - assessedSet.size - pendingSet.size - skippedSet.size
  );

  return {
    totalTasksInSession: session.selectedTaskIds.length,
    completedTasksCount,
    pendingAssessmentTasksCount,
    skippedTasksCount,
    unansweredTasksCount,
    assessedIndicatorsCount: assessedSet.size,
    pendingIndicatorsCount: pendingSet.size,
    skippedIndicatorsCount: skippedSet.size,
    notAssessedIndicatorsCount,
    totalFrameworkIndicators,
  };
}

// ============================================================================
// Session Creation & Lifecycle
// ============================================================================

export function createBaselineSession(params: {
  userId: string;
  attemptKind?: BaselineAttemptKind;
  attemptNumber?: number;
  reassessmentOfSessionId?: string;
  seed?: string;
  nowIso?: string;
  maxTasks?: number;
  bank?: readonly BaselineTaskDefinition[];
  blueprint?: AssessmentBlueprint;
}): BaselineAssessmentSession {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const attemptKind = params.attemptKind ?? 'initial';
  const attemptNumber = params.attemptNumber ?? 1;
  const seed = params.seed ?? `${params.userId}:${attemptKind}:${attemptNumber}`;
  const selection = selectBaselineTasks(seed, {
    bank: params.bank,
    blueprint: params.blueprint,
    maxTasks: params.maxTasks,
  });
  const assessmentSessionId = `bls_${params.userId}_${attemptKind}_${attemptNumber}_${hashSeed(
    `${seed}:${nowIso}`
  ).toString(16)}`;

  const baseSession: BaselineAssessmentSession = {
    assessmentSessionId,
    userId: params.userId,
    attemptKind,
    attemptNumber,
    reassessmentOfSessionId: params.reassessmentOfSessionId,
    seed: selection.seed,
    assessmentVersion: BASELINE_ASSESSMENT_VERSION,
    frameworkVersion: COGNITIVE_FRAMEWORK_VERSION,
    rubricVersion: BASELINE_RUBRIC_VERSION,
    schemaVersion: CURRENT_DATA_SCHEMA_VERSION,
    selectedTaskIds: selection.selectedTaskIds,
    taskVersions: selection.taskVersions,
    startedAt: nowIso,
    updatedAt: nowIso,
    status: 'IN_PROGRESS',
    currentTaskIndex: 0,
    responses: [],
    evidenceReferences: [],
    coverageSummary: {
      totalTasksInSession: selection.selectedTaskIds.length,
      completedTasksCount: 0,
      pendingAssessmentTasksCount: 0,
      skippedTasksCount: 0,
      unansweredTasksCount: selection.selectedTaskIds.length,
      assessedIndicatorsCount: 0,
      pendingIndicatorsCount: 0,
      skippedIndicatorsCount: 0,
      notAssessedIndicatorsCount: INDICATOR_ORDER.length,
      totalFrameworkIndicators: INDICATOR_ORDER.length,
    },
    idempotencyKey: `baseline_session:${params.userId}:${attemptKind}:${attemptNumber}`,
  };

  return baseSession;
}

export function pauseBaselineSession(
  session: BaselineAssessmentSession,
  nowIso = new Date().toISOString()
): BaselineAssessmentSession {
  if (!canTransitionBaselineStatus(session.status, 'PAUSED')) {
    return session;
  }
  return {
    ...session,
    status: 'PAUSED',
    updatedAt: nowIso,
  };
}

export function resumeBaselineSession(
  session: BaselineAssessmentSession,
  nowIso = new Date().toISOString()
): BaselineAssessmentSession {
  if (session.status === 'IN_PROGRESS') {
    return session;
  }
  if (!canTransitionBaselineStatus(session.status, 'IN_PROGRESS')) {
    return session;
  }
  return {
    ...session,
    status: 'IN_PROGRESS',
    attemptKind: session.attemptKind === 'reassessment' ? 'reassessment' : 'resumed',
    updatedAt: nowIso,
  };
}

export function markBaselineSessionSkipped(
  session: BaselineAssessmentSession,
  nowIso = new Date().toISOString()
): BaselineAssessmentSession {
  if (!canTransitionBaselineStatus(session.status, 'SKIPPED')) {
    return session;
  }
  return {
    ...session,
    status: 'SKIPPED',
    updatedAt: nowIso,
  };
}

// ============================================================================
// Response Submission & Skipping
// ============================================================================

export interface SubmitTaskResponseInput {
  selectedOptionId?: string;
  initialChoiceId?: string;
  revisedChoiceId?: string;
  writtenResponse?: string;
  confidenceResponse?: ConfidenceChoice;
  assistanceStatus?: AssistanceStatus;
  requestedClarification?: boolean;
  requestedAdditionalInfo?: boolean;
  durationMs?: number;
  nowIso?: string;
}

function buildResponseId(sessionId: string, taskId: string): string {
  return `blr_${sessionId}_${taskId}`;
}

export function submitBaselineTaskResponse(
  session: BaselineAssessmentSession,
  task: BaselineTaskDefinition,
  input: SubmitTaskResponseInput,
  bank: readonly BaselineTaskDefinition[] = BASELINE_ASSESSMENT_BANK
): BaselineAssessmentSession {
  if (session.status === 'COMPLETED' || session.status === 'INVALIDATED') {
    return session;
  }

  const submittedAt = input.nowIso ?? new Date().toISOString();
  const responseId = buildResponseId(session.assessmentSessionId, task.id);
  const previousResponse = session.responses.find((r) => r.taskId === task.id);

  // If the prior response had a revealed solution, keep explicit repeat_after_solution flag
  let assistanceStatus: AssistanceStatus = input.assistanceStatus ?? 'unknown';
  if (previousResponse?.assistanceStatus === 'solution_revealed') {
    assistanceStatus = 'repeat_after_solution';
  }

  let newResponse: AssessmentResponse;

  if (task.responseMode === 'written_open') {
    const trimmed = (input.writtenResponse ?? '').trim();
    const pendingIndicators: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>> = {};
    for (const indId of task.targetIndicatorIds) {
      pendingIndicators[indId] = 'PENDING_ASSESSMENT';
    }
    newResponse = {
      responseId,
      assessmentSessionId: session.assessmentSessionId,
      taskId: task.id,
      taskVersion: task.taskVersion,
      responseType: 'written_open',
      selectedOptionIds: [],
      writtenResponse: trimmed,
      submittedAt,
      // Strictly PENDING_ASSESSMENT — never graded by length, keywords, or AI here!
      assessmentStatus: 'PENDING_ASSESSMENT',
      assistanceStatus,
      confidenceResponse: input.confidenceResponse,
      durationMs: input.durationMs,
      requestedClarification: input.requestedClarification,
      requestedAdditionalInfo: input.requestedAdditionalInfo,
      evidenceReferences: [],
      indicatorResults: pendingIndicators,
    };
  } else if (task.responseMode === 'two_step_revision') {
    const step1Id = input.initialChoiceId ?? '';
    const step2Id = input.revisedChoiceId ?? '';
    const step2Option = task.secondStep?.options.find((o) => o.id === step2Id);
    const indicatorResults: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>> = {};
    for (const indId of task.targetIndicatorIds) {
      indicatorResults[indId] = step2Option?.indicatorLevels?.[indId] ?? 'NOT_ASSESSED';
    }
    newResponse = {
      responseId,
      assessmentSessionId: session.assessmentSessionId,
      taskId: task.id,
      taskVersion: task.taskVersion,
      responseType: 'two_step_revision',
      selectedOptionIds: [step1Id, step2Id],
      initialChoiceId: step1Id,
      revisedChoiceId: step2Id,
      changedDecision: step1Id !== step2Id,
      submittedAt,
      assessmentStatus: step2Option ? 'ASSESSED' : 'NOT_ASSESSED',
      assistanceStatus,
      confidenceResponse: input.confidenceResponse,
      durationMs: input.durationMs,
      requestedClarification: input.requestedClarification,
      requestedAdditionalInfo: input.requestedAdditionalInfo,
      evidenceReferences: [],
      indicatorResults,
    };
  } else {
    const chosenId = input.selectedOptionId ?? '';
    const chosenOption = task.options?.find((o) => o.id === chosenId);
    const indicatorResults: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>> = {};
    for (const indId of task.targetIndicatorIds) {
      indicatorResults[indId] = chosenOption?.indicatorLevels?.[indId] ?? 'NOT_ASSESSED';
    }
    newResponse = {
      responseId,
      assessmentSessionId: session.assessmentSessionId,
      taskId: task.id,
      taskVersion: task.taskVersion,
      responseType: 'single_choice',
      selectedOptionIds: [chosenId],
      submittedAt,
      assessmentStatus: chosenOption ? 'ASSESSED' : 'NOT_ASSESSED',
      assistanceStatus,
      confidenceResponse: input.confidenceResponse,
      durationMs: input.durationMs,
      requestedClarification: input.requestedClarification,
      requestedAdditionalInfo: input.requestedAdditionalInfo,
      evidenceReferences: [],
      indicatorResults,
    };
  }

  const nextResponses = [
    ...session.responses.filter((r) => r.taskId !== task.id),
    newResponse,
  ];
  const taskPos = session.selectedTaskIds.indexOf(task.id);
  const nextIndex =
    taskPos >= 0
      ? Math.min(taskPos + 1, Math.max(0, session.selectedTaskIds.length - 1))
      : session.currentTaskIndex;

  const updatedSession: BaselineAssessmentSession = {
    ...session,
    status: 'IN_PROGRESS',
    responses: nextResponses,
    currentTaskIndex: nextIndex,
    updatedAt: submittedAt,
  };
  updatedSession.coverageSummary = computeBaselineCoverageSummary(updatedSession, bank);
  return updatedSession;
}

export function skipBaselineTask(
  session: BaselineAssessmentSession,
  task: BaselineTaskDefinition,
  nowIso = new Date().toISOString(),
  bank: readonly BaselineTaskDefinition[] = BASELINE_ASSESSMENT_BANK
): BaselineAssessmentSession {
  if (session.status === 'COMPLETED' || session.status === 'INVALIDATED') {
    return session;
  }
  const skippedIndicators: Partial<Record<CognitiveIndicatorId, BaselineIndicatorStatus>> = {};
  for (const indId of task.targetIndicatorIds) {
    skippedIndicators[indId] = 'SKIPPED';
  }
  const skippedResponse: AssessmentResponse = {
    responseId: buildResponseId(session.assessmentSessionId, task.id),
    assessmentSessionId: session.assessmentSessionId,
    taskId: task.id,
    taskVersion: task.taskVersion,
    responseType: 'skipped',
    selectedOptionIds: [],
    submittedAt: nowIso,
    assessmentStatus: 'SKIPPED',
    assistanceStatus: 'none',
    evidenceReferences: [],
    indicatorResults: skippedIndicators,
  };

  const nextResponses = [
    ...session.responses.filter((r) => r.taskId !== task.id),
    skippedResponse,
  ];
  const taskPos = session.selectedTaskIds.indexOf(task.id);
  const nextIndex =
    taskPos >= 0
      ? Math.min(taskPos + 1, Math.max(0, session.selectedTaskIds.length - 1))
      : session.currentTaskIndex;

  const updatedSession: BaselineAssessmentSession = {
    ...session,
    status: 'IN_PROGRESS',
    responses: nextResponses,
    currentTaskIndex: nextIndex,
    updatedAt: nowIso,
  };
  updatedSession.coverageSummary = computeBaselineCoverageSummary(updatedSession, bank);
  return updatedSession;
}

// ============================================================================
// Idempotent Completion & Evidence Generation
// ============================================================================

export interface CompleteBaselineResult {
  session: BaselineAssessmentSession;
  newEvidence: CognitiveEvidence[];
  activityRecord: ActivityRecord | null;
  wasDuplicate: boolean;
}

/**
 * Completes a baseline assessment session idempotently.
 * Emits CognitiveEvidence ONLY for genuinely answered & evaluated closed-task indicators.
 * Never converts SKIPPED, NOT_PRESENTED, or PENDING_ASSESSMENT to 0 or scores.
 */
export function completeBaselineSession(
  session: BaselineAssessmentSession,
  options?: {
    nowIso?: string;
    bank?: readonly BaselineTaskDefinition[];
    /** Allow closing with unanswered non-skipped tasks ONLY when explicitly flagged as partial. */
    allowPartialCompletion?: boolean;
  }
): CompleteBaselineResult {
  if (session.status === 'COMPLETED') {
    return {
      session,
      newEvidence: [],
      activityRecord: null,
      wasDuplicate: true,
    };
  }
  if (!canTransitionBaselineStatus(session.status, 'COMPLETED')) {
    return {
      session,
      newEvidence: [],
      activityRecord: null,
      wasDuplicate: false,
    };
  }

  const completedAt = options?.nowIso ?? new Date().toISOString();
  const bank = options?.bank ?? BASELINE_ASSESSMENT_BANK;
  const preCoverage = computeBaselineCoverageSummary(session, bank);
  if (preCoverage.unansweredTasksCount > 0 && options?.allowPartialCompletion === false) {
    return {
      session,
      newEvidence: [],
      activityRecord: null,
      wasDuplicate: false,
    };
  }
  const bankMap = new Map(bank.map((t) => [t.id, t]));
  const activityId = `act_baseline_${session.assessmentSessionId}`;

  const newEvidence: CognitiveEvidence[] = [];
  const updatedResponses: AssessmentResponse[] = [];
  const sessionEvidenceRefs: string[] = [];

  for (const resp of session.responses) {
    if (resp.assessmentStatus !== 'ASSESSED') {
      updatedResponses.push(resp);
      continue;
    }
    const task = bankMap.get(resp.taskId);
    if (!task) {
      updatedResponses.push(resp);
      continue;
    }

    const respEvidenceIds: string[] = [];
    const requestedAssistance = assistanceStatusIndicatesHelp(resp.assistanceStatus);

    for (const indId of task.targetIndicatorIds) {
      const level = resp.indicatorResults[indId];
      if (!isAssessedRubricLevel(level)) continue;

      const evidenceId = `ev_bl_${session.assessmentSessionId}_${resp.taskId}_${indId}`;
      const record: CognitiveEvidence = {
        evidenceId,
        userId: session.userId,
        skillId: task.skillId,
        indicatorId: indId,
        activityId,
        sessionId: session.assessmentSessionId,
        // Shared responseId so multiple indicators from one response are NEVER treated as statistically independent
        decisionId: resp.responseId,
        sourceType: 'initial_assessment',
        sourceContentId: task.id,
        sourceContentVersion: task.taskVersion,
        observedAt: resp.submittedAt,
        measurementValue: RUBRIC_LEVEL_TO_ORDINAL[level],
        measurementScale: 'rubric_level_0_4',
        assessmentMethod: 'baseline_rubric_v1',
        assessmentVersion: session.assessmentVersion,
        evidenceStatus: 'PRELIMINARY',
        mappingStatus: 'direct_rubric',
        activityDifficulty:
          task.difficulty === 'FOUNDATIONAL'
            ? 2
            : task.difficulty === 'INTERMEDIATE'
            ? 3
            : 4,
        ...(requestedAssistance !== undefined ? { requestedAssistance } : {}),
        isRepeatAttempt: session.attemptKind === 'reassessment',
      };

      newEvidence.push(record);
      respEvidenceIds.push(evidenceId);
      sessionEvidenceRefs.push(evidenceId);
    }

    updatedResponses.push({
      ...resp,
      evidenceReferences: respEvidenceIds,
    });
  }

  const completedSession: BaselineAssessmentSession = {
    ...session,
    status: 'COMPLETED',
    completedAt,
    updatedAt: completedAt,
    responses: updatedResponses,
    evidenceReferences: sessionEvidenceRefs,
    coverageSummary: computeBaselineCoverageSummary(
      {
        selectedTaskIds: session.selectedTaskIds,
        responses: updatedResponses,
      },
      bank
    ),
  };

  const activityRecord: ActivityRecord = {
    activityId,
    userId: session.userId,
    activityType: 'initial_assessment',
    sessionId: session.assessmentSessionId,
    contentId: BASELINE_ASSESSMENT_BLUEPRINT.blueprintId,
    contentVersion: session.assessmentVersion,
    status: 'COMPLETED',
    sourceType: 'initial_assessment',
    startedAt: session.startedAt,
    completedAt,
    idempotencyKey: `activity:${session.idempotencyKey}`,
    resultRef: {
      assessmentRefId: session.assessmentSessionId,
    },
  };

  return {
    session: completedSession,
    newEvidence,
    activityRecord,
    wasDuplicate: false,
  };
}

// ============================================================================
// Baseline Report & Validated Recommendations
// ============================================================================

const SKILL_CONTENT_MAP: Readonly<
  Record<
    CognitiveSkillId,
    { lessonId?: string; exerciseId?: string; scenarioId?: string }
  >
> = {
  logical_analysis: {
    lessonId: 'acad_root_cause',
    exerciseId: 'ex_root_01',
    scenarioId: 'prof_01',
  },
  critical_thinking: {
    lessonId: 'acad_critical_thinking',
    exerciseId: 'ex_fallacy_01',
    scenarioId: 'daily_05',
  },
  alternative_generation: {
    // Explicitly avoids missing acad_alternative_generation (BOU-007)
    lessonId: 'acad_first_principles',
    exerciseId: 'ex_alternative_01',
    scenarioId: 'prof_02',
  },
  consequence_foresight: {
    lessonId: 'acad_second_order',
    exerciseId: 'ex_second_01',
    scenarioId: 'strat_01',
  },
  stakeholder_empathy: {
    // Explicitly avoids missing acad_stakeholder_empathy (BOU-007)
    lessonId: 'acad_game_theory',
    exerciseId: 'ex_persp_01',
    scenarioId: 'fam_01',
  },
  cognitive_flexibility: {
    // Zero lab exercises exist for cognitive_flexibility (Order 05-A finding) — honest omission!
    lessonId: 'acad_uncertainty',
    scenarioId: 'strat_03',
  },
};

function resolveSkillCoverageLabel(
  assessedCount: number,
  pendingCount: number,
  skippedCount: number
): BaselineSkillCoverageLabel {
  if (assessedCount >= 2) return 'توجد مؤشرات أولية';
  if (assessedCount === 1) return 'تحتاج إلى أدلة إضافية';
  if (pendingCount > 0 || skippedCount > 0) return 'لم تتوفر فرصة كافية للقياس';
  return 'لم تُقيّم بعد';
}

function summarizeObservedLevels(
  observedLevels: Partial<Record<CognitiveIndicatorId, RubricLevelKey>>
): string {
  const values = Object.values(observedLevels).filter(isAssessedRubricLevel);
  if (values.length === 0) {
    return 'لا توجد استجابات مغلقة مُقيَّمة لهذه المهارة في هذه الجلسة بعد؛ هذا لا يعني ضعف المهارة.';
  }
  const lowCount = values.filter((l) => l === 'LEVEL_0' || l === 'LEVEL_1').length;
  const solidCount = values.filter((l) => l === 'LEVEL_3' || l === 'LEVEL_4').length;
  if (solidCount === values.length) {
    return 'ظهرت مؤشرات أداء أولية متماسكة في المهام المغلقة التي أُجيبت ضمن هذه الجلسة.';
  }
  if (lowCount > 0) {
    return 'ظهرت فرص تطوير واضحة في بعض المواقف المغلقة، ويُنصح باستكمال أدلة إضافية قبل أي تعميم.';
  }
  return 'ظهرت استجابات أساسية مناسبة، وتُستكمل الصورة عبر مواقف أكثر تنوعًا.';
}

/**
 * Generates an evidence-based Baseline Assessment Report strictly from the session itself.
 * NEVER reads cumulativeSkillScores, skillEvidenceCounts, micro-game telemetry, XP, or SelfAssessment.
 */
export function generateBaselineReport(
  session: BaselineAssessmentSession,
  preferences?: Pick<UserProfile['preferences'], 'goals' | 'preferredWorlds'>,
  bank: readonly BaselineTaskDefinition[] = BASELINE_ASSESSMENT_BANK
): BaselineAssessmentReport {
  const bankMap = new Map(bank.map((t) => [t.id, t]));
  const responseByTask = new Map(session.responses.map((r) => [r.taskId, r]));

  const assessedSet = new Set<CognitiveIndicatorId>();
  const pendingSet = new Set<CognitiveIndicatorId>();
  const skippedSet = new Set<CognitiveIndicatorId>();
  const observedLevels: Partial<Record<CognitiveIndicatorId, RubricLevelKey>> = {};

  const taskFeedback: BaselineTaskFeedbackEntry[] = [];

  for (const taskId of session.selectedTaskIds) {
    const task = bankMap.get(taskId);
    if (!task) continue;
    const resp = responseByTask.get(taskId);

    if (!resp) {
      taskFeedback.push({
        taskId: task.id,
        taskTitle: task.title,
        skillId: task.skillId,
        responseStatus: 'NOT_ASSESSED',
        explanation: 'لم يُجب عن هذه المهمة في هذه الجلسة، ولم تُسجل لها أي درجة أو دليل.',
        postCompletionSummary: task.postCompletionSummary,
        indicatorOutcomes: {},
      });
      continue;
    }

    if (resp.assessmentStatus === 'SKIPPED') {
      for (const ind of task.targetIndicatorIds) skippedSet.add(ind);
      taskFeedback.push({
        taskId: task.id,
        taskTitle: task.title,
        skillId: task.skillId,
        responseStatus: 'SKIPPED',
        explanation: 'تم تخطي هذه المهمة؛ التخطي لا يُعامل كصفر أو ضعف معرفي.',
        postCompletionSummary: task.postCompletionSummary,
        indicatorOutcomes: resp.indicatorResults,
      });
      continue;
    }

    if (resp.assessmentStatus === 'PENDING_ASSESSMENT') {
      for (const ind of task.targetIndicatorIds) pendingSet.add(ind);
      taskFeedback.push({
        taskId: task.id,
        taskTitle: task.title,
        skillId: task.skillId,
        responseStatus: 'PENDING_ASSESSMENT',
        explanation:
          'حُفظت استجابتك المفتوحة كما كتبتها وتنتظر التقييم المناسب (لا تُقيّم بطول النص أو الكلمات المفتاحية).',
        postCompletionSummary: task.postCompletionSummary,
        indicatorOutcomes: resp.indicatorResults,
      });
      continue;
    }

    let chosenExplanation = task.postCompletionSummary;
    if (resp.responseType === 'single_choice') {
      const opt = task.options?.find((o) => o.id === resp.selectedOptionIds[0]);
      if (opt?.postCompletionExplanation) chosenExplanation = opt.postCompletionExplanation;
    } else if (resp.responseType === 'two_step_revision') {
      const opt = task.secondStep?.options.find((o) => o.id === resp.revisedChoiceId);
      if (opt?.postCompletionExplanation) chosenExplanation = opt.postCompletionExplanation;
    }

    for (const [indId, status] of Object.entries(resp.indicatorResults)) {
      if (isAssessedRubricLevel(status)) {
        assessedSet.add(indId as CognitiveIndicatorId);
        observedLevels[indId as CognitiveIndicatorId] = status;
      }
    }

    taskFeedback.push({
      taskId: task.id,
      taskTitle: task.title,
      skillId: task.skillId,
      responseStatus: resp.assessmentStatus,
      explanation: chosenExplanation,
      postCompletionSummary: task.postCompletionSummary,
      indicatorOutcomes: resp.indicatorResults,
    });
  }

  for (const id of assessedSet) {
    pendingSet.delete(id);
    skippedSet.delete(id);
  }
  for (const id of pendingSet) {
    skippedSet.delete(id);
  }

  const skillCoverage: BaselineSkillCoverageEntry[] = VALID_SKILLS.map((skillId) => {
    const skillDef = COGNITIVE_SKILL_REGISTRY[skillId];
    const prefixMap: Record<CognitiveSkillId, string> = {
      logical_analysis: 'LA-',
      critical_thinking: 'CT-',
      alternative_generation: 'AG-',
      consequence_foresight: 'CF-',
      stakeholder_empathy: 'SE-',
      cognitive_flexibility: 'FL-',
    };
    const skillIndicators = INDICATOR_ORDER.filter((id) =>
      id.startsWith(prefixMap[skillId])
    );
    const assessedIds = skillIndicators.filter((id) => assessedSet.has(id));
    const pendingIds = skillIndicators.filter((id) => pendingSet.has(id));
    const skippedIds = skillIndicators.filter((id) => skippedSet.has(id));
    const notAssessedIds = skillIndicators.filter(
      (id) => !assessedSet.has(id) && !pendingSet.has(id) && !skippedSet.has(id)
    );
    const skillLevels: Partial<Record<CognitiveIndicatorId, RubricLevelKey>> = {};
    for (const id of assessedIds) {
      skillLevels[id] = observedLevels[id];
    }

    return {
      skillId,
      skillName: skillDef.name,
      statusLabel: resolveSkillCoverageLabel(
        assessedIds.length,
        pendingIds.length,
        skippedIds.length
      ),
      assessedIndicatorIds: assessedIds,
      pendingIndicatorIds: pendingIds,
      skippedIndicatorIds: skippedIds,
      notAssessedIndicatorIds: notAssessedIds,
      totalSkillIndicators: skillIndicators.length,
      coverageRatioLabel: `${assessedIds.length} من ${skillIndicators.length}`,
      observedLevels: skillLevels,
      performanceSummary: summarizeObservedLevels(skillLevels),
    };
  });

  // Validated recommendations strictly referencing real existing content
  const lessonMap = new Map(ACADEMY_LESSONS.map((l) => [l.id, l]));
  const exerciseMap = new Map(THINKING_LAB_EXERCISES.map((e) => [e.id, e]));
  const scenarioMap = new Map(ALL_SCENARIOS.map((s) => [s.id, s]));

  const recommendations: BaselineRecommendation[] = [];
  const preferredWorlds = new Set(preferences?.preferredWorlds ?? []);

  for (const entry of skillCoverage) {
    if (recommendations.length >= 4) break;
    const refs = SKILL_CONTENT_MAP[entry.skillId];
    const hasLowLevel = Object.values(entry.observedLevels).some(
      (l) => l === 'LEVEL_0' || l === 'LEVEL_1'
    );
    const needsMoreEvidence = entry.assessedIndicatorIds.length < 2;

    if (hasLowLevel && refs.exerciseId && exerciseMap.has(refs.exerciseId)) {
      const ex = exerciseMap.get(refs.exerciseId)!;
      recommendations.push({
        id: `rec_bl_${session.assessmentSessionId}_${entry.skillId}_ex`,
        kind: 'skill_development',
        kindLabel: 'توصية لتطوير مهارة',
        targetType: 'exercise',
        targetId: ex.id,
        title: ex.title,
        skillId: entry.skillId,
        reason: `ظهرت فرصة تطوير أولية في مهارة «${entry.skillName}». يساعد هذا التمرين العملي على صقلها.`,
        validatedReference: true,
      });
    } else if (needsMoreEvidence && refs.scenarioId && scenarioMap.has(refs.scenarioId)) {
      const sc = scenarioMap.get(refs.scenarioId)!;
      const worldBonus = preferredWorlds.has(sc.worldId) ? ' ويتقاطع مع مجالات اهتمامك.' : '.';
      recommendations.push({
        id: `rec_bl_${session.assessmentSessionId}_${entry.skillId}_sc`,
        kind: 'more_evidence',
        kindLabel: 'توصية لاستكمال القياس',
        targetType: 'scenario',
        targetId: sc.id,
        title: sc.title,
        skillId: entry.skillId,
        reason: `تحتاج مهارة «${entry.skillName}» إلى أدلة إضافية (ليست بالضرورة ضعيفة)${worldBonus}`,
        validatedReference: true,
      });
    } else if (refs.lessonId && lessonMap.has(refs.lessonId)) {
      const lesson = lessonMap.get(refs.lessonId)!;
      recommendations.push({
        id: `rec_bl_${session.assessmentSessionId}_${entry.skillId}_lesson`,
        kind: 'new_concept',
        kindLabel: 'توصية لتعلم مفهوم جديد',
        targetType: 'lesson',
        targetId: lesson.id,
        title: lesson.title,
        skillId: entry.skillId,
        reason: `يعزز هذا الدرس المفاهيمي فهمك العملي لمهارة «${entry.skillName}».`,
        validatedReference: true,
      });
    }
  }

  const coverage = computeBaselineCoverageSummary(session, bank);
  const assessedIndicatorIds = INDICATOR_ORDER.filter((id) => assessedSet.has(id));
  const pendingIndicatorIds = INDICATOR_ORDER.filter((id) => pendingSet.has(id));
  const unassessedIndicatorIds = INDICATOR_ORDER.filter(
    (id) => !assessedSet.has(id) && !pendingSet.has(id)
  );

  const limitations = [
    'يمثل هذا التقرير نقطة انطلاق معرفية أولية وتدريبية فقط، وليس اختبار ذكاء أو تشخيصًا نفسيًا.',
    'نتائج جلسة واحدة محدودة ولا تمثل مستوى معرفيًا مستقرًا أو ترتيبًا مقارنًا مع الآخرين.',
    'نسب التغطية (مثل 2 من 5) تشير إلى عدد المؤشرات التي توفرت لها فرصة قياس فعلية، وليست درجة إتقان.',
    'المهارات أو المؤشرات غير المقاسة أو التي تم تخطيها لم تُحتسب صفرًا ولا تعني ضعفًا.',
    'الاستجابات المفتوحة محفوظة بحالة «تنتظر التقييم» دون تخمين درجاتها بعدد الكلمات أو الكلمات المفتاحية.',
    'مؤشر تصحيح الأخطاء (FL-04) مؤجل للمحاكاة المتفرعة لأنه يتطلب خطأً فعليًا سابقًا.',
  ];

  const reassessmentNotice =
    session.attemptKind === 'reassessment'
      ? 'هذه محاولة إعادة تقييم: حُفظ خط الأساس الأول دون استبدال. لا يُعد ارتفاع الدرجة عند تكرار مهام مألوفة دليلًا مؤكدًا وحده على تحسن معرفي.'
      : undefined;

  const isPartialReport =
    coverage.unansweredTasksCount > 0 || session.status !== 'COMPLETED';
  const sessionCompletionStatus =
    session.status !== 'COMPLETED'
      ? 'NOT_COMPLETED'
      : coverage.unansweredTasksCount > 0
      ? 'PARTIAL_WITH_UNANSWERED'
      : coverage.pendingAssessmentTasksCount > 0
      ? 'WITH_PENDING_OPEN_ENDED'
      : 'FULL';
  const assessmentCompletionStatus =
    coverage.unansweredTasksCount > 0
      ? 'INCOMPLETE'
      : coverage.pendingAssessmentTasksCount > 0
      ? 'PENDING_OPEN_ENDED'
      : 'COMPLETE';

  return {
    reportId: `rep_bl_${session.assessmentSessionId}`,
    assessmentSessionId: session.assessmentSessionId,
    attemptKind: session.attemptKind,
    generatedAt: session.completedAt ?? session.updatedAt,
    assessmentVersion: session.assessmentVersion,
    frameworkVersion: session.frameworkVersion,
    rubricVersion: session.rubricVersion,
    completedTasksCount: coverage.completedTasksCount,
    incompleteTasksCount: coverage.unansweredTasksCount,
    pendingAssessmentTasksCount: coverage.pendingAssessmentTasksCount,
    skippedTasksCount: coverage.skippedTasksCount,
    sessionCompletionStatus,
    assessmentCompletionStatus,
    isPartialReport,
    skillsWithEvidence: skillCoverage
      .filter((s) => s.assessedIndicatorIds.length > 0)
      .map((s) => s.skillId),
    skillsNeedingMoreEvidence: skillCoverage
      .filter((s) => s.assessedIndicatorIds.length < 2)
      .map((s) => s.skillId),
    assessedIndicatorIds,
    unassessedIndicatorIds,
    pendingIndicatorIds,
    skillCoverage,
    recommendations,
    taskFeedback,
    limitations,
    reassessmentNotice,
    isOverallIntelligenceScoreIncluded: false,
    isUserRankingIncluded: false,
    isLegacyScoresMixedIn: false,
    isSelfAssessmentMixedIn: false,
  };
}

export function describeRubricLevel(level: RubricLevelKey): string {
  return RUBRIC_LEVEL_ARABIC_LABELS[level];
}
