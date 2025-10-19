/**
 * Anthropic protocol provider wrapper (placeholder implementation)
 * Replace internals with @ai-sdk/anthropic when wiring real calls.
 */
import { ACTION_ERRORS, ActionError } from '@/lib/utils/action-error'
import type { GenerateTextParams, GenerateTextResult, ProviderInitOptions, TextProvider } from './types'

export function createAnthropicProvider(opts: ProviderInitOptions): TextProvider {
  if (!opts?.apiKey) {
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      'Anthropic provider misconfigured: missing API key'
    )
  }

  return {
    async generateText(_params: GenerateTextParams): Promise<GenerateTextResult> {
      // Placeholder: real implementation should call @ai-sdk/anthropic
      throw new ActionError(
        ACTION_ERRORS.SERVER_ERROR,
        'Anthropic provider not implemented yet. Please wire @ai-sdk/anthropic.'
      )
    },
  }
}
