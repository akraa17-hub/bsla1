export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'STORAGE_ERROR'
  | 'NETWORK_ERROR'
  | 'AI_SERVICE_ERROR'
  | 'UNEXPECTED_ERROR';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly userMessage: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    code: AppErrorCode,
    userMessage: string,
    options?: {
      cause?: unknown;
      statusCode?: number;
      details?: Record<string, unknown>;
    }
  ) {
    super(userMessage);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.statusCode = options?.statusCode ?? 500;
    this.details = options?.details;
    if (options?.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

export class ValidationError extends AppError {
  constructor(userMessage: string, details?: Record<string, unknown>, cause?: unknown) {
    super('VALIDATION_ERROR', userMessage, { statusCode: 400, details, cause });
    this.name = 'ValidationError';
  }
}

export class StorageError extends AppError {
  constructor(userMessage: string, cause?: unknown, details?: Record<string, unknown>) {
    super('STORAGE_ERROR', userMessage, { statusCode: 500, cause, details });
    this.name = 'StorageError';
  }
}

export class NetworkError extends AppError {
  constructor(userMessage: string, cause?: unknown) {
    super('NETWORK_ERROR', userMessage, { statusCode: 503, cause });
    this.name = 'NetworkError';
  }
}

export class AiServiceError extends AppError {
  constructor(userMessage: string, statusCode = 502, cause?: unknown) {
    super('AI_SERVICE_ERROR', userMessage, { statusCode, cause });
    this.name = 'AiServiceError';
  }
}

export class UnexpectedError extends AppError {
  constructor(
    userMessage = 'حدث خطأ غير متوقع. يمكنك المحاولة مرة أخرى دون فقدان بياناتك.',
    cause?: unknown
  ) {
    super('UNEXPECTED_ERROR', userMessage, { statusCode: 500, cause });
    this.name = 'UnexpectedError';
  }
}

const SECRET_PATTERN = /(AIza[0-9A-Za-z_-]{10,}|GEMINI_API_KEY|sk-[0-9A-Za-z_-]{10,}|Bearer\s+[0-9A-Za-z._-]+)/gi;

export function sanitizeErrorMessage(raw: string): string {
  return raw.replace(SECRET_PATTERN, '[REDACTED]').slice(0, 300);
}

export function toUserSafeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return new NetworkError(
      'تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى.',
      error
    );
  }
  return new UnexpectedError(undefined, error);
}
