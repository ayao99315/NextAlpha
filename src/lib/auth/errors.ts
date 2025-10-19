/**
 * Better Auth REST error mapping helpers
 * Map HTTP status/error.code to our ACTION_ERRORS and UI messages.
 */

import { ACTION_ERRORS, type ActionErrorCode } from '@/lib/utils/action-error'
import { getErrorMessage } from '@/lib/constants'

type MapInput = {
  status: number
  code?: string | null
  message?: string | null
}

type MapOutput = {
  actionCode: ActionErrorCode
  uiMessage: string
}

/**
 * Map Better Auth HTTP status and optional error.code to our standard error code.
 */
export function mapAuthApiError(
  { status, code, message: _message }: MapInput,
  t?: (key: string, values?: Record<string, unknown>) => string
): MapOutput {
  // Prefer stable error.code when provided by the API
  if (code) {
    const normalized = code.toUpperCase()
    if (normalized.includes('EMAIL_NOT_VERIFIED')) {
      return out(ACTION_ERRORS.EMAIL_NOT_VERIFIED)
    }
    if (normalized.includes('INVALID_CREDENTIALS')) {
      return out(ACTION_ERRORS.INVALID_CREDENTIALS)
    }
    if (normalized.includes('USER_EXISTS') || normalized.includes('USER_ALREADY_EXISTS')) {
      return out(ACTION_ERRORS.DUPLICATE_EMAIL)
    }
    if (normalized.includes('FORBIDDEN')) {
      return out(ACTION_ERRORS.FORBIDDEN)
    }
    if (normalized.includes('UNAUTHORIZED')) {
      return out(ACTION_ERRORS.UNAUTHORIZED)
    }
    if (normalized.includes('RATE_LIMIT')) {
      return out(ACTION_ERRORS.RATE_LIMITED)
    }
  }

  // HTTP status based fallback mapping
  if (status === 400) return out(ACTION_ERRORS.VALIDATION_ERROR)
  if (status === 401) return out(ACTION_ERRORS.INVALID_CREDENTIALS)
  if (status === 403) return out(ACTION_ERRORS.FORBIDDEN)
  if (status === 404) return out(ACTION_ERRORS.NOT_FOUND)
  if (status === 409) return out(ACTION_ERRORS.DUPLICATE_EMAIL)
  if (status === 429) return out(ACTION_ERRORS.RATE_LIMITED)
  if (status >= 500) return out(ACTION_ERRORS.SERVER_ERROR)

  // Unknown → generic database/server error depending on family
  return out(status >= 500 ? ACTION_ERRORS.SERVER_ERROR : ACTION_ERRORS.DATABASE_ERROR)

  function out(actionCode: ActionErrorCode): MapOutput {
    return { actionCode, uiMessage: getErrorMessage(actionCode, t) }
  }
}
