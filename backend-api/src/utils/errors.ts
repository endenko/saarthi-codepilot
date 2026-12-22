import { APIErrorPayload } from '../types/contracts';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly upgradeAction?: 'SIGN_IN_WITH_KARYA_SAARTHI';

  constructor(
    statusCode: number,
    code: string,
    message: string,
    options?: {
      details?: unknown;
      upgradeAction?: 'SIGN_IN_WITH_KARYA_SAARTHI';
    }
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = options?.details;
    this.upgradeAction = options?.upgradeAction;
  }

  toPayload(): APIErrorPayload {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.upgradeAction ? { upgradeAction: this.upgradeAction } : {}),
        ...(this.details !== undefined ? { details: this.details } : {}),
      },
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(422, 'VALIDATION_ERROR', message, { details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, code = 'CONFLICT') {
    super(409, code, message);
  }
}

export class RateLimitError extends AppError {
  public readonly resetAt: string;
  public readonly retryAfterSeconds: number;

  constructor(resetAt: string, retryAfterSeconds: number, limit: number) {
    super(
      429,
      'RATE_LIMIT_EXCEEDED',
      `Daily free limit of ${limit} AI fixes reached. Sign in with Karya Saarthi to unlock unlimited usage.`,
      {
        upgradeAction: 'SIGN_IN_WITH_KARYA_SAARTHI',
        details: { limit, resetAt, retryAfterSeconds },
      }
    );
    this.resetAt = resetAt;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class AIServiceUnavailableError extends AppError {
  constructor(message = 'AI analysis providers are temporarily unavailable. Please retry shortly.') {
    super(503, 'AI_SERVICE_UNAVAILABLE', message);
  }
}
