/**
 * Environment variable keys and helpers
 */
export const ENV_KEYS = {
  DATABASE_URL: 'DATABASE_URL',
  BETTER_AUTH_URL: 'BETTER_AUTH_URL',
  BETTER_AUTH_SECRET: 'BETTER_AUTH_SECRET',
  NODE_ENV: 'NODE_ENV',
  GITHUB_CLIENT_ID: 'GITHUB_CLIENT_ID',
  GITHUB_CLIENT_SECRET: 'GITHUB_CLIENT_SECRET',
  GOOGLE_CLIENT_ID: 'GOOGLE_CLIENT_ID',
  GOOGLE_CLIENT_SECRET: 'GOOGLE_CLIENT_SECRET',
  // Email / mail provider
  RESEND_API_KEY: 'RESEND_API_KEY',
  EMAIL_FROM: 'EMAIL_FROM',
  EMAIL_REPLY_TO: 'EMAIL_REPLY_TO',
  EMAIL_BCC_DEFAULT: 'EMAIL_BCC_DEFAULT',
  EMAIL_DRY_RUN: 'EMAIL_DRY_RUN',
  // Binance Alpha Market Data
  BINANCE_ALPHA_API_KEY: 'BINANCE_ALPHA_API_KEY',
  BINANCE_ALPHA_API_SECRET: 'BINANCE_ALPHA_API_SECRET',
  // AI providers / routing
  OPENAI_API_KEY: 'OPENAI_API_KEY',
  ANTHROPIC_API_KEY: 'ANTHROPIC_API_KEY',
  GOOGLE_GENERATIVE_AI_API_KEY: 'GOOGLE_GENERATIVE_AI_API_KEY',
  OPENROUTER_API_KEY: 'OPENROUTER_API_KEY',
  TOGETHER_API_KEY: 'TOGETHER_API_KEY',
  FIREWORKS_API_KEY: 'FIREWORKS_API_KEY',
  THIRDPARTY_API_KEY: 'THIRDPARTY_API_KEY',
  TUZI_API_KEY: 'TUZI_API_KEY',
  VOLCENGINE_ARK_API_BASE: 'VOLCENGINE_ARK_API_BASE',
  VOLCENGINE_ARK_API_KEY: 'VOLCENGINE_ARK_API_KEY',
  VOLCENGINE_SEEDREAM_MODEL_ID: 'VOLCENGINE_SEEDREAM_MODEL_ID',
  AI_DEFAULT_MODEL: 'AI_DEFAULT_MODEL',
  AI_DEFAULT_CHANNEL: 'AI_DEFAULT_CHANNEL',
  AI_ROUTING_CHAIN: 'AI_ROUTING_CHAIN',
  AI_TIMEOUT_MS: 'AI_TIMEOUT_MS',
  AI_MAX_TOKENS: 'AI_MAX_TOKENS',
  // Account pool (gateway) not used in Phase 1
} as const

export type EnvKey = keyof typeof ENV_KEYS

export const ENV_CATEGORIES = {
  DATABASE: [ENV_KEYS.DATABASE_URL],
  AUTH: [
    ENV_KEYS.BETTER_AUTH_URL,
    ENV_KEYS.BETTER_AUTH_SECRET,
    ENV_KEYS.GITHUB_CLIENT_ID,
    ENV_KEYS.GITHUB_CLIENT_SECRET,
    ENV_KEYS.GOOGLE_CLIENT_ID,
    ENV_KEYS.GOOGLE_CLIENT_SECRET,
  ],
  RUNTIME: [ENV_KEYS.NODE_ENV],
  EMAIL: [
    ENV_KEYS.RESEND_API_KEY,
    ENV_KEYS.EMAIL_FROM,
    ENV_KEYS.EMAIL_REPLY_TO,
    ENV_KEYS.EMAIL_BCC_DEFAULT,
    ENV_KEYS.EMAIL_DRY_RUN,
  ],
  MARKET_DATA: [
    ENV_KEYS.BINANCE_ALPHA_API_KEY,
    ENV_KEYS.BINANCE_ALPHA_API_SECRET,
  ],
  AI: [
    ENV_KEYS.OPENAI_API_KEY,
    ENV_KEYS.ANTHROPIC_API_KEY,
    ENV_KEYS.GOOGLE_GENERATIVE_AI_API_KEY,
    ENV_KEYS.OPENROUTER_API_KEY,
    ENV_KEYS.TOGETHER_API_KEY,
    ENV_KEYS.FIREWORKS_API_KEY,
    ENV_KEYS.THIRDPARTY_API_KEY,
    ENV_KEYS.TUZI_API_KEY,
    ENV_KEYS.VOLCENGINE_ARK_API_BASE,
    ENV_KEYS.VOLCENGINE_ARK_API_KEY,
    ENV_KEYS.VOLCENGINE_SEEDREAM_MODEL_ID,
    ENV_KEYS.AI_DEFAULT_MODEL,
    ENV_KEYS.AI_DEFAULT_CHANNEL,
    ENV_KEYS.AI_ROUTING_CHAIN,
    ENV_KEYS.AI_TIMEOUT_MS,
    ENV_KEYS.AI_MAX_TOKENS,
  ],
} as const

export function getEnv(key: EnvKey): string | undefined {
  return process.env[ENV_KEYS[key]]
}

export function requireEnv(key: EnvKey): string {
  const value = getEnv(key)
  if (!value) {
    throw new Error(`${ENV_KEYS[key]} environment variable is not set`)
  }
  return value
}

/**
 * Runtime environment names
 */
export enum Environment {
  LOCAL = 'local',
  DEVELOPMENT = 'development',
  PRODUCTION = 'production',
}

/**
 * Browser/server-safe local detection
 */
function isLocalHostname(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.includes('local')
  )
}

/**
 * Get current runtime environment
 */
export function getCurrentEnvironment(): Environment {
  try {
    if (isLocalHostname()) return Environment.LOCAL
  } catch {
    // ignore
  }

  const nodeEnv = process.env[ENV_KEYS.NODE_ENV]
  if (nodeEnv === 'production') return Environment.PRODUCTION
  return Environment.DEVELOPMENT
}

export function isDevelopment(): boolean {
  const env = getCurrentEnvironment()
  return env === Environment.LOCAL || env === Environment.DEVELOPMENT
}

export function isLocal(): boolean {
  return getCurrentEnvironment() === Environment.LOCAL
}
