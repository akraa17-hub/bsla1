/**
 * Independent Semantic Reasoning Provider Interface & Gemini Server Implementation (Order 08).
 *
 * Uses the modern @google/genai Interactions API (`ai.interactions.create`) with:
 * - model: 'gemini-helium' (no paid key required)
 * - store: false (no server-side retention of user text)
 * - top-level system_instruction + structured JSON response_format
 * - User-Agent: 'aistudio-build'
 *
 * NEVER masks missing keys or upstream errors with simulated/heuristic outputs.
 * Provider implementations are completely replaceable without altering policy or validation.
 */

import { GoogleGenAI } from '@google/genai';
import {
  REASONING_OUTPUT_SCHEMA_VERSION,
  REASONING_PROMPT_VERSION,
  SEMANTIC_ANALYSIS_POLICY_VERSION,
} from '../src/core/constants';
import { sanitizeErrorMessage } from '../src/core/errors';
import type {
  IndicatorOpportunitySlot,
  MinimizedReasoningApiPayload,
  SemanticAnalysisPolicy,
} from '../src/core/reasoningAnalysisModel';
import {
  DEFAULT_SEMANTIC_ANALYSIS_POLICY,
  REASONING_OUTPUT_JSON_SCHEMA,
  buildSemanticReasoningSystemInstruction,
  buildSemanticReasoningUserPrompt,
} from '../src/engines/semanticReasoningEngine';

export interface ProviderAnalysisRequest {
  payload: MinimizedReasoningApiPayload;
  allowedSlots: readonly IndicatorOpportunitySlot[];
  policy?: SemanticAnalysisPolicy;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface ProviderAnalysisResponse {
  rawJson: unknown;
  providerId: string;
  providerKind: 'gemini_server' | 'mock_test_provider';
  modelVersion: string | null;
  promptVersion: string;
  policyVersion: string;
  outputSchemaVersion: string;
  durationMs: number;
  /** True only when cancellation was confirmed by provider/transport layer. */
  cancellationConfirmed?: boolean;
}

export class SemanticProviderError extends Error {
  readonly code:
    | 'API_KEY_MISSING'
    | 'UPSTREAM_ERROR'
    | 'RATE_LIMITED'
    | 'TIMEOUT'
    | 'CANCELLED'
    | 'INVALID_RESPONSE_JSON'
    | 'EMPTY_OUTPUT';
  readonly statusCode: number;
  readonly retryable: boolean;

  constructor(
    code: SemanticProviderError['code'],
    message: string,
    statusCode: number,
    retryable: boolean
  ) {
    super(message);
    this.name = 'SemanticProviderError';
    this.code = code;
    this.statusCode = statusCode;
    this.retryable = retryable;
  }
}

/** Provider-agnostic interface so Gemini can be tested/swapped without altering core logic. */
export interface SemanticAnalysisProvider {
  readonly providerId: string;
  readonly providerKind: 'gemini_server' | 'mock_test_provider';
  readonly modelVersion: string | null;
  analyze(request: ProviderAnalysisRequest): Promise<ProviderAnalysisResponse>;
}

const DEFAULT_REASONING_MODEL = 'gemini-helium';

function raceWithTimeoutAndAbort<T>(
  promise: Promise<T>,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      clearTimeout(timer);
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(
        new SemanticProviderError(
          'CANCELLED',
          'تم إلغاء طلب التحليل الدلالي.',
          499,
          true
        )
      );
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(
        new SemanticProviderError(
          'TIMEOUT',
          'انتهت مهلة انتظار مزود التحليل الدلالي. لا يوقف انتهاء المهلة تكلفة الطلب تلقائيًا ما لم يؤكد المزود الإلغاء.',
          504,
          true
        )
      );
    }, timeoutMs);

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    promise.then(
      (value) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(value);
      },
      (err) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      }
    );
  });
}

export class GeminiSemanticAnalysisProvider implements SemanticAnalysisProvider {
  readonly providerId = 'gemini_interactions_api';
  readonly providerKind = 'gemini_server' as const;
  readonly modelVersion: string;
  private readonly apiKeyProvider: () => string | undefined;

  constructor(options?: { model?: string; apiKeyProvider?: () => string | undefined }) {
    this.modelVersion = options?.model ?? DEFAULT_REASONING_MODEL;
    this.apiKeyProvider = options?.apiKeyProvider ?? (() => process.env.GEMINI_API_KEY);
  }

  async analyze(request: ProviderAnalysisRequest): Promise<ProviderAnalysisResponse> {
    const apiKey = this.apiKeyProvider();
    if (!apiKey || !apiKey.trim()) {
      throw new SemanticProviderError(
        'API_KEY_MISSING',
        'خدمة التحليل الدلالي الخارجي غير مهيأة حاليًا (مفتاح الخدمة غير مضبوط). حُفظت استجابتك محليًا ويمكنك متابعة التدريب.',
        503,
        false
      );
    }

    const policy = request.policy ?? DEFAULT_SEMANTIC_ANALYSIS_POLICY;
    const timeoutMs = request.timeoutMs ?? 25_000;
    const startedAt = Date.now();

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = buildSemanticReasoningSystemInstruction(policy);
    const userPrompt = buildSemanticReasoningUserPrompt(request.payload, request.allowedSlots);

    let interactionText: string | undefined;
    try {
      const interaction = await raceWithTimeoutAndAbort(
        ai.interactions.create({
          model: this.modelVersion,
          system_instruction: systemInstruction,
          input: userPrompt,
          store: false,
          generation_config: {
            thinking_level: 'low',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: REASONING_OUTPUT_JSON_SCHEMA as unknown as Record<string, unknown>,
          },
        }),
        timeoutMs,
        request.signal
      );

      interactionText = interaction.output_text?.trim();
    } catch (err: unknown) {
      if (err instanceof SemanticProviderError) throw err;
      const safeMsg = sanitizeErrorMessage(err instanceof Error ? err.message : String(err));
      if (safeMsg.includes('429') || safeMsg.includes('RESOURCE_EXHAUSTED')) {
        throw new SemanticProviderError(
          'RATE_LIMITED',
          'بلغ مزود التحليل الدلالي حد الاستخدام المؤقت. حُفظت استجابتك ويمكنك إعادة المحاولة لاحقًا.',
          429,
          true
        );
      }
      throw new SemanticProviderError(
        'UPSTREAM_ERROR',
        'تعذر إتمام الاتصال بمزود التحليل الدلالي حاليًا. حُفظت استجابتك ويمكنك متابعة التدريب أو إعادة المحاولة.',
        502,
        true
      );
    }

    if (!interactionText) {
      throw new SemanticProviderError(
        'EMPTY_OUTPUT',
        'عاد مزود التحليل الدلالي باستجابة فارغة. لم تُسجل أي درجة بديلة.',
        502,
        true
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(interactionText);
    } catch {
      throw new SemanticProviderError(
        'INVALID_RESPONSE_JSON',
        'عاد مزود التحليل بصيغة JSON غير صالحة. تم رفض النتيجة دون تعديل ملف المستخدم.',
        502,
        true
      );
    }

    return {
      rawJson: parsed,
      providerId: this.providerId,
      providerKind: this.providerKind,
      modelVersion: this.modelVersion,
      promptVersion: REASONING_PROMPT_VERSION,
      policyVersion: SEMANTIC_ANALYSIS_POLICY_VERSION,
      outputSchemaVersion: REASONING_OUTPUT_SCHEMA_VERSION,
      durationMs: Date.now() - startedAt,
    };
  }
}
