/** Provider shared types (no external deps) */

export type ProviderInitOptions = {
  baseURL?: string
  apiKey: string
  headers?: Record<string, string>
}

export type GenerateTextParams = {
  nativeModelId: string
  prompt: string
  system?: string
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
  /** Abort signal for cancellation */
  signal?: AbortSignal
}

export type ProviderUsage = {
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
  costUSD?: number
}

export type GenerateTextResult = {
  text: string
  usage?: ProviderUsage
  raw?: unknown
}

export interface TextProvider {
  /**
   * Minimal text generation API used by core.
   * Implementations should call the underlying ai-sdk provider.
   */
  generateText(params: GenerateTextParams): Promise<GenerateTextResult>
  /**
   * Streaming text generation. Returns async iterator of text deltas.
   * Provider must handle its own HTTP streaming/SSE parsing.
   */
  streamText?(params: GenerateTextParams): AsyncIterable<string>
}
