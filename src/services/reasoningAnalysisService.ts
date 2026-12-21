/**
 * Semantic Reasoning Analysis Client Service (Order 08).
 *
 * Strictly client-side safe:
 * - Never imports `@google/genai` or reads API keys.
 * - Sends strictly minimized payloads to `POST /api/reasoning/analyze`.
 * - Persists verbatim original user responses & versioned analysis records inside
 *   `profile.reasoningAnalyses` (OUTSIDE appendWithCap FIFO eviction — BOU-023).
 * - Never mutates `cumulativeSkillScores` directly (Order 07 engine remains sole authority).
 * - Never blocks scenario flow when AI is unavailable or user opts out.
 */

import type { ApiErrorResponse, ReasoningAnalyzeResponse } from '../core/apiContracts';
import {
  BASELINE_RUBRIC_VERSION,
  SEMANTIC_ANALYSIS_POLICY_VERSION,
} from '../core/constants';
import { StorageError } from '../core/errors';
import type {
  ProtectedReasoningStore,
  ReasoningAnalysisInput,
  ReasoningAnalysisRecord,
  ReasoningAnalysisResult,
} from '../core/reasoningAnalysisModel';
import {
  buildMinimizedReasoningPayload,
  buildScenarioReasoningContext,
  buildUnassessedReasoningFallbackFeedback,
  computeReasoningIdempotencyKey,
  convertValidatedAnalysisToCognitiveEvidence,
  detectResponseLanguage,
  resolveReasoningObservationOpportunities,
} from '../engines/semanticReasoningEngine';
import { BASELINE_ASSESSMENT_BANK } from '../data/baselineAssessmentBank';
import { resolveApiUrl } from '../platform/platformAdapter';
import { persistProfileStrict } from './storageService';
import type { Scenario, ScenarioNode, UserProfile } from '../types/bousalah';

function emptyReasoningStore(): ProtectedReasoningStore {
  return { records: [] };
}

export function getProtectedReasoningStore(profile: UserProfile): ProtectedReasoningStore {
  return profile.reasoningAnalyses ?? emptyReasoningStore();
}

export function findLatestReasoningRecordForResponse(
  profile: UserProfile,
  responseId: string
): ReasoningAnalysisRecord | null {
  const store = getProtectedReasoningStore(profile);
  const matching = store.records.filter((r) => r.responseId === responseId);
  if (matching.length === 0) return null;
  return matching[matching.length - 1];
}

function upsertReasoningRecord(
  records: ReasoningAnalysisRecord[],
  updated: ReasoningAnalysisRecord
): ReasoningAnalysisRecord[] {
  const idx = records.findIndex((r) => r.recordId === updated.recordId);
  if (idx === -1) return [...records, updated];
  const copy = [...records];
  copy[idx] = updated;
  return copy;
}

/**
 * Builds a complete ReasoningAnalysisInput for baseline open-ended task `bl_ag_01`.
 */
export function buildBaselineOpenTaskReasoningInput(params: {
  userId: string;
  sessionId: string;
  responseId: string;
  responseVersion?: number;
  originalText: string;
  assistanceStatus?: ReasoningAnalysisInput['assistanceStatus'];
  isRepeatAttempt?: boolean;
  solutionAlreadyKnown?: boolean;
}): ReasoningAnalysisInput {
  const task = BASELINE_ASSESSMENT_BANK.find((t) => t.id === 'bl_ag_01');
  if (!task) {
    throw new Error('تعذر العثور على مهمة التقييم الأولي bl_ag_01.');
  }

  const allowedIndicators = resolveReasoningObservationOpportunities({
    sourceKind: 'baseline_open_ended',
    taskId: task.id,
    hasExplicitAlternativePrompt: true,
  });

  return {
    userId: params.userId,
    activityId: `act_baseline_${params.sessionId}`,
    sessionId: params.sessionId,
    responseId: params.responseId,
    responseVersion: params.responseVersion ?? 1,
    context: {
      sourceKind: 'baseline_open_ended',
      taskId: task.id,
      worldContext: task.worldContext,
      contentVersion: task.taskVersion,
      situationText: task.context,
      availableInformation: [task.context],
      constraints: [
        'استهلاك الإصلاح الضروري كامل الميزانية المتاحة الآن',
        'تكلفة السفر للمناسبة العائلية تقارب نصف الميزانية',
        'تأجيل الإصلاح أكثر من شهرين قد يضاعف كلفته',
      ],
      question: task.prompt,
      options: undefined,
    },
    originalText: params.originalText,
    allowedIndicators,
    assistanceStatus: params.assistanceStatus ?? 'none',
    attemptNumber: params.isRepeatAttempt ? 2 : 1,
    isRepeatAttempt: params.isRepeatAttempt ?? false,
    solutionAlreadyKnown: params.solutionAlreadyKnown ?? false,
    language: detectResponseLanguage(params.originalText),
  };
}

