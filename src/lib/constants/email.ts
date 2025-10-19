/**
 * Email related constants (subjects, templates, tags)
 * Keep UI copy centralized and provider-agnostic.
 */

export const EMAIL_SUBJECTS = {
  WELCOME: '欢迎加入我们',
  VERIFY: '请验证您的邮箱地址',
  RESET: '重置您的密码',
} as const

export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  VERIFY: 'verify',
  RESET: 'reset',
} as const

export const EMAIL_TAGS = {
  TYPE: {
    WELCOME: 'welcome',
    TEST: 'test',
  },
  SOURCE: {
    ACTION: 'action',
  },
} as const

