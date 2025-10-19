/**
 * Runtime resolver that reads static config (src/config/ai.ts)
 * and applies environment overrides. Returned objects are frozen and memoized.
 */
import { ENV_KEYS } from '@/lib/constants/env'
import type { PlatformConfig, RoutingPolicy, NativeModelMap, AICapabilities, AIPlatformId } from '@/lib/constants/ai'
import { AI_API_DEFAULTS, AI_MODEL_CAPABILITIES, AI_NATIVE_MODEL_MAP, AI_PLATFORMS, AI_ROUTING_POLICY } from '@/config/ai'

let _platforms: Readonly<PlatformConfig[]> | undefined
let _policy: Readonly<RoutingPolicy> | undefined
let _modelMap: Readonly<NativeModelMap> | undefined
let _caps: Readonly<Record<string, AICapabilities>> | undefined
let _defaults: Readonly<{ temperature: number; maxTokens: number; timeoutMs: number }> | undefined

export function getPlatforms(): Readonly<PlatformConfig[]> {
  if (_platforms) return _platforms
  // Fill OpenRouter recommended headers if not provided
  const referer = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const title = process.env.NEXT_PUBLIC_APP_NAME || 'App'
  const list = AI_PLATFORMS.map(p => {
    if (p.id === 'openrouter') {
      return Object.freeze({
        ...p,
        headers: { 'HTTP-Referer': referer, 'X-Title': title, ...(p.headers || {}) },
      })
    }
    return Object.freeze({ ...p })
  }) as PlatformConfig[]
  _platforms = Object.freeze(list)
  return _platforms
}

export function getRoutingPolicy(): Readonly<RoutingPolicy> {
  if (_policy) return _policy
  const chainEnv = (process.env[ENV_KEYS.AI_ROUTING_CHAIN] || '').trim()
  const chain: AIPlatformId[] = chainEnv
    ? (chainEnv.split(',').map(s => s.trim()).filter(Boolean) as AIPlatformId[])
    : AI_ROUTING_POLICY.defaultChain
  const policy: RoutingPolicy = {
    ...AI_ROUTING_POLICY,
    defaultChain: chain,
  }
  _policy = Object.freeze(policy)
  return _policy
}

export function getNativeModelMap(): Readonly<NativeModelMap> {
  if (_modelMap) return _modelMap
  _modelMap = Object.freeze({ ...AI_NATIVE_MODEL_MAP })
  return _modelMap
}

export function getCapabilities(): Readonly<Record<string, AICapabilities>> {
  if (_caps) return _caps
  _caps = Object.freeze({ ...AI_MODEL_CAPABILITIES })
  return _caps
}

// Pool config removed in Phase 1

export function getAIDefaults(): Readonly<{ temperature: number; maxTokens: number; timeoutMs: number }> {
  if (_defaults) return _defaults
  const parseNum = (val: string | undefined, fallback: number) => {
    const n = val ? Number(val) : NaN
    return Number.isFinite(n) && n > 0 ? n : fallback
  }
  const d = {
    ...AI_API_DEFAULTS,
    maxTokens: parseNum(process.env[ENV_KEYS.AI_MAX_TOKENS], AI_API_DEFAULTS.maxTokens),
    timeoutMs: parseNum(process.env[ENV_KEYS.AI_TIMEOUT_MS], AI_API_DEFAULTS.timeoutMs),
  }
  _defaults = Object.freeze(d)
  return _defaults
}
