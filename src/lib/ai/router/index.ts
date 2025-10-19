/**
 * Phase 1 router: resolve platform and native model by policy.
 * No health/circuit-breaker in this phase.
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import { AI_MODELS, type AIPlatformId, type AIProtocol, type AIProviderId, type AICapabilities } from '@/lib/constants'
import { getCapabilities, getNativeModelMap, getPlatforms, getRoutingPolicy } from '@/lib/ai/config'

export type ResolveParams = {
  logicalModel?: string
  role?: string
  channel?: 'auto' | 'vendor' | 'aggregator'
  platformHint?: AIPlatformId
  required?: AICapabilities
}

export type ResolvedTarget = {
  channel: 'vendor' | 'aggregator'
  platformId: AIPlatformId
  protocol: AIProtocol
  providerId: AIProviderId
  baseURL?: string
  headers?: Record<string, string>
  nativeModelId: string
}

function isAggregator(id: AIPlatformId): boolean {
  return id === 'openrouter' || id === 'together' || id === 'fireworks'
}

export function resolve(params: ResolveParams): ResolvedTarget {
  const logicalModel = params.logicalModel || AI_MODELS.DEFAULT
  const caps = getCapabilities()[logicalModel] || {}
  const required = params.required || {}

  // Capability pre-check: if caller requires a cap which model doesn't claim, fail early.
  if ((required.tool && !caps.tool) || (required.structured && !caps.structured) || (required.vision && !caps.vision)) {
    throw new ActionError(ACTION_ERRORS.VALIDATION_ERROR, '所选模型不支持请求的能力')
  }

  // Build candidate chain
  const policy = getRoutingPolicy()
  function getChainFor_(model: string, role?: string): AIPlatformId[] {
    if (policy.byModel && policy.byModel[model]) return [...policy.byModel[model]]
    if (role && policy.byRole && policy.byRole[role]) return [...policy.byRole[role]]
    return [...policy.defaultChain]
  }
  let chain = getChainFor_(logicalModel, params.role)

  // Respect explicit channel if given
  if (params.channel && params.channel !== 'auto') {
    chain = chain.filter(id => (params.channel === 'aggregator' ? isAggregator(id) : !isAggregator(id)))
  }

  // Apply platform hint preference if valid
  if (params.platformHint && chain.includes(params.platformHint)) {
    chain = [params.platformHint, ...chain.filter(id => id !== params.platformHint)]
  }

  // Filter enabled platforms and those that have native model mapping
  const platforms = getPlatforms()
  const enabled = new Set(platforms.filter(p => p.enabled).map(p => p.id))
  const mapping = getNativeModelMap()[logicalModel] || {}
  const candidates = chain.filter(id => enabled.has(id) && !!mapping[id])

  const chosen = candidates[0]
  if (!chosen) {
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, '没有可用的平台或模型映射')
  }

  const plat = platforms.find(p => p.id === chosen)!
  const nativeModelId = mapping[chosen]!

  return {
    channel: isAggregator(chosen) ? 'aggregator' : 'vendor',
    platformId: chosen,
    protocol: plat.protocol,
    providerId: plat.protocol,
    baseURL: plat.baseURL,
    headers: plat.headers,
    nativeModelId,
  }
}
