import type { Result } from '@/core/domain/result';

function isResult(value: unknown): value is Result<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'ok' in value &&
    typeof (value as { ok: unknown }).ok === 'boolean'
  );
}

export async function unwrapResult<T>(fn: () => Result<T> | Promise<Result<T>>): Promise<T>;
export async function unwrapResult<T>(fn: () => T | Promise<T>): Promise<T>;
export async function unwrapResult<T>(fn: () => unknown | Promise<unknown>): Promise<T> {
  const result = await fn();
  if (isResult(result)) {
    if (!result.ok) throw result.error;
    return result.value as T;
  }
  return result as T;
}
