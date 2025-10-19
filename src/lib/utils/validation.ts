/**
 * Validation helpers around Zod and ActionError
 * - parseOrThrowActionError: parse input with Zod schema, throw ActionError on failure
 * - safeParseToFieldErrors: convert ZodError to field error map
 * - isActionError: re-export type guard
 * - assertNever: exhaustive check helper
 */
import type { ZodSchema, ZodError } from 'zod'
import { ActionError, ACTION_ERRORS, type FieldErrors, zodPathToFieldKey } from './action-error'
import { getErrorMessage } from '@/lib/constants'

export function safeParseToFieldErrors(error: ZodError): FieldErrors {
  const out: FieldErrors = {}
  for (const issue of error.issues) {
    const key = zodPathToFieldKey(issue.path as (string | number)[])
    if (!out[key]) out[key] = []
    out[key].push(issue.message)
  }
  return out
}

export function parseOrThrowActionError<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (result.success) return result.data
  // Build ActionError with unified code and message
  const message = getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR)
  const fieldErrors = safeParseToFieldErrors(result.error)
  throw new ActionError(ACTION_ERRORS.VALIDATION_ERROR, message, fieldErrors)
}

export const isActionError = ActionError.isActionError

export function assertNever(x: never, msg = 'Unexpected value'): never {
  throw new Error(msg)
}