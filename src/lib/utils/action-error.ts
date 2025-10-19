/**
 * Structured error class for Server Actions
 * Provides consistent error handling across the application
 */
export type FieldErrors = Record<string, string[]>

// 统一将 Zod path 映射为字段键（支持嵌套与数组）
export function zodPathToFieldKey(path: (string | number)[]): string {
  // 空路径归入 root，避免丢失表单级错误
  if (!path || path.length === 0) return 'root'
  let key = ''
  for (const seg of path) {
    if (typeof seg === 'number') {
      key += `[${seg}]`
    } else {
      key += key ? `.${seg}` : seg
    }
  }
  return key
}

export class ActionError extends Error {
  constructor(
    public code: ActionErrorCode,
    message: string,
    public details?: FieldErrors
  ) {
    super(message)
    this.name = 'ActionError'
  }

  /** Type guard for ActionError */
  static isActionError(err: unknown): err is ActionError {
    return err instanceof ActionError
  }

  /** Serialize to plain object (safe for logging/transport) */
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
    }
  }

  /**
   * Create an ActionError from ZodError without importing constants here to avoid cycles.
   * Pass an already resolved message from caller.
   */
  static fromZodError(
    zodError: { issues: { path: (string | number)[]; message: string }[] },
    code: ActionErrorCode,
    message: string
  ): ActionError {
    const fieldErrors: FieldErrors = {}
    for (const issue of zodError.issues) {
      const key = zodPathToFieldKey(issue.path)
      if (!fieldErrors[key]) fieldErrors[key] = []
      fieldErrors[key].push(issue.message)
    }
    return new ActionError(code, message, fieldErrors)
  }
}

/**
 * Standard error codes for consistent error handling
 */
export const ACTION_ERRORS = {
  // Database related errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  
  // Authentication/Authorization errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  
  // Business logic errors
  DUPLICATE_EMAIL: 'DUPLICATE_EMAIL',
  DUPLICATE_USERNAME: 'DUPLICATE_USERNAME',
  
  // Network/System errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  
  // Rate limiting
  RATE_LIMITED: 'RATE_LIMITED'
} as const

export type ActionErrorCode = typeof ACTION_ERRORS[keyof typeof ACTION_ERRORS]