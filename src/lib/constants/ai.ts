/**
 * AI constants, types and default configuration
 * Centralized entry for channels, platforms, models and routing/pool policies.
 * Only plain types/objects here; no runtime dependencies.
 */

// Channels indicate high-level invocation routes (gateway removed in Phase 1).
export type AIChannel = 'vendor' | 'aggregator'

// Supported platforms (HTTP endpoints). Aggregators are platforms too.
export type AIPlatformId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'openrouter'
  | 'together'
  | 'fireworks'
  | 'thirdparty'
  | 'tuzi'

// Protocol/provider used by ai-sdk (not to be confused with platform).
export type AIProtocol = 'openai' | 'anthropic' | 'google' | 'tuzi'
export type AIProviderId = AIProtocol

// Capability flags used for filtering/feature-gating.
export type AICapabilities = {
  stream?: boolean
  tool?: boolean
  structured?: boolean
  vision?: boolean
}

// Logical model id (stable for business code) mapped to provider-native ids per platform.
export type NativeModelMap = Record<string, Partial<Record<AIPlatformId, string>>>

// Routing policy controls preferred chains globally/by role/by model.
export type RoutingPolicy = {
  defaultChain: AIPlatformId[]
  byRole?: Record<string, AIPlatformId[]>
  byModel?: Record<string, AIPlatformId[]>
  allowFailover: boolean
}

// Platform config (baseURL, api key env, headers and flags).
export type PlatformConfig = {
  id: AIPlatformId
  protocol: AIProtocol
  baseURL?: string
  apiKeyEnv?: string // ENV_KEYS.* string
  headers?: Record<string, string>
  enabled: boolean
  priority: number // smaller means preferred
}

// Pool (gateway) configuration removed for Phase 1.

// Default logical models used by the scaffold (extend as needed).
export const AI_MODELS = {
  DEFAULT: 'gpt-4o-mini',
  CHEAP_FAST: 'gpt-4o-mini-lite',
  REASONING: 'claude-3-5-sonnet',
  GOOGLE_FAST: 'gemini-1.5-flash',
} as const

// Capability matrix per logical model.
// Note: The following dynamic configurations were moved to '@/config/ai':
// - Capabilities per model
// - Native model map
// - Platforms registry
// - Routing policy
// - Pool defaults
// - API defaults