/**
 * Builds a complete ReasoningAnalysisInput for a scenario decision justification node (e.g. `prof_01`).
 */
export function buildScenarioDecisionReasoningInput(params: {
  userId: string;
  sessionId: string;
  scenario: Scenario;
  node: ScenarioNode;
  decisionId: string;
  chosenOptionId: string;
  requestedAdditionalInfo: boolean;
  originalText: string;
  responseVersion?: number;
  assistanceStatus?: ReasoningAnalysisInput['assistanceStatus'];
  isRepeatAttempt?: boolean;
  solutionAlreadyKnown?: boolean;
}): ReasoningAnalysisInput {
  const { context, allowedIndicators } = buildScenarioReasoningContext({
    scenario: params.scenario,
    node: params.node,
    chosenOptionId: params.chosenOptionId,
    requestedAdditionalInfo: params.requestedAdditionalInfo,
  });

  return {
    userId: params.userId,
    activityId: `act_${params.scenario.id}_${params.sessionId}`,
    sessionId: params.sessionId,
    responseId: params.decisionId,
    responseVersion: params.responseVersion ?? 1,
    context,
    originalText: params.originalText,
    allowedIndicators,
    assistanceStatus: params.assistanceStatus ?? 'none',
    attemptNumber: params.isRepeatAttempt ? 2 : 1,
    isRepeatAttempt: params.isRepeatAttempt ?? false,
    solutionAlreadyKnown: params.solutionAlreadyKnown ?? false,
    language: detectResponseLanguage(params.originalText),
  };
}

/**
 * Saves the verbatim response locally WITHOUT calling any external AI service.
 * Used when the user opts out of external AI analysis or when offline.
 */
