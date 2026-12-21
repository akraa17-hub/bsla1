import {
  API_LIMITS,
  DIFFICULTY_LEVELS,
  VALID_PATTERNS,
  VALID_SKILLS,
  VALID_WORLDS,
} from '../src/core/constants';
import type {
  ScenarioGenerationMode,
  ScenarioGenerationRequest,
} from '../src/core/apiContracts';
import {
  COGNITIVE_INDICATOR_REGISTRY,
  type CognitiveIndicatorId,
} from '../src/core/cognitiveIndicators';
import type {
  MinimizedReasoningApiPayload,
  ReasoningTaskOptionSummary,
} from '../src/core/reasoningAnalysisModel';
import type {
  CognitiveSkillId,
  DifficultyLevel,
  ThinkingPatternType,
  WorldId,
} from '../src/core/types';

export interface ApiGuardConfig {
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  dailyCap: number;
  requestTimeoutMs: number;
  maxTrackedClients: number;
}

export function resolveApiGuardConfig(env: NodeJS.ProcessEnv = process.env): ApiGuardConfig {
  const toPositiveInt = (raw: string | undefined, fallback: number): number => {
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  };

  return {
    rateLimitWindowMs: toPositiveInt(env.AI_RATE_LIMIT_WINDOW_MS, 60_000),
    rateLimitMaxRequests: toPositiveInt(env.AI_RATE_LIMIT_MAX, 12),
    dailyCap: toPositiveInt(env.AI_DAILY_CAP, 120),
    requestTimeoutMs: toPositiveInt(env.AI_REQUEST_TIMEOUT_MS, 25_000),
    maxTrackedClients: 1_000,
  };
}

const ALLOWED_REQUEST_FIELDS = new Set<string>([
  'mode',
  'worldId',
  'difficulty',
  'weakestSkills',
  'dominantPattern',
  'dominantPatternTitle',
  'calibrationReason',
  'behavioralTelemetryBrief',
  'dilemmaDescription',
  'stakeholdersInvolved',
  'coreFearOrConstraint',
]);

function stripControlChars(input: string): string {
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}

function readOptionalBoundedString(
  obj: Record<string, unknown>,
  field: string,
  maxLength: number
): { ok: true; value: string | undefined } | { ok: false; error: string } {
  const raw = obj[field];
  if (raw === undefined || raw === null) {
    return { ok: true, value: undefined };
  }
  if (typeof raw !== 'string') {
    return { ok: false, error: `الحقل (${field}) يجب أن يكون نصًا.` };
  }
  const cleaned = stripControlChars(raw);
  if (cleaned.length > maxLength) {
    return {
      ok: false,
      error: `الحقل (${field}) يتجاوز الحد المسموح (${maxLength} حرفًا).`,
    };
  }
  return { ok: true, value: cleaned };
}

export type ValidationOutcome =
  | { ok: true; data: ScenarioGenerationRequest }
  | { ok: false; error: string; field?: string };

