"use server"

import { withTransitionAction } from '@/lib/utils/action-result'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { getErrorMessage } from '@/lib/constants/errors'
import { ai } from '@/lib/ai/core'

type ChatOnceInput = {
  prompt: string
  model?: string
}

async function _chatOnce(input: ChatOnceInput) {
  if (!input?.prompt || input.prompt.trim().length === 0) {
    throw new ActionError(ACTION_ERRORS.VALIDATION_ERROR, getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR))
  }

  const res = await ai.generateText({
    prompt: input.prompt,
    model: input.model,
    channel: 'vendor',
    platformHint: 'google',
  })
  return { text: res.text, usage: res.usage }
}

export const chatOnce = withTransitionAction(_chatOnce)
