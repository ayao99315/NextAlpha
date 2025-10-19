import 'server-only'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import type { ImageProvider, ImageGenParams, ImageGenResult } from './types'
import { ENV_KEYS } from '@/lib/constants/env'

/**
 * Volcengine Ark: Doubao-Seedream-4.0 image generation provider.
 * NOTE: This is a minimal adapter. Please ensure ENV is set:
 * - VOLCENGINE_ARK_API_BASE (e.g., https://ark.cn-beijing.volces.com)
 * - VOLCENGINE_ARK_API_KEY  (Ark API Key)
 * - VOLCENGINE_SEEDREAM_MODEL_ID (official model id from console)
 *
 * The exact request/response format should follow Volcengine docs.
 * Here we implement a pragmatic JSON POST with prompt + optional image.
 */
export function createSeedreamImageProvider(): ImageProvider {
  // Normalize base: allow user to provide with or without /api or /api/v3
  const rawBase = (process.env[ENV_KEYS.VOLCENGINE_ARK_API_BASE] || '').replace(/\/+$/, '')
  let baseRoot = rawBase
  // Strip a trailing /api or /api/vX segment if present to avoid duplication
  const apiSuffixMatch = baseRoot.match(/\/(api)(?:\/(v\d+))?$/)
  if (apiSuffixMatch) {
    baseRoot = baseRoot.replace(/\/(api)(?:\/(v\d+))?$/, '')
  }
  const apiKey = process.env[ENV_KEYS.VOLCENGINE_ARK_API_KEY]
  const defaultModel = process.env[ENV_KEYS.VOLCENGINE_SEEDREAM_MODEL_ID]
  if (!baseRoot || !apiKey) {
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      `缺少火山方舟配置：请设置 ${ENV_KEYS.VOLCENGINE_ARK_API_BASE} 与 ${ENV_KEYS.VOLCENGINE_ARK_API_KEY}`
    )
  }

  // Official endpoint per docs
  const endpointPath = '/api/v3/images/generations'

  return {
    async generate(params: ImageGenParams): Promise<ImageGenResult> {
      const modelId = (params.model || defaultModel || '').trim()
      if (!modelId) {
        throw new ActionError(ACTION_ERRORS.VALIDATION_ERROR, '未配置 Doubao Seedream 模型 ID')
      }
      const url = `${baseRoot}${endpointPath}`
      const cleaned = params.imageBase64 ? params.imageBase64.replace(/^data:image\/[^;]+;base64,/, '') : undefined
      // Follow official request shape; prefer URL when provided.
      const body: Record<string, unknown> = {
        model: modelId,
        prompt: params.prompt,
        size: params.size || '2K',
        sequential_image_generation: 'disabled',
        stream: false,
        response_format: params.responseFormat || 'url',
        watermark: params.watermark !== false,
      }
      if (params.imageUrl && typeof params.imageUrl === 'string') {
        body.image = params.imageUrl
      } else if (cleaned) {
        // Some APIs may accept data URL; if not, backend will error out clearly.
        body.image = `data:image/png;base64,${cleaned}`
      }
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 60_000)
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        })
        const raw = await res.text()
        let data: unknown = null
        try { data = raw ? JSON.parse(raw) : null } catch {}
        if (!res.ok) {
          const errMsg = (data as { error?: { message?: string } } | null)?.error?.message
          const msg = errMsg || raw || `Seedream 请求失败 (${res.status})`
          throw new ActionError(res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR, msg)
        }
        // Official response example: { data: [{ url, size }] }
        const d = data as {
          image?: { base64?: string }
          data?: Array<{ url?: string }> | { image_base64?: string; url?: string }
          result?: { image_base64?: string }
          image_url?: string
        } | null
        const b64 = d?.image?.base64 || (Array.isArray(d?.data) ? undefined : (d?.data as { image_base64?: string } | undefined)?.image_base64) || d?.result?.image_base64
        const urlFromData: string | undefined = Array.isArray(d?.data) ? d?.data?.[0]?.url : d?.image_url || (d?.data as { url?: string } | undefined)?.url
        return { imageBase64: b64, imageUrl: urlFromData, raw: data }
      } finally {
        clearTimeout(timeout)
      }
    },
  }
}