export function validateGenerationRequestBody(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'جسم الطلب غير صالح؛ يجب إرسال كائن JSON.' };
  }

  const record = body as Record<string, unknown>;

  // Reject unexpected top-level fields explicitly (allowlist contract)
  for (const key of Object.keys(record)) {
    if (!ALLOWED_REQUEST_FIELDS.has(key)) {
      return {
        ok: false,
        field: key,
        error: `حقل غير معتمد في الطلب: (${key}).`,
      };
    }
  }

  const modeRaw = record.mode ?? 'adaptive_ai';
  if (modeRaw !== 'adaptive_ai' && modeRaw !== 'real_life_dilemma') {
    return { ok: false, field: 'mode', error: 'قيمة mode غير معتمدة.' };
  }
  const mode: ScenarioGenerationMode = modeRaw;

  const worldRaw = record.worldId ?? 'professional';
  if (typeof worldRaw !== 'string' || !VALID_WORLDS.includes(worldRaw as WorldId)) {
    return { ok: false, field: 'worldId', error: 'قيمة worldId غير معتمدة.' };
  }
  const worldId = worldRaw as WorldId;

  const diffRaw = record.difficulty ?? 3;
  if (
    typeof diffRaw !== 'number' ||
    !Number.isInteger(diffRaw) ||
    !DIFFICULTY_LEVELS.includes(diffRaw as DifficultyLevel)
  ) {
    return {
      ok: false,
      field: 'difficulty',
      error: 'قيمة difficulty يجب أن تكون عددًا صحيحًا بين 1 و5.',
    };
  }
  const difficulty = diffRaw as DifficultyLevel;

  const patternRaw = record.dominantPattern ?? 'rushed_closure';
  if (
    typeof patternRaw !== 'string' ||
    !VALID_PATTERNS.includes(patternRaw as ThinkingPatternType)
  ) {
    return {
      ok: false,
      field: 'dominantPattern',
      error: 'قيمة dominantPattern غير معتمدة.',
    };
  }
  const dominantPattern = patternRaw as ThinkingPatternType;

  let weakestSkills: CognitiveSkillId[] = ['consequence_foresight', 'alternative_generation'];
  if (record.weakestSkills !== undefined) {
    if (!Array.isArray(record.weakestSkills)) {
      return {
        ok: false,
        field: 'weakestSkills',
        error: 'قيمة weakestSkills يجب أن تكون مصفوفة.',
      };
    }
    if (record.weakestSkills.length > API_LIMITS.MAX_WEAKEST_SKILLS) {
      return {
        ok: false,
        field: 'weakestSkills',
        error: `لا يمكن تمرير أكثر من ${API_LIMITS.MAX_WEAKEST_SKILLS} مهارات.`,
      };
    }
    const invalidSkill = record.weakestSkills.find(
      (s) => typeof s !== 'string' || !VALID_SKILLS.includes(s as CognitiveSkillId)
    );
    if (invalidSkill !== undefined) {
      return {
        ok: false,
        field: 'weakestSkills',
        error: 'تتضمن weakestSkills مهارة غير معتمدة.',
      };
    }
    if (record.weakestSkills.length > 0) {
      weakestSkills = record.weakestSkills as CognitiveSkillId[];
    }
  }

  const dominantPatternTitle = readOptionalBoundedString(
    record,
    'dominantPatternTitle',
    API_LIMITS.MAX_PATTERN_TITLE_LENGTH
  );
  if (!dominantPatternTitle.ok) {
    return { ok: false, field: 'dominantPatternTitle', error: dominantPatternTitle.error };
  }

  const calibrationReason = readOptionalBoundedString(
    record,
    'calibrationReason',
    API_LIMITS.MAX_CALIBRATION_REASON_LENGTH
  );
  if (!calibrationReason.ok) {
    return { ok: false, field: 'calibrationReason', error: calibrationReason.error };
  }

  const behavioralTelemetryBrief = readOptionalBoundedString(
    record,
    'behavioralTelemetryBrief',
    API_LIMITS.MAX_TELEMETRY_BRIEF_LENGTH
  );
  if (!behavioralTelemetryBrief.ok) {
    return {
      ok: false,
      field: 'behavioralTelemetryBrief',
      error: behavioralTelemetryBrief.error,
    };
  }

  const dilemmaDescription = readOptionalBoundedString(
    record,
    'dilemmaDescription',
    API_LIMITS.MAX_DILEMMA_LENGTH
  );
  if (!dilemmaDescription.ok) {
    return { ok: false, field: 'dilemmaDescription', error: dilemmaDescription.error };
  }

  if (
    mode === 'real_life_dilemma' &&
    (!dilemmaDescription.value ||
      dilemmaDescription.value.length < API_LIMITS.MIN_DILEMMA_LENGTH)
  ) {
    return {
      ok: false,
      field: 'dilemmaDescription',
      error: `وصف المعضلة الواقعية يجب أن لا يقل عن ${API_LIMITS.MIN_DILEMMA_LENGTH} حرفًا.`,
    };
  }

  const stakeholdersInvolved = readOptionalBoundedString(
    record,
    'stakeholdersInvolved',
    API_LIMITS.MAX_STAKEHOLDERS_LENGTH
  );
  if (!stakeholdersInvolved.ok) {
    return { ok: false, field: 'stakeholdersInvolved', error: stakeholdersInvolved.error };
  }

  const coreFearOrConstraint = readOptionalBoundedString(
    record,
    'coreFearOrConstraint',
    API_LIMITS.MAX_FEAR_LENGTH
  );
  if (!coreFearOrConstraint.ok) {
    return { ok: false, field: 'coreFearOrConstraint', error: coreFearOrConstraint.error };
  }

  return {
    ok: true,
    data: {
      mode,
      worldId,
      difficulty,
      weakestSkills,
      dominantPattern,
      dominantPatternTitle: dominantPatternTitle.value,
      calibrationReason: calibrationReason.value,
      behavioralTelemetryBrief: behavioralTelemetryBrief.value,
      dilemmaDescription: dilemmaDescription.value,
      stakeholdersInvolved: stakeholdersInvolved.value,
      coreFearOrConstraint: coreFearOrConstraint.value,
    },
  };
}

