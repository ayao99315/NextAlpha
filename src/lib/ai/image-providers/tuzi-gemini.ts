import 'server-only'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import type { ImageProvider, ImageGenParams, ImageGenResult } from './types'
import { ENV_KEYS } from '@/lib/constants/env'

export function createTuziGeminiImageProvider(): ImageProvider {
  const apiKey = process.env[ENV_KEYS.TUZI_API_KEY]
  if (!apiKey) {
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, `缺少平台 tuzi 的 API Key 配置（请设置 ${ENV_KEYS.TUZI_API_KEY}）`)
  }
  const base = 'https://api.tu-zi.com'

  return {
    async generate(params: ImageGenParams): Promise<ImageGenResult> {
      const modelId = (params.model || 'gemini-2.5-flash-image').trim()
      const modelPath = modelId.startsWith('models/') ? modelId : `models/${modelId}`
      const url = `${base}/v1beta/${modelPath}:generateContent`
      const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = []
      const cleaned = params.imageBase64 ? params.imageBase64.replace(/^data:image\/[^;]+;base64,/, '') : undefined
      if (cleaned) parts.push({ inlineData: { mimeType: 'image/png', data: cleaned } })
      parts.push({ text: params.prompt })
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 60_000)
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({ contents: [{ role: 'user', parts }] }),
          signal: controller.signal,
        })
        const raw = await res.text()
        let data: unknown = null
        try { data = raw ? JSON.parse(raw) : null } catch {}
        if (!res.ok) {
          const msg = (data as { error?: { message?: string } } | null)?.error?.message || raw || `Tuzi 请求失败 (${res.status})`
          throw new ActionError(res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR, msg)
        }
        type TuziResponse = {
          candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }>
          data?: Array<{ url?: string }>
        }
        const d = data as TuziResponse | null
        const partsOut = d?.candidates?.[0]?.content?.parts || []
        const inline = partsOut.find((p) => p?.inlineData?.data)
        const b64 = inline?.inlineData?.data
        const urlFromData: string | undefined = Array.isArray(d?.data) ? d?.data?.[0]?.url : undefined
        return { imageBase64: b64, imageUrl: urlFromData, raw: data }
      } finally {
        clearTimeout(timeout)
      }
    },
  }
}