export function savePendingReasoningResponseLocal(params: {
  profile: UserProfile;
  input: ReasoningAnalysisInput;
  externalAiConsentGranted: boolean;
  nowIso?: string;
}): { ok: true; profile: UserProfile; record: ReasoningAnalysisRecord; wasDuplicate: boolean } | { ok: false; error: StorageError } {
  const now = params.nowIso ?? new Date().toISOString();
  const idempotencyKey = computeReasoningIdempotencyKey({
    responseId: params.input.responseId,
    responseVersion: params.input.responseVersion,
    contentVersion: params.input.context.contentVersion,
    analysisPolicyVersion: SEMANTIC_ANALYSIS_POLICY_VERSION,
    rubricVersion: BASELINE_RUBRIC_VERSION,
    originalText: params.input.originalText,
  });

  const store = getProtectedReasoningStore(params.profile);
  const existing = store.records.find((r) => r.idempotencyKey === idempotencyKey);
  if (existing) {
    return { ok: true, profile: params.profile, record: existing, wasDuplicate: true };
  }

  // Mark prior version for the same responseId as SUPERSEDED without deleting it
  const priorRecords = store.records.filter((r) => r.responseId === params.input.responseId);
  const supersedesRecordId = priorRecords.length > 0 ? priorRecords[priorRecords.length - 1].recordId : undefined;

  const updatedPrior = store.records.map((r) =>
    r.responseId === params.input.responseId && r.lifecycleStatus !== 'SUPERSEDED'
      ? { ...r, lifecycleStatus: 'SUPERSEDED' as const, updatedAt: now }
      : r
  );

  const isEmpty = params.input.originalText.trim().length === 0;
  const record: ReasoningAnalysisRecord = {
    recordId: `ran_${idempotencyKey}`,
    idempotencyKey,
    responseId: params.input.responseId,
    responseVersion: params.input.responseVersion,
    activityId: params.input.activityId,
    sessionId: params.input.sessionId,
    sourceKind: params.input.context.sourceKind,
    scenarioId: params.input.context.scenarioId,
    taskId: params.input.context.taskId,
    nodeId: params.input.context.nodeId,
    contentVersion: params.input.context.contentVersion,
    originalText: params.input.originalText,
    externalAiConsentGranted: params.externalAiConsentGranted,
    lifecycleStatus: isEmpty ? 'NOT_REQUESTED' : params.externalAiConsentGranted ? 'PENDING' : 'NOT_REQUESTED',
    evaluationStatus: isEmpty ? 'UNASSESSED' : 'PENDING_ANALYSIS',
    createdAt: now,
    updatedAt: now,
    emittedEvidenceIds: [],
    supersedesRecordId,
  };

  const nextStore: ProtectedReasoningStore = {
    records: [...updatedPrior, record],
  };

  try {
    const saved = persistProfileStrict(
      {
        ...params.profile,
        reasoningAnalyses: nextStore,
      },
      { markActivity: false }
    );
    return { ok: true, profile: saved, record, wasDuplicate: false };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof StorageError
          ? err
          : new StorageError('تعذر حفظ الاستجابة النصية محليًا.', err),
    };
  }
}

/**
 * Applies a validated ReasoningAnalysisResult idempotently to the user profile:
 * - Saves record in `profile.reasoningAnalyses` (outside appendWithCap — BOU-023)
 * - Emits Order 07-compatible `CognitiveEvidence[]` with a SINGLE `sourceGroupKey`
 * - If `baseline_open_ended` (`bl_ag_01`): appends evidence to `profile.baselineAssessment.protectedEvidence`
 *   and updates response reference pointers WITHOUT modifying `writtenResponse` or historical baseline scores!
 * - If `scenario_decision_justification`: appends evidence to `profile.evidenceRecords` (never mutates `cumulativeSkillScores` directly!)
 */
export function applyValidatedReasoningResult(params: {
  profile: UserProfile;
  input: ReasoningAnalysisInput;
  result: ReasoningAnalysisResult;
  externalAiConsentGranted: boolean;
  nowIso?: string;
}): {
  ok: true;
  profile: UserProfile;
  record: ReasoningAnalysisRecord;
  emittedEvidenceCount: number;
  wasDuplicate: boolean;
} | { ok: false; error: StorageError } {
  const now = params.nowIso ?? new Date().toISOString();
  const store = getProtectedReasoningStore(params.profile);

  // Idempotency guard: if this exact idempotencyKey is already VALIDATED, do NOT duplicate evidence!
  const existingValidated = store.records.find(
    (r) => r.idempotencyKey === params.result.idempotencyKey && r.lifecycleStatus === 'VALIDATED'
  );
  if (existingValidated) {
    return {
      ok: true,
      profile: params.profile,
      record: existingValidated,
      emittedEvidenceCount: 0,
      wasDuplicate: true,
    };
  }

  const candidateEvidence = convertValidatedAnalysisToCognitiveEvidence({
    analysisInput: params.input,
    result: params.result,
    observedAtIso: now,
  });

  const existingRecord = store.records.find((r) => r.idempotencyKey === params.result.idempotencyKey);
  const recordId = existingRecord?.recordId ?? `ran_${params.result.idempotencyKey}`;

  const nextRecord: ReasoningAnalysisRecord = {
    recordId,
    idempotencyKey: params.result.idempotencyKey,
    responseId: params.input.responseId,
    responseVersion: params.input.responseVersion,
    activityId: params.input.activityId,
    sessionId: params.input.sessionId,
    sourceKind: params.input.context.sourceKind,
    scenarioId: params.input.context.scenarioId,
    taskId: params.input.context.taskId,
    nodeId: params.input.context.nodeId,
    contentVersion: params.input.context.contentVersion,
    // Always preserve original verbatim text
    originalText: params.input.originalText,
    externalAiConsentGranted: params.externalAiConsentGranted,
    lifecycleStatus: 'VALIDATED',
    evaluationStatus: params.result.evaluationStatus,
    createdAt: existingRecord?.createdAt ?? now,
    updatedAt: now,
    result: params.result,
    emittedEvidenceIds: candidateEvidence.map((e) => e.evidenceId),
    supersedesRecordId: existingRecord?.supersedesRecordId,
  };

  // Mark prior versions for this responseId as SUPERSEDED (history preserved!)
  const updatedRecords = store.records.map((r) =>
    r.responseId === params.input.responseId && r.recordId !== recordId && r.lifecycleStatus !== 'SUPERSEDED'
      ? { ...r, lifecycleStatus: 'SUPERSEDED' as const, updatedAt: now }
      : r
  );
  const nextReasoningStore: ProtectedReasoningStore = {
    records: upsertReasoningRecord(updatedRecords, nextRecord),
  };

  let nextBaseline = params.profile.baselineAssessment;
  let nextGeneralEvidence = params.profile.evidenceRecords ?? [];
  let emittedEvidenceCount = 0;

  if (params.input.context.sourceKind === 'baseline_open_ended' && nextBaseline) {
    const existingIds = new Set(nextBaseline.protectedEvidence.map((e) => e.evidenceId));
    const uniqueNew = candidateEvidence.filter((e) => !existingIds.has(e.evidenceId));
    emittedEvidenceCount = uniqueNew.length;

    const updatedSessions = nextBaseline.sessions.map((s) => {
      if (s.assessmentSessionId !== params.input.sessionId) return s;
      const updatedResponses = s.responses.map((resp) => {
        if (resp.responseId !== params.input.responseId) return resp;
        const mergedEvidenceRefs = Array.from(
          new Set([...resp.evidenceReferences, ...uniqueNew.map((e) => e.evidenceId)])
        );
        const nextIndicatorResults = { ...resp.indicatorResults };
        for (const ia of params.result.indicatorAssessments) {
          if (ia.isEvidenceEligible && ia.performanceLevel !== 'NOT_ASSESSED') {
            nextIndicatorResults[ia.indicatorId] = ia.performanceLevel;
          }
        }
        const hasAnyEligible = params.result.indicatorAssessments.some((ia) => ia.isEvidenceEligible);
        return {
          ...resp,
          assessmentStatus: hasAnyEligible ? ('ASSESSED' as const) : resp.assessmentStatus,
          evidenceReferences: mergedEvidenceRefs,
          indicatorResults: nextIndicatorResults,
          // Keep original writtenResponse untouched — only link analysis ref!
          semanticAnalysisRefId: nextRecord.recordId,
          semanticAnalysisUpdatedAt: now,
        };
      });

      const pendingRemaining = updatedResponses.filter(
        (r) => r.assessmentStatus === 'PENDING_ASSESSMENT'
      ).length;
      const assessedCount = updatedResponses.filter(
        (r) => r.assessmentStatus === 'ASSESSED'
      ).length;

      return {
        ...s,
        updatedAt: now,
        responses: updatedResponses,
        coverageSummary: {
          ...s.coverageSummary,
          completedTasksCount: assessedCount,
          pendingAssessmentTasksCount: pendingRemaining,
        },
      };
    });

    nextBaseline = {
      ...nextBaseline,
      sessions: updatedSessions,
      protectedEvidence: [...nextBaseline.protectedEvidence, ...uniqueNew],
    };
  } else {
    const existingIds = new Set(nextGeneralEvidence.map((e) => e.evidenceId));
    const uniqueNew = candidateEvidence.filter((e) => !existingIds.has(e.evidenceId));
    emittedEvidenceCount = uniqueNew.length;
    // Append cleanly without silently overwriting or mutating cumulativeSkillScores directly
    nextGeneralEvidence = [...nextGeneralEvidence, ...uniqueNew];
  }

  try {
    const saved = persistProfileStrict(
      {
        ...params.profile,
        reasoningAnalyses: nextReasoningStore,
        baselineAssessment: nextBaseline,
        evidenceRecords: nextGeneralEvidence,
      },
      { markActivity: false }
    );
    return {
      ok: true,
      profile: saved,
      record: nextRecord,
      emittedEvidenceCount,
      wasDuplicate: false,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof StorageError
          ? err
          : new StorageError('تعذر حفظ نتيجة التحليل الدلالي محليًا.', err),
    };
  }
}