export interface RateCheckResult {
  allowed: boolean;
  reason?: 'rate_limit' | 'daily_cap';
  retryAfterSeconds?: number;
  remainingInWindow: number;
  dailyUsed: number;
}

/**
 * In-memory sliding-window rate limiter + server-wide daily consumption cap.
 * NOTE: Not a replacement for user authentication in multi-user production deployments.
 */
export function createGenerationQuotaGuard(config: ApiGuardConfig) {
  const clientHits = new Map<string, number[]>();
  let currentDay = new Date().toISOString().slice(0, 10);
  let dailyCount = 0;

  return {
    checkAndConsume(clientKey: string, nowMs = Date.now()): RateCheckResult {
      const today = new Date(nowMs).toISOString().slice(0, 10);
      if (today !== currentDay) {
        currentDay = today;
        dailyCount = 0;
      }

      if (dailyCount >= config.dailyCap) {
        return {
          allowed: false,
          reason: 'daily_cap',
          retryAfterSeconds: 3600,
          remainingInWindow: 0,
          dailyUsed: dailyCount,
        };
      }

      const cutoff = nowMs - config.rateLimitWindowMs;
      const existing = (clientHits.get(clientKey) || []).filter((ts) => ts > cutoff);

      if (existing.length >= config.rateLimitMaxRequests) {
        const oldest = existing[0] ?? nowMs;
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + config.rateLimitWindowMs - nowMs) / 1000)
        );
        clientHits.set(clientKey, existing);
        return {
          allowed: false,
          reason: 'rate_limit',
          retryAfterSeconds,
          remainingInWindow: 0,
          dailyUsed: dailyCount,
        };
      }

      if (clientHits.size >= config.maxTrackedClients && !clientHits.has(clientKey)) {
        const firstKey = clientHits.keys().next().value;
        if (firstKey !== undefined) clientHits.delete(firstKey);
      }

      existing.push(nowMs);
      clientHits.set(clientKey, existing);
      dailyCount += 1;

      return {
        allowed: true,
        remainingInWindow: config.rateLimitMaxRequests - existing.length,
        dailyUsed: dailyCount,
      };
    },
    reset() {
      clientHits.clear();
      dailyCount = 0;
    },
  };
}

export function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('REQUEST_TIMEOUT'));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * Logs operational API telemetry without persisting user dilemma text,
 * stakeholders, stack traces, or API credentials.
 */
