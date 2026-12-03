export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'PRODUCT_NOT_FOUND'
  | 'PRODUCT_INACTIVE'
  | 'SKU_DUPLICATE'
  | 'CATEGORY_IN_USE'
  | 'EXPENSE_CATEGORY_IN_USE'
  | 'PRODUCT_IN_USE'
  | 'CART_EMPTY'
  | 'DISCOUNT_EXCEEDED'
  | 'CASH_INSUFFICIENT'
  | 'RETURN_QTY_EXCEEDED'
  | 'RETURN_ALREADY_COMPLETE'
  | 'RETURN_REFUND_EXCEEDED'
  | 'EXPENSE_INVALID_DATE'
  | 'CLOSE_DATE_INVALID'
  | 'CLOSE_NOT_FOUND'
  | 'AUTH_PIN_INVALID'
  | 'AUTH_PIN_LOCKED'
  | 'BACKUP_INVALID'
  | 'BACKUP_TOO_LARGE'
  | 'BACKUP_SCHEMA_NEWER'
  | 'BACKUP_INTEGRITY_FAILED'
  | 'RESTORE_FAILED'
  | 'DB_INIT_FAILED'
  | 'DB_WRITE_FAILED'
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

export class ValidationError extends AppError {}
export class ConflictError extends AppError {}
export class NotFoundError extends AppError {}
export class AuthError extends AppError {}
export class BackupError extends AppError {}
export class DatabaseError extends AppError {}
