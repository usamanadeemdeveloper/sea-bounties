export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INSUFFICIENT_STOCK'
  | 'STORE_CLOSED'
  | 'INVALID_SLOT'
  | 'INVALID_ZONE'
  | 'INVALID_CUT'
  | 'BELOW_MIN_WEIGHT'
  | 'DATABASE_ERROR'
  | "AI_NOT_CONFIGURED"
  | "AI_PROVIDER_ERROR"
  | "AI_PARSE_ERROR"
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;

  constructor(code: ErrorCode, message: string, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Admin authorization required.') {
    super('UNAUTHORIZED', message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Please check the submitted fields.') {
    super('VALIDATION_ERROR', message, 422);
    this.name = 'ValidationError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'An item with this slug or unique identifier already exists.') {
    super('CONFLICT', message, 409);
    this.name = 'ConflictError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Requested record was not found.') {
    super('NOT_FOUND', message, 404);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many attempts. Please wait a few minutes before trying again.') {
    super('RATE_LIMITED', message, 429);
    this.name = 'RateLimitError';
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Database operation failed. Please try again.') {
    super('DATABASE_ERROR', message, 500);
    this.name = 'DatabaseError';
  }
}

interface DatabaseErrorLike {
  code?: string;
  message?: string;
}

const RPC_ERROR_MAP: Array<{ token: string; code: ErrorCode; message: string; status: number }> = [
  {
    token: 'INSUFFICIENT_STOCK',
    code: 'INSUFFICIENT_STOCK',
    message: 'Some fish in your basket just sold out in today’s morning catch. Please adjust quantities.',
    status: 409,
  },
  {
    token: 'INVALID_ZONE',
    code: 'INVALID_ZONE',
    message: 'Selected Karachi delivery zone is currently unavailable.',
    status: 400,
  },
  {
    token: 'INVALID_SLOT',
    code: 'INVALID_SLOT',
    message: 'Selected delivery time slot is currently unavailable.',
    status: 400,
  },
  {
    token: 'STORE_CLOSED',
    code: 'STORE_CLOSED',
    message: 'Harbor dispatch is currently closed until the next morning landing.',
    status: 400,
  },
  {
    token: 'INVALID_CUT',
    code: 'INVALID_CUT',
    message: 'One of the selected cut options is not valid for that fish.',
    status: 400,
  },
  {
    token: 'BELOW_MIN_WEIGHT',
    code: 'BELOW_MIN_WEIGHT',
    message: 'One of your items is below the minimum order weight.',
    status: 400,
  },
];

export function toAppError(
  error: unknown,
  context: string,
  fallbackMessage = 'Something went wrong. Please try again.'
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const err = (error ?? {}) as DatabaseErrorLike;
  const rawMessage = typeof err.message === 'string' ? err.message : '';

  for (const entry of RPC_ERROR_MAP) {
    if (rawMessage.includes(entry.token)) {
      return new AppError(entry.code, entry.message, entry.status);
    }
  }

  if (err.code === '23505') return new ConflictError();
  if (err.code === '23503') return new AppError('CONFLICT', 'Referenced record does not exist or is in use.', 409);
  if (err.code === '42501') return new UnauthorizedError('Permission denied. Ensure your account has admin privileges.');
  if (err.code === 'PGRST116') return new NotFoundError();

  console.error(`[${context}]`, error);
  return new AppError('UNKNOWN_ERROR', fallbackMessage, 500);
}

export function mapDatabaseError(
  error: unknown,
  context: string,
  fallbackMessage = 'Something went wrong. Please try again.'
): string {
  return toAppError(error, context, fallbackMessage).message;
}
