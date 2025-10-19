/**
 * Pure Server Actions decorators and result types
 * No UI side effects - only error handling and state formatting
 */

import { logger } from '@/lib/logger'
import { ActionError, ACTION_ERRORS, type FieldErrors, type ActionErrorCode } from './action-error'
import { getErrorMessage } from '@/lib/constants'

/** Helper: detect Next.js special control flow errors to rethrow (redirect/notFound) */
function isNextSpecialNextError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  // Next internals mark with a digest field; avoid using any and do a structural check
  const digestVal = (error as { digest?: unknown }).digest
  const digest = typeof digestVal === 'string' ? digestVal : undefined
  return digest === 'NEXT_REDIRECT' || digest === 'NEXT_NOT_FOUND' || error.message === 'NEXT_REDIRECT' || error.message === 'NEXT_NOT_FOUND'
}

/**
 * Unified result type for all Server Actions
 */
export type ErrorShape = {
  code: ActionErrorCode
  message: string
  details?: FieldErrors
}

export type ActionResult<T = unknown> = {
  success: true
  data: T
  message?: string
} | {
  success: false
  error: ErrorShape
}

/**
 * Form action state type for useActionState compatibility
 */
export type FormActionState<T = unknown> = ActionResult<T> | null

/**
 * Form action decorator - pure state return, no UI side effects
 * Compatible with Next.js useActionState hook
 */
export function withFormAction<T>(action: (data: FormData) => Promise<T>) {
  return async (prevState: FormActionState<T>, formData: FormData): Promise<FormActionState<T>> => {
    try {
      const result = await action(formData)
      return {
        success: true,
        data: result,
      }
    } catch (error) {
      // Handle Next.js redirect/notFound - must re-throw to work properly
      if (isNextSpecialNextError(error)) {
        throw error as Error
      }
      
      if (ActionError.isActionError(error)) {
        return {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details
          }
        }
      } else {
        logger.error('Form action failed', { error })
        return {
          success: false,
          error: {
            code: ACTION_ERRORS.SERVER_ERROR,
            message: getErrorMessage(ACTION_ERRORS.SERVER_ERROR)
          }
        }
      }
    }
  }
}

/**
 * Transition action decorator - unified Result type, no throwing
 * Compatible with Next.js useTransition hook
 */
export function withTransitionAction<T extends unknown[], R>(
  action: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<ActionResult<R>> => {
    try {
      const result = await action(...args)
      
      return {
        success: true,
        data: result,
      }
    } catch (error) {
      if (isNextSpecialNextError(error)) {
        throw error as Error
      }
      if (ActionError.isActionError(error)) {
        return {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details
          }
        }
      } else {
        logger.error('Transition action failed', { error })
        return {
          success: false,
          error: {
            code: ACTION_ERRORS.SERVER_ERROR,
            message: getErrorMessage(ACTION_ERRORS.SERVER_ERROR)
          }
        }
      }
    }
  }
}