/**
 * Factory: assemble provider by protocol and inject baseURL/apiKey/headers
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import { getPlatforms } from '@/lib/ai/config'
import type { ResolvedTarget } from './router'
import { createOpenAIProvider, createAnthropicProvider, createGoogleProvider, type TextProvider } from './providers'
import { createTuziProvider } from './providers/tuzi'

function getPlatformConfig(platformId: string) {
  const cfg = getPlatforms().find(p => p.id === platformId)
  if (!cfg) {
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, `未知平台: ${platformId}`)
  }
  return cfg
}

function resolveApiKey(envKey?: string): string {
  if (!envKey) return ''
  const val = process.env[envKey]
  return val || ''
}

export function getTextProvider(target: ResolvedTarget): TextProvider {
  const plat = getPlatformConfig(target.platformId)
  const apiKey = resolveApiKey(plat.apiKeyEnv)
  if (!apiKey) {
    const hint = plat.apiKeyEnv ? `（请设置 ${plat.apiKeyEnv}）` : ''
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, `缺少平台 ${plat.id} 的 API Key 配置${hint}`)
  }

  const init = {
    baseURL: plat.baseURL,
    apiKey,
    headers: plat.headers,
  }

  switch (target.protocol) {
    case 'openai':
      return createOpenAIProvider(init)
    case 'anthropic':
      return createAnthropicProvider(init)
    case 'google':
      return createGoogleProvider(init)
    case 'tuzi':
      return createTuziProvider(init)
    default:
      throw new ActionError(ACTION_ERRORS.SERVER_ERROR, `不支持的协议: ${target.protocol as string}`)
  }
}
