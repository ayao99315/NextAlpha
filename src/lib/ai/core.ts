import 'server-only'
/**
 * Core facade: generateText (Phase 1)
 */
import { logger } from '@/lib/logger'
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import { AI_MODELS } from '@/lib/constants'
import { getAIDefaults } from '@/lib/ai/config'
import { resolve, type ResolveParams } from './router'
import { getTextProvider } from './factory'
import type { GenerateTextResult } from './providers'

export type GenerateTextInput = {
  prompt: string
  model?: string
  system?: string
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
  channel?: 'auto' | 'vendor' | 'aggregator'
  platformHint?: Parameters<typeof resolve>[0]['platformHint']
}

export type AIUsage = {
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
  costUSD?: number
}

export type GenerateTextOutput = {
  text: string
  usage?: AIUsage
  meta?: Record<string, unknown>
}

async function _generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
  const startedAt = Date.now()
  if (!input?.prompt || input.prompt.trim().length === 0) {
    throw new ActionError(ACTION_ERRORS.VALIDATION_ERROR, 'prompt 不能为空')
  }

  const model = input.model || AI_MODELS.DEFAULT

  const resolved = resolve({
    logicalModel: model,
    channel: input.channel || 'auto',
    platformHint: input.platformHint,
  } as ResolveParams)

  const provider = getTextProvider(resolved)

  try {
    const defaults = getAIDefaults()
    // Log effective parameters for diagnosis
    logger.debug('ai.generateText params', {
      model,
      resolvedPlatform: resolved.platformId,
      nativeModel: resolved.nativeModelId,
      timeoutMs: input.timeoutMs ?? defaults.timeoutMs,
      maxTokens: input.maxTokens ?? defaults.maxTokens,
      temperature: input.temperature ?? defaults.temperature,
      channel: resolved.channel,
    })
    const result: GenerateTextResult = await provider.generateText({
      nativeModelId: resolved.nativeModelId,
      prompt: input.prompt,
      system: input.system,
      temperature: input.temperature ?? defaults.temperature,
      maxTokens: input.maxTokens ?? defaults.maxTokens,
      timeoutMs: input.timeoutMs ?? defaults.timeoutMs,
    })

    const duration = Date.now() - startedAt
    logger.info('ai.generateText completed', {
      platform: resolved.platformId,
      protocol: resolved.protocol,
      model,
      nativeModel: resolved.nativeModelId,
      usage: result.usage,
      duration_ms: duration,
    })

    return { text: result.text, usage: result.usage, meta: { platform: resolved.platformId, model } }
  } catch (err) {
    const duration = Date.now() - startedAt
    logger.error('ai.generateText failed', { err, duration_ms: duration })
    if (ActionError.isActionError(err)) throw err
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, 'AI 请求失败')
  }
}

export const ai = {
  generateText: _generateText,
}