/**
 * Records a failed/retryable analysis attempt while preserving the user's original text.
 * Never fabricates a fallback cognitive score or uses keyword matching!
 */
export function markReasoningAnalysisFailed(params: {
  profile: UserProfile;
  input: ReasoningAnalysisInput;
  errorMessage: string;
  retryable: boolean;
  externalAiConsentGranted: boolean;
  nowIso?: string;
}): { ok: true; profile: UserProfile; record: ReasoningAnalysisRecord } | { ok: false; error: StorageError } {
  const savedLocal = savePendingReasoningResponseLocal({
    profile: params.profile,
    input: params.input,
    externalAiConsentGranted: params.externalAiConsentGranted,
    nowIso: params.nowIso,
  });
  if (!savedLocal.ok) return savedLocal;

  const now = params.nowIso ?? new Date().toISOString();
  const failedRecord: ReasoningAnalysisRecord = {
    ...savedLocal.record,
    lifecycleStatus: params.retryable ? 'RETRYABLE' : 'FAILED',
    evaluationStatus: 'ANALYSIS_FAILED',
    lastErrorMessage: params.errorMessage,
    isRetryable: params.retryable,
    updatedAt: now,
  };

  const store = getProtectedReasoningStore(savedLocal.profile);
  const nextStore: ProtectedReasoningStore = {
    records: upsertReasoningRecord(store.records, failedRecord),
  };

  try {
    const persisted = persistProfileStrict(
      {
        ...savedLocal.profile,
        reasoningAnalyses: nextStore,
      },
      { markActivity: false }
    );
    return { ok: true, profile: persisted, record: failedRecord };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof StorageError
          ? err
          : new StorageError('تعذر تحديث حالة التحليل محليًا.', err),
    };
  }
}

/**
 * Explicit user-initiated call to POST /api/reasoning/analyze.
 * NEVER invoked on keystrokes (Order 08 Section 32).
 * NEVER masks server errors with heuristic/keyword fallback scores!
 */
export async function requestSemanticReasoningAnalysis(params: {
  profile: UserProfile;
  input: ReasoningAnalysisInput;
  externalAiConsentGranted: boolean;
  signal?: AbortSignal;
}): Promise<{
  profile: UserProfile;
  record: ReasoningAnalysisRecord;
  wasDuplicate: boolean;
  fallbackFeedback?: ReturnType<typeof buildUnassessedReasoningFallbackFeedback>;
}> {
  // 1. Always protect the user's original verbatim response first
  const localSave = savePendingReasoningResponseLocal({
    profile: params.profile,
    input: params.input,
    externalAiConsentGranted: params.externalAiConsentGranted,
  });
  if (!localSave.ok) {
    throw localSave.error;
  }

  let currentProfile = localSave.profile;
  const savedRecord = localSave.record;

  // Empty response -> no API call wasted
  if (!params.input.originalText.trim()) {
    return {
      profile: currentProfile,
      record: savedRecord,
      wasDuplicate: localSave.wasDuplicate,
      fallbackFeedback: buildUnassessedReasoningFallbackFeedback('empty_response'),
    };
  }

  // User declined external AI -> honor opt-out cleanly without calling API
  if (!params.externalAiConsentGranted) {
    return {
      profile: currentProfile,
      record: savedRecord,
      wasDuplicate: localSave.wasDuplicate,
      fallbackFeedback: buildUnassessedReasoningFallbackFeedback('user_opted_out'),
    };
  }

  // Idempotency: reuse already-validated analysis for the exact same text & policy version
  if (savedRecord.lifecycleStatus === 'VALIDATED' && savedRecord.result) {
    return {
      profile: currentProfile,
      record: savedRecord,
      wasDuplicate: true,
    };
  }

  // 2. Build strictly minimized payload (zero PII, zero profile history)
  const minimizedPayload = buildMinimizedReasoningPayload(params.input);

  const endpoint = resolveApiUrl('/api/reasoning/analyze');
  if (!endpoint) {
    const failed = markReasoningAnalysisFailed({
      profile: currentProfile,
      input: params.input,
      errorMessage:
        'خدمة التحليل الدلالي عبر الخادم غير مرتبطة بهذه النسخة المحلية بعد (لم يُضبط VITE_API_BASE_URL). حُفظت استجابتك محليًا ويمكنك متابعة التدريب.',
      retryable: false,
      externalAiConsentGranted: true,
    });
    return {
      profile: failed.ok ? failed.profile : currentProfile,
      record: failed.ok ? failed.record : savedRecord,
      wasDuplicate: false,
      fallbackFeedback: buildUnassessedReasoningFallbackFeedback('provider_unavailable'),
    };
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(minimizedPayload),
      signal: params.signal,
    });
  } catch (err: unknown) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    const msg = isAbort
      ? 'تم إلغاء طلب التحليل الدلالي. حُفظت استجابتك محليًا ويمكنك المحاولة لاحقًا.'
      : 'تعذر الاتصال بخدمة التحليل الدلالي حاليًا. حُفظت استجابتك محليًا ويمكنك متابعة التدريب.';
    const failed = markReasoningAnalysisFailed({
      profile: currentProfile,
      input: params.input,
      errorMessage: msg,
      retryable: true,
      externalAiConsentGranted: true,
    });
    return {
      profile: failed.ok ? failed.profile : currentProfile,
      record: failed.ok ? failed.record : savedRecord,
      wasDuplicate: false,
      fallbackFeedback: buildUnassessedReasoningFallbackFeedback('provider_unavailable'),
    };
  }

  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
    const msg =
      errBody.error ||
      'تعذر إتمام التحليل الدلالي الآن. حُفظت استجابتك ويمكنك متابعة التدريب أو إعادة المحاولة.';
    const retryable = errBody.retryable ?? (response.status >= 500 || response.status === 429);
    const failed = markReasoningAnalysisFailed({
      profile: currentProfile,
      input: params.input,
      errorMessage: msg,
      retryable,
      externalAiConsentGranted: true,
    });
    return {
      profile: failed.ok ? failed.profile : currentProfile,
      record: failed.ok ? failed.record : savedRecord,
      wasDuplicate: false,
      fallbackFeedback: buildUnassessedReasoningFallbackFeedback('provider_unavailable'),
    };
  }

  const data = (await response.json()) as ReasoningAnalyzeResponse;
  const applied = applyValidatedReasoningResult({
    profile: currentProfile,
    input: params.input,
    result: data.result,
    externalAiConsentGranted: true,
  });

  if (!applied.ok) {
    throw applied.error;
  }

  currentProfile = applied.profile;
  return {
    profile: currentProfile,
    record: applied.record,
    wasDuplicate: applied.wasDuplicate,
  };
}
