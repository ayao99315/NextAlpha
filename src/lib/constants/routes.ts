/**
 * Common application routes
 */
export const ROUTES = {
  LANDING: '/',
  DOCS: '/docs',
  SIGNIN: '/signin',
  SIGNUP: '/signup',
  ADMIN_ROOT: '/admin',
  ADMIN_USERS: '/admin/user',
  ADMIN_USER: '/admin/user',
  ADMIN_CREDITS: '/admin/credits',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_MODELS: '/admin/models',
  // Settings (user self-service)
  SETTING_ROOT: '/settings/profile',
  SETTING_PROFILE: '/settings/profile',
  SETTING_PASSWORD: '/settings/password',
  COMMON_UNAUTHORIZED: '/unauthorized',
  COMMON_FORBIDDEN: '/forbidden',
} as const

// Dedicated blocks route constants (built-in components showcase)
export const BLOCK_ROUTES = {
  ROOT: '/blocks',
  AI_CHAT: '/blocks/ai-chat',
  AI_IMAGE: '/blocks/ai-image',
  HERO: '/blocks/hero-section',
  PRICING: '/blocks/pricing',
  SIGNIN: '/blocks/signin',
  SIGNUP: '/blocks/signup',
  DASHBOARD: '/blocks/dashboard',
  CTA: '/blocks/cta',
  FORBIDDEN: '/blocks/forbidden',
  NOT_FOUND: '/blocks/not-found',
  UNAUTHORIZED: '/blocks/unauthorized',
} as const
