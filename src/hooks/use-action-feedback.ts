/**
 * Client-side UI side effects handler for Server Actions
 * Handles Toast notifications and other UI feedback based on ActionResult
 */

import { useEffect, useRef } from 'react'
import { useUIStore } from '@/lib/store/ui-store'
import type { ActionResult, ErrorShape } from '@/lib/utils/action-result'
import { logger } from '@/lib/logger'
import { useTranslations } from 'next-intl'
import { ERROR_I18N_KEYS } from '@/lib/constants/errors'

interface ActionFeedbackOptions {
  showSuccessToast?: boolean
  showErrorToast?: boolean
  successMessage?: string
  onSuccess?: (data: unknown) => void
  onError?: (error: ErrorShape) => void
}

/**
 * React hook to handle UI feedback for Server Actions
 * Consumes ActionResult and triggers appropriate UI side effects
 */
export function useActionFeedback(
  result: ActionResult<unknown> | null,
  options?: ActionFeedbackOptions
) {
  const { showToast } = useUIStore()
  const lastProcessedMessage = useRef<string>('')
  const lastProcessedTime = useRef<number>(0)
  const t = useTranslations()

  useEffect(() => {
    if (!result) return

    const now = Date.now()
    let messageToShow = ''

    if (result.success) {
      // 仅使用调用方提供的成功提示，避免破坏文案单一来源
      messageToShow = options?.successMessage || ''
    } else {
      // Prefer i18n message by code if available
      const codeKey = ERROR_I18N_KEYS[result.error.code]
      messageToShow = codeKey ? t(codeKey) : result.error.message
    }

    // 没有可展示的成功消息则仅回调，不弹 toast
    const shouldShowSuccessToast = result.success && !!options?.successMessage && options?.showSuccessToast !== false

    // Prevent duplicate processing of same message within 1 second
    if (messageToShow && messageToShow === lastProcessedMessage.current &&
      now - lastProcessedTime.current < 1000) {
      logger.info('🚫 Duplicate toast prevented:', messageToShow)
      return
    }

    // Mark this message as processed (仅记录非空消息)
    if (messageToShow) {
      lastProcessedMessage.current = messageToShow
      lastProcessedTime.current = now
    }

    logger.info('✅ Processing action feedback')

    if (result.success) {
      // Success handling
      if (shouldShowSuccessToast) {
        showToast(options!.successMessage!, 'success')
      }
      options?.onSuccess?.(result.data)
    } else {
      // Error handling
      if (options?.showErrorToast !== false) {
        showToast(messageToShow || result.error.message, 'error')
      }
      options?.onError?.(result.error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]) // Depend only on result; showToast is a stable reference from Zustand
}
