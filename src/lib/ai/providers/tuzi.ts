/**
 * Tuzi provider: Google-style generateContent over Tuzi host with Bearer auth.
 * This provider currently implements minimal text generation using
 * generateContent (text-only). Image generation is handled in a route.
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import type { GenerateTextParams, GenerateTextResult, ProviderInitOptions, TextProvider } from './types'

export function createTuziProvider(opts: ProviderInitOptions): TextProvider {
  if (!opts?.apiKey) {
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, 'Tuzi provider misconfigured: missing API key')
  }
  const base = (opts.baseURL && opts.baseURL.replace(/\/+$/, '')) || 'https://api.tu-zi.com'
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${opts.apiKey}`,
    ...(opts.headers || {}),
  }

  return {
    async generateText(p: GenerateTextParams): Promise<GenerateTextResult> {
      const model = p.nativeModelId.startsWith('models/') ? p.nativeModelId : p.nativeModelId
      const url = `${base}/v1beta/${model}:generateContent`
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), p.timeoutMs ?? 30_000)
      try {
        const parts: Array<{ text: string }> = []
        if (p.system) parts.push({ text: p.system })
        parts.push({ text: p.prompt })
        const body = { contents: [{ role: 'user', parts }] }
        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: p.signal ?? controller.signal })
        const raw = await res.text()
        const data: unknown = raw ? JSON.parse(raw) : null
        if (!res.ok) {
          const msg = (data as { error?: { message?: string } } | null)?.error?.message || raw || `Tuzi generateContent failed (${res.status})`
          throw new ActionError(res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR, msg)
        }
        const d = data as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> } | null
        const text: string = d?.candidates?.[0]?.content?.parts?.map((x) => x?.text).filter(Boolean).join('\n') ?? ''
        return { text, raw: data }
      } finally {
        clearTimeout(timeout)
      }
    },
    async *streamText(_p: GenerateTextParams): AsyncIterable<string> {
      // TODO: implement real streaming if Tuzi exposes an SSE endpoint
      throw new ActionError(ACTION_ERRORS.SERVER_ERROR, 'Tuzi streaming is not implemented')
    },
  }
}
