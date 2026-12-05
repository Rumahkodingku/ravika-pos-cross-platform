export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'PRODUCT_NOT_FOUND'
  | 'PRODUCT_INACTIVE'
  | 'SKU_DUPLICATE'
  | 'CATEGORY_IN_USE'
  | 'CATEGORY_NOT_FOUND'
  | 'CATEGORY_DUPLICATE'
  | 'EXPENSE_CATEGORY_IN_USE'
  | 'PRODUCT_IN_USE'
  | 'STOCK_TRACKING_DISABLED'
  | 'CART_EMPTY'
  | 'DISCOUNT_EXCEEDED'
  | 'CASH_INSUFFICIENT'
  | 'TRANSACTION_NOT_FOUND'
  | 'RETURN_NOT_FOUND'
  | 'RETURN_QTY_EXCEEDED'
  | 'RETURN_ALREADY_COMPLETE'
  | 'RETURN_REFUND_EXCEEDED'
  | 'EXPENSE_INVALID_DATE'
  | 'EXPENSE_NOT_FOUND'
  | 'EXPENSE_DATE_LOCKED'
  | 'EXPENSE_CATEGORY_NOT_FOUND'
  | 'EXPENSE_CATEGORY_DUPLICATE'
  | 'EXPENSE_CATEGORY_DEFAULT'
  | 'CLOSE_DATE_INVALID'
  | 'CLOSE_NOT_FOUND'
  | 'CLOSE_EXPECTED_NEGATIVE'
  | 'AUTH_PIN_INVALID'
  | 'AUTH_PIN_LOCKED'
  | 'BACKUP_INVALID'
  | 'BACKUP_TOO_LARGE'
  | 'BACKUP_SCHEMA_NEWER'
  | 'BACKUP_INTEGRITY_FAILED'
  | 'RESTORE_FAILED'
  | 'DB_INIT_FAILED'
  | 'DB_WRITE_FAILED'
  | 'INVARIANT_VIOLATION'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly userMessage: string,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(
    readonly details: Record<string, string>,
    userMessage = 'Periksa kembali isian.',
  ) {
    super('VALIDATION_FAILED', userMessage);
    this.name = 'ValidationError';
  }
}

export class ConflictError extends AppError {}
export class NotFoundError extends AppError {}

export class AuthError extends AppError {
  constructor(
    code: Extract<ErrorCode, 'AUTH_PIN_INVALID' | 'AUTH_PIN_LOCKED'>,
    userMessage: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(code, userMessage);
    this.name = 'AuthError';
  }
}

export class BackupError extends AppError {}
export class DatabaseError extends AppError {}

export class InvariantError extends AppError {
  constructor(message: string) {
    super('INVARIANT_VIOLATION', message);
    this.name = 'InvariantError';
  }
}
