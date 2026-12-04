import type { ZodError, ZodType } from 'zod';

import { ValidationError } from './errors';
import { err, ok } from './result';
import type { Result } from './result';

export function zodDetails(error: ZodError): Record<string, string> {
  const details: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join('.') || 'form';
    details[key] ??= issue.message;
  }
  return details;
}

export function validateCommand<T>(
  schema: ZodType<T>,
  input: unknown,
): Result<T, ValidationError> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return err(new ValidationError(zodDetails(parsed.error)));
  return ok(parsed.data);
}
