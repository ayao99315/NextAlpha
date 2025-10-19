/**
 * Shared error-related constants and messages
 * This module provides i18n-ready error keys and fallback messages.
 */
import { ACTION_ERRORS, type ActionErrorCode } from '@/lib/utils/action-error'

/**
 * System/CLI-only messages in English (non-UI)
 */
export const ERROR_MESSAGES = {
  ENV: {
    MISSING: (key: string) => `${key} environment variable is not set`,
  },
  DB: {
    CLEAR_FORBIDDEN_IN_PROD: 'Database clearing is not allowed in production!',
    RESET_FORBIDDEN_IN_PROD: 'Database reset is not allowed in production!',
    DROP_FORBIDDEN_IN_PROD: 'Database drop is not allowed in production!',
  },
} as const

/**
 * Map error codes to i18n message keys for next-intl.
 */
export const ERROR_I18N_KEYS: Record<ActionErrorCode, string> = {
  [ACTION_ERRORS.DATABASE_ERROR]: 'errors.database',
  [ACTION_ERRORS.NOT_FOUND]: 'errors.common.notFound',
  [ACTION_ERRORS.VALIDATION_ERROR]: 'errors.validation',
  [ACTION_ERRORS.UNAUTHORIZED]: 'errors.auth.unauthorized',
  [ACTION_ERRORS.FORBIDDEN]: 'errors.auth.forbidden',
  [ACTION_ERRORS.EMAIL_NOT_VERIFIED]: 'errors.auth.emailNotVerified',
  [ACTION_ERRORS.INVALID_CREDENTIALS]: 'errors.auth.invalidCredentials',
  [ACTION_ERRORS.DUPLICATE_EMAIL]: 'errors.users.duplicateEmail',
  [ACTION_ERRORS.DUPLICATE_USERNAME]: 'errors.users.duplicateUsername',
  [ACTION_ERRORS.NETWORK_ERROR]: 'errors.network',
  [ACTION_ERRORS.SERVER_ERROR]: 'errors.server',
  [ACTION_ERRORS.RATE_LIMITED]: 'errors.rateLimited',
} as const

/**
 * Default UI messages (Chinese) as fallback before i18n is wired.
 */
export const ERROR_DEFAULT_MESSAGES = {
  zh: {
    [ACTION_ERRORS.DATABASE_ERROR]: '数据库操作失败，请稍后重试',
    [ACTION_ERRORS.NOT_FOUND]: '资源不存在或已被删除',
    [ACTION_ERRORS.VALIDATION_ERROR]: '数据验证失败，请检查输入',
    [ACTION_ERRORS.UNAUTHORIZED]: '请先登录后再进行操作',
    [ACTION_ERRORS.FORBIDDEN]: '权限不足，无法执行该操作',
    [ACTION_ERRORS.EMAIL_NOT_VERIFIED]: '请先验证您的邮箱后再登录',
    [ACTION_ERRORS.INVALID_CREDENTIALS]: '邮箱或密码错误',
    [ACTION_ERRORS.DUPLICATE_EMAIL]: '该邮箱已被注册',
    [ACTION_ERRORS.DUPLICATE_USERNAME]: '该用户名已被占用',
    [ACTION_ERRORS.NETWORK_ERROR]: '网络异常，请检查网络连接',
    [ACTION_ERRORS.SERVER_ERROR]: '服务器异常，请稍后重试',
    [ACTION_ERRORS.RATE_LIMITED]: '请求过于频繁，请稍后再试',
  } as Record<ActionErrorCode, string>,
} as const

/**
 * Resolve error message by code.
 * If an i18n translator is provided, it will be used, otherwise fallback to Chinese defaults.
 */
export function getErrorMessage(
  code: ActionErrorCode,
  t?: (key: string, values?: Record<string, unknown>) => string,
  params?: Record<string, unknown>
): string {
  const key = ERROR_I18N_KEYS[code]
  if (t && key) return t(key, params)
  return ERROR_DEFAULT_MESSAGES.zh[code] ?? '发生未知错误'
}
