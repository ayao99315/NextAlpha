/**
 * OpenAI-compatible provider (works for OpenAI and most aggregators).
 * Implements minimal text generation via chat.completions, with a
 * fallback attempt to /responses when chat is unavailable.
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import type { GenerateTextParams, GenerateTextResult, ProviderInitOptions, TextProvider } from './types'
import { readSSEPayloads } from './sse'

export function createOpenAIProvider(opts: ProviderInitOptions): TextProvider {
  if (!opts?.apiKey) {
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, 'OpenAI provider misconfigured: missing API key')
  }

  const base = (opts.baseURL && opts.baseURL.replace(/\/+$/, '')) || 'https://api.openai.com/v1'
  const commonHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${opts.apiKey}`,
    ...(opts.headers || {}),
  }

  async function postJSON(url: string, body: unknown, signal?: AbortSignal) {
    const res = await fetch(url, {
      method: 'POST',
      headers: commonHeaders,
      body: JSON.stringify(body),
      signal,
    })
    const raw = await res.text()
    let data: unknown = null
    try {
      data = raw ? JSON.parse(raw) : null
    } catch {
      // noop
    }
    return { res, data, raw }
  }

  async function tryChatCompletions(p: GenerateTextParams, signal?: AbortSignal): Promise<GenerateTextResult> {
    const url = `${base}/chat/completions`
    const messages: Array<{ role: 'system' | 'user'; content: string }> = []
    if (p.system) messages.push({ role: 'system', content: p.system })
    messages.push({ role: 'user', content: p.prompt })
    const body = {
      model: p.nativeModelId,
      messages,
      temperature: p.temperature ?? undefined,
      max_tokens: p.maxTokens ?? undefined,
      stream: false,
    }
    const { res, data, raw } = await postJSON(url, body, signal ?? p.signal)
    if (!res.ok) {
      if (res.status === 404) throw new Error('NOT_FOUND')
      const msg = (data as { error?: { message?: string } } | null)?.error?.message || raw || `OpenAI chat.completions failed (${res.status})`
      throw new ActionError(res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR, msg)
    }
    const d = data as {
      choices?: Array<{ message?: { content?: string } }>
      usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number }
    } | null
    const text: string = d?.choices?.[0]?.message?.content ?? ''
    const usage = d?.usage
      ? {
          promptTokens: d.usage.prompt_tokens,
          completionTokens: d.usage.completion_tokens,
          totalTokens: d.usage.total_tokens,
        }
      : undefined
    return { text, usage, raw: data }
  }

  async function tryResponses(p: GenerateTextParams, signal?: AbortSignal): Promise<GenerateTextResult> {
    const url = `${base}/responses`
    // Many providers differ on exact schema; use a permissive input shape
    const body = {
      model: p.nativeModelId,
      input: typeof p.system === 'string' && p.system.length > 0 ? `${p.system}\n\n${p.prompt}` : p.prompt,
      temperature: p.temperature ?? undefined,
      max_output_tokens: p.maxTokens ?? undefined,
    }
    const { res, data, raw } = await postJSON(url, body, signal ?? p.signal)
    if (!res.ok) {
      const msg = (data as { error?: { message?: string } } | null)?.error?.message || raw || `OpenAI responses failed (${res.status})`
      throw new ActionError(res.status === 429 ? ACTION_ERRORS.RATE_LIMITED : ACTION_ERRORS.SERVER_ERROR, msg)
    }
    // Try common text extraction patterns
    const d = data as {
      output_text?: string
      choices?: Array<{ message?: { content?: string } }>
      output?: Array<{ content?: string; text?: string }>
      usage?: { input_tokens?: number; output_tokens?: number; total_tokens?: number }
    } | null
    let text: string = d?.output_text ?? ''
    if (!text && Array.isArray(d?.choices)) text = d?.choices?.[0]?.message?.content ?? ''
    if (!text && Array.isArray(d?.output)) {
      const first = d.output[0]
      text = first?.content ?? first?.text ?? ''
    }
    const usage = d?.usage
      ? {
          promptTokens: d.usage?.input_tokens,
          completionTokens: d.usage?.output_tokens,
          totalTokens: d.usage?.total_tokens,
        }
      : undefined
    return { text, usage, raw: data }
  }

  return {
    async generateText(params: GenerateTextParams): Promise<GenerateTextResult> {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 30_000)
      try {
        try {
          return await tryChatCompletions(params, controller.signal)
        } catch (e) {
          if (e instanceof Error && e.message === 'NOT_FOUND') {
            // Fallback to responses API for providers that only expose it
            return await tryResponses(params, controller.signal)
          }
          throw e
        }
      } finally {
        clearTimeout(timeout)
      }
    },
    async *streamText(params: GenerateTextParams): AsyncIterable<string> {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), params.timeoutMs ?? 30_000)
      try {
        const url = `${base}/chat/completions`
        const messages: Array<{ role: 'system' | 'user'; content: string }> = []
        if (params.system) messages.push({ role: 'system', content: params.system })
        messages.push({ role: 'user', content: params.prompt })
        const body = { model: params.nativeModelId, messages, temperature: params.temperature ?? undefined, max_tokens: params.maxTokens ?? undefined, stream: true }
        const res = await fetch(url, { method: 'POST', headers: commonHeaders, body: JSON.stringify(body), signal: controller.signal })
        for await (const payload of readSSEPayloads(res)) {
          if (payload === '[DONE]') continue
          try {
            const json = JSON.parse(payload) as { choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }> }
            const delta: string = json?.choices?.[0]?.delta?.content || json?.choices?.[0]?.message?.content || ''
            if (delta) yield delta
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
