/**
 * Google Generative AI provider wrapper (placeholder implementation)
 * Replace internals with @ai-sdk/google when wiring real calls.
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import type { GenerateTextParams, GenerateTextResult, ProviderInitOptions, TextProvider } from './types'
import { readSSEPayloads } from './sse'

export function createGoogleProvider(opts: ProviderInitOptions): TextProvider {
  if (!opts?.apiKey) {
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      'Google provider misconfigured: missing API key'
    )
  }

  const base = (opts.baseURL && opts.baseURL.replace(/\/$/, '')) || 'https://generativelanguage.googleapis.com'

  return {
    async generateText(params: GenerateTextParams): Promise<GenerateTextResult> {
      // Build model path without encoding slashes
      const modelPath = params.nativeModelId.startsWith('models/')
        ? params.nativeModelId
        : `models/${params.nativeModelId}`
      const url = `${base}/v1beta/${modelPath}:generateContent?key=${opts.apiKey}`
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 30_000)
      try {
        const body: Record<string, unknown> = {
          contents: [
            { role: 'user', parts: [{ text: params.prompt }] },
          ],
          generationConfig: {
            temperature: params.temperature ?? 0.7,
            maxOutputTokens: params.maxTokens ?? 1024,
          },
        }
        if (params.system) {
          body.systemInstruction = { role: 'system', parts: [{ text: params.system }] }
        }

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
          body: JSON.stringify(body),
          signal: params.signal ?? controller.signal,
          // Note: do not set keepalive or credentials for server-side fetch
        })
        const raw = await res.text()
        let data: unknown = null
        try {
          data = raw ? JSON.parse(raw) : null
        } catch {
          // Gracefully handle invalid/partial JSON
          const code = res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR
          throw new ActionError(code, 'Google API returned invalid JSON response')
        }

        if (!res.ok) {
          const code = res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR
          const message = (data as { error?: { message?: string } } | null)?.error?.message || `Google API request failed (status ${res.status})`
          throw new ActionError(code, message)
        }

        const d = data as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
          usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; totalTokenCount?: number }
          error?: { message?: string }
        } | null
        const text: string = d?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
        const usage = d?.usageMetadata
          ? {
              promptTokens: d.usageMetadata.promptTokenCount,
              completionTokens: d.usageMetadata.candidatesTokenCount,
              totalTokens: d.usageMetadata.totalTokenCount,
            }
          : undefined
        return { text, usage, raw: data }
      } finally {
        clearTimeout(timeout)
      }
    },
    async *streamText(params: GenerateTextParams): AsyncIterable<string> {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 30_000)
      try {
        const base = (opts.baseURL && opts.baseURL.replace(/\/$/, '')) || 'https://generativelanguage.googleapis.com'
        const modelPath = params.nativeModelId.startsWith('models/') ? params.nativeModelId : `models/${params.nativeModelId}`
        const url = `${base}/v1beta/${modelPath}:streamGenerateContent?alt=sse&key=${opts.apiKey}`
        const parts: Array<{ text: string }> = []
        if (params.system) parts.push({ text: params.system })
        parts.push({ text: params.prompt })
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }, body: JSON.stringify({ contents: [{ role: 'user', parts }] }), signal: params.signal ?? controller.signal })
        for await (const payload of readSSEPayloads(res)) {
          try {
            const json = JSON.parse(payload) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
            const partsOut = json?.candidates?.[0]?.content?.parts || []
            for (const p of partsOut) {
              const t = p?.text
              if (t) yield String(t)
            }
          } catch {
            // ignore malformed chunk
          }
        }
      } finally {
        clearTimeout(timeout)
      }
    },
  }
}
