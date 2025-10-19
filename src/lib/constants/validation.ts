/**
 * Validation messages and keys for Zod schemas
 * Keep UI-facing messages in Chinese; comments in English.
 */

export const VALIDATION_I18N_KEYS = {
  EMAIL: {
    INVALID: 'validation.email.invalid',
    MAX_LENGTH: 'validation.email.maxLength',
  },
  NAME: {
    MIN_LENGTH: 'validation.name.minLength',
    MAX_LENGTH: 'validation.name.maxLength',
    INVALID: 'validation.name.invalid',
  },
  PASSWORD: {
    REQUIRED: 'validation.password.required',
    MIN_LENGTH: 'validation.password.minLength',
    MAX_LENGTH: 'validation.password.maxLength',
    COMPLEXITY: 'validation.password.complexity',
    CONFIRM_MISMATCH: 'validation.password.confirmMismatch',
    OLD_REQUIRED: 'validation.password.oldRequired',
  },
  ROLE: {
    INVALID: 'validation.role.invalid',
  },
  IMAGE_URL: {
    INVALID: 'validation.imageUrl.invalid',
  },
  TOKENS: {
    RESET_INVALID: 'validation.tokens.resetInvalid',
    VERIFY_INVALID: 'validation.tokens.verifyInvalid',
    OAUTH_CODE_INVALID: 'validation.tokens.oauthCodeInvalid',
  },
} as const

export const VALIDATION_MESSAGES = {
  EMAIL: {
    INVALID: '请输入有效的邮箱地址',
    MAX_LENGTH: '邮箱长度不能超过255个字符',
  },
  NAME: {
    MIN_LENGTH: '姓名至少2个字符',
    MAX_LENGTH: '姓名不能超过50个字符',
    INVALID: '姓名只能包含中文、英文和空格',
  },
  PASSWORD: {
    REQUIRED: '请输入密码',
    MIN_LENGTH: '密码至少8个字符',
    MAX_LENGTH: '密码不能超过128个字符',
    COMPLEXITY: '密码必须包含字母和数字',
    CONFIRM_MISMATCH: '密码确认不匹配',
    OLD_REQUIRED: '请输入当前密码',
  },
  ROLE: {
    INVALID: '用户角色只能为FREE_USER、PRO_MEMBER或ADMIN',
  },
  IMAGE_URL: {
    INVALID: '头像链接格式无效',
  },
  TOKENS: {
    RESET_INVALID: '重置令牌无效',
    VERIFY_INVALID: '验证令牌无效',
    OAUTH_CODE_INVALID: '授权码无效',
  },
} as const