export function logSafeApiEvent(event: {
  action: string;
  status: number;
  durationMs?: number;
  mode?: string;
  worldId?: string;
  reason?: string;
}): void {
  const safePayload = {
    ts: new Date().toISOString(),
    action: event.action,
    status: event.status,
    ...(event.durationMs !== undefined ? { durationMs: event.durationMs } : {}),
    ...(event.mode ? { mode: event.mode } : {}),
    ...(event.worldId ? { worldId: event.worldId } : {}),
    ...(event.reason ? { reason: event.reason } : {}),
  };
  console.info('[BOUSALAH API]', JSON.stringify(safePayload));
}

const ALLOWED_REASONING_FIELDS = new Set<string>([
  'responseId',
  'responseVersion',
  'contentVersion',
  'sourceKind',
  'situationText',
  'availableInformation',
  'constraints',
  'question',
  'options',
  'chosenOptionId',
  'chosenOptionLabel',
  'originalText',
  'allowedIndicatorIds',
  'assistanceStatus',
  'isRepeatAttempt',
  'solutionAlreadyKnown',
  'language',
  'policyVersion',
  'promptVersion',
  'schemaVersion',
]);

const VALID_SOURCE_KINDS = new Set([
  'baseline_open_ended',
  'scenario_decision_justification',
  'historical_reanalysis',
]);

const VALID_ASSISTANCE_STATUSES = new Set([
  'none',
  'hint_used',
  'direct_help',
  'solution_revealed',
  'clarification_only',
]);

export type ReasoningValidationOutcome =
  | { ok: true; data: MinimizedReasoningApiPayload }
  | { ok: false; error: string; field?: string };

function readRequiredBoundedString(
  obj: Record<string, unknown>,
  field: string,
  minLength: number,
  maxLength: number
): { ok: true; value: string } | { ok: false; error: string } {
  const raw = obj[field];
  if (typeof raw !== 'string') {
    return { ok: false, error: `الحقل (${field}) يجب أن يكون نصًا.` };
  }
  const cleaned = stripControlChars(raw);
  if (cleaned.length < minLength) {
    return { ok: false, error: `الحقل (${field}) أقصر من الحد الأدنى (${minLength}).` };
  }
  if (cleaned.length > maxLength) {
    return { ok: false, error: `الحقل (${field}) يتجاوز الحد المسموح (${maxLength} حرفًا).` };
  }
  return { ok: true, value: cleaned };
}

function readBoundedStringArray(
  obj: Record<string, unknown>,
  field: string,
  maxItems: number,
  maxItemLength: number
): { ok: true; value: string[] } | { ok: false; error: string } {
  const raw = obj[field];
  if (!Array.isArray(raw)) {
    return { ok: false, error: `الحقل (${field}) يجب أن يكون مصفوفة نصوص.` };
  }
  if (raw.length > maxItems) {
    return { ok: false, error: `الحقل (${field}) يتجاوز الحد الأقصى للعناصر (${maxItems}).` };
  }
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      return { ok: false, error: `جميع عناصر (${field}) يجب أن تكون نصوصًا.` };
    }
    const cleaned = stripControlChars(item);
    if (cleaned.length > maxItemLength) {
      return { ok: false, error: `أحد عناصر (${field}) يتجاوز الحد المسموح (${maxItemLength} حرفًا).` };
    }
    if (cleaned.length > 0) out.push(cleaned);
  }
  return { ok: true, value: out };
}

/**
 * Strict allowlist validation for POST /api/reasoning/analyze (Order 08 Sections 31 & 33).
 * Explicitly rejects unexpected fields (including userId, email, name, full profile/history).
 */
export function validateReasoningRequestBody(body: unknown): ReasoningValidationOutcome {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'جسم الطلب غير صالح؛ يجب إرسال كائن JSON.' };
  }

  const record = body as Record<string, unknown>;

  for (const key of Object.keys(record)) {
    if (!ALLOWED_REASONING_FIELDS.has(key)) {
      return {
        ok: false,
        field: key,
        error: `حقل غير معتمد أو بيانات شخصية غير مسموح بإرسالها: (${key}).`,
      };
    }
  }

  const responseId = readRequiredBoundedString(record, 'responseId', 1, 160);
  if (!responseId.ok) return { ok: false, field: 'responseId', error: responseId.error };

  const responseVersion = record.responseVersion;
  if (typeof responseVersion !== 'number' || !Number.isInteger(responseVersion) || responseVersion < 1 || responseVersion > 1000) {
    return { ok: false, field: 'responseVersion', error: 'قيمة responseVersion غير صالحة.' };
  }

  const contentVersion = readRequiredBoundedString(record, 'contentVersion', 1, 64);
  if (!contentVersion.ok) return { ok: false, field: 'contentVersion', error: contentVersion.error };

  const sourceKindRaw = record.sourceKind;
  if (typeof sourceKindRaw !== 'string' || !VALID_SOURCE_KINDS.has(sourceKindRaw)) {
    return { ok: false, field: 'sourceKind', error: 'قيمة sourceKind غير معتمدة.' };
  }

  const situationText = readRequiredBoundedString(record, 'situationText', 1, API_LIMITS.MAX_REASONING_CONTEXT_LENGTH);
  if (!situationText.ok) return { ok: false, field: 'situationText', error: situationText.error };

  const question = readRequiredBoundedString(record, 'question', 1, API_LIMITS.MAX_REASONING_ITEM_LENGTH);
  if (!question.ok) return { ok: false, field: 'question', error: question.error };

  // Preserve originalText verbatim (only strip dangerous null/control chars, keep newlines/spaces intact!)
  if (typeof record.originalText !== 'string') {
    return { ok: false, field: 'originalText', error: 'الحقل (originalText) يجب أن يكون نصًا.' };
  }
  const originalTextCleaned = record.originalText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  if (originalTextCleaned.trim().length < API_LIMITS.MIN_REASONING_TEXT_LENGTH) {
    return { ok: false, field: 'originalText', error: 'النص الأصلي فارغ؛ لا حاجة لإرساله للتحليل.' };
  }
  if (originalTextCleaned.length > API_LIMITS.MAX_REASONING_TEXT_LENGTH) {
    return {
      ok: false,
      field: 'originalText',
      error: `يتجاوز نص التبرير الحد المسموح (${API_LIMITS.MAX_REASONING_TEXT_LENGTH} حرفًا).`,
    };
  }

  const availableInformation = readBoundedStringArray(
    record,
    'availableInformation',
    API_LIMITS.MAX_REASONING_ARRAY_ITEMS,
    API_LIMITS.MAX_REASONING_ITEM_LENGTH
  );
  if (!availableInformation.ok) return { ok: false, field: 'availableInformation', error: availableInformation.error };

  const constraints = readBoundedStringArray(
    record,
    'constraints',
    API_LIMITS.MAX_REASONING_ARRAY_ITEMS,
    API_LIMITS.MAX_REASONING_ITEM_LENGTH
  );
  if (!constraints.ok) return { ok: false, field: 'constraints', error: constraints.error };

  if (!Array.isArray(record.allowedIndicatorIds) || record.allowedIndicatorIds.length === 0) {
    return { ok: false, field: 'allowedIndicatorIds', error: 'يجب تحديد مؤشر واحد على الأقل ضمن allowedIndicatorIds.' };
  }
  if (record.allowedIndicatorIds.length > API_LIMITS.MAX_REASONING_ALLOWED_INDICATORS) {
    return {
      ok: false,
      field: 'allowedIndicatorIds',
      error: `لا يمكن طلب تحليل أكثر من ${API_LIMITS.MAX_REASONING_ALLOWED_INDICATORS} مؤشرات في استجابة واحدة.`,
    };
  }
  const allowedIndicatorIds: CognitiveIndicatorId[] = [];
  for (const ind of record.allowedIndicatorIds) {
    if (typeof ind !== 'string' || !(ind in COGNITIVE_INDICATOR_REGISTRY)) {
      return { ok: false, field: 'allowedIndicatorIds', error: 'تتضمن allowedIndicatorIds معرف مؤشر غير معروف.' };
    }
    if (!allowedIndicatorIds.includes(ind as CognitiveIndicatorId)) {
      allowedIndicatorIds.push(ind as CognitiveIndicatorId);
    }
  }

  let options: ReasoningTaskOptionSummary[] | undefined;
  if (record.options !== undefined) {
    if (!Array.isArray(record.options) || record.options.length > 8) {
      return { ok: false, field: 'options', error: 'قائمة options غير صالحة.' };
    }
    options = [];
    for (const o of record.options) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) {
        return { ok: false, field: 'options', error: 'عنصر غير صالح في options.' };
      }
      const optObj = o as Record<string, unknown>;
      const idCheck = readRequiredBoundedString(optObj, 'id', 1, 100);
      const labelCheck = readRequiredBoundedString(optObj, 'label', 1, API_LIMITS.MAX_REASONING_ITEM_LENGTH);
      if (!idCheck.ok || !labelCheck.ok) {
        return { ok: false, field: 'options', error: 'تفاصيل الخيار غير صالحة.' };
      }
      options.push({ id: idCheck.value, label: labelCheck.value });
    }
  }

  const chosenOptionId = readOptionalBoundedString(record, 'chosenOptionId', 100);
  if (!chosenOptionId.ok) return { ok: false, field: 'chosenOptionId', error: chosenOptionId.error };

  const chosenOptionLabel = readOptionalBoundedString(record, 'chosenOptionLabel', API_LIMITS.MAX_REASONING_ITEM_LENGTH);
  if (!chosenOptionLabel.ok) return { ok: false, field: 'chosenOptionLabel', error: chosenOptionLabel.error };

  const assistanceStatus = record.assistanceStatus;
  if (typeof assistanceStatus !== 'string' || !VALID_ASSISTANCE_STATUSES.has(assistanceStatus)) {
    return { ok: false, field: 'assistanceStatus', error: 'قيمة assistanceStatus غير معتمدة.' };
  }

  if (typeof record.isRepeatAttempt !== 'boolean' || typeof record.solutionAlreadyKnown !== 'boolean') {
    return { ok: false, field: 'flags', error: 'الحقول isRepeatAttempt و solutionAlreadyKnown يجب أن تكون منطقية.' };
  }

  const language = record.language;
  if (language !== 'ar' && language !== 'ar-en-mixed') {
    return { ok: false, field: 'language', error: 'قيمة language غير معتمدة.' };
  }

  const policyVersion = readRequiredBoundedString(record, 'policyVersion', 1, 32);
  const promptVersion = readRequiredBoundedString(record, 'promptVersion', 1, 32);
  const schemaVersion = readRequiredBoundedString(record, 'schemaVersion', 1, 32);
  if (!policyVersion.ok || !promptVersion.ok || !schemaVersion.ok) {
    return { ok: false, field: 'versions', error: 'إصدارات السياسة أو التعليمات أو المخطط غير صالحة.' };
  }

  return {
    ok: true,
    data: {
      responseId: responseId.value,
      responseVersion,
      contentVersion: contentVersion.value,
      sourceKind: sourceKindRaw as MinimizedReasoningApiPayload['sourceKind'],
      situationText: situationText.value,
      availableInformation: availableInformation.value,
      constraints: constraints.value,
      question: question.value,
      options,
      chosenOptionId: chosenOptionId.value,
      chosenOptionLabel: chosenOptionLabel.value,
      originalText: originalTextCleaned,
      allowedIndicatorIds,
      assistanceStatus: assistanceStatus as MinimizedReasoningApiPayload['assistanceStatus'],
      isRepeatAttempt: record.isRepeatAttempt,
      solutionAlreadyKnown: record.solutionAlreadyKnown,
      language,
      policyVersion: policyVersion.value,
      promptVersion: promptVersion.value,
      schemaVersion: schemaVersion.value,
    },
  };
}
