/**
 * Provider-agnostic email sending layer (Resend-backed)
 */
import { getResend } from './client'
import { renderEmail } from './render'
import { logger } from '@/lib/logger'
import { ACTION_ERRORS, ActionError, type FieldErrors } from '@/lib/utils/action-error'
import { ENV_KEYS, getErrorMessage, isDevelopment } from '@/lib/constants'

export type SendEmailInput = {
  to: string | string[]
  subject: string
  jsx?: React.ReactElement
  html?: string
  text?: string
  cc?: string[]
  bcc?: string[]
  replyTo?: string
  headers?: Record<string, string>
  tags?: Record<string, string>
}

export type SendEmailResult = {
  ok: true
  provider: 'resend'
  id: string | null
}

function mapErrorToActionError(e: unknown): ActionError {
  const msg = e instanceof Error ? e.message : String(e)
  const lc = msg.toLowerCase()

  // Basic heuristics based on message/status codes
  if (/(401|unauthorized)/.test(lc)) {
    return new ActionError(ACTION_ERRORS.UNAUTHORIZED, getErrorMessage(ACTION_ERRORS.UNAUTHORIZED))
  }
  if (/(403|forbidden)/.test(lc)) {
    return new ActionError(ACTION_ERRORS.FORBIDDEN, getErrorMessage(ACTION_ERRORS.FORBIDDEN))
  }
  if (/(429|rate)/.test(lc)) {
    return new ActionError(ACTION_ERRORS.RATE_LIMITED, getErrorMessage(ACTION_ERRORS.RATE_LIMITED))
  }
  if (/(network|fetch failed|ecconnreset|enotfound|timeout)/.test(lc)) {
    return new ActionError(ACTION_ERRORS.NETWORK_ERROR, getErrorMessage(ACTION_ERRORS.NETWORK_ERROR))
  }
  return new ActionError(ACTION_ERRORS.SERVER_ERROR, getErrorMessage(ACTION_ERRORS.SERVER_ERROR))
}

/**
 * Send email via Resend with provider-agnostic input.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const from = process.env[ENV_KEYS.EMAIL_FROM]
  const dryRun = (process.env[ENV_KEYS.EMAIL_DRY_RUN] || '').toLowerCase() === 'true' || isDevelopment()

  if (!from) {
    const details: FieldErrors = { missing: [ENV_KEYS.EMAIL_FROM] }
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, getErrorMessage(ACTION_ERRORS.SERVER_ERROR), details)
  }

  // Pre-check provider key when not in dry-run
  if (!dryRun && !process.env[ENV_KEYS.RESEND_API_KEY]) {
    const details: FieldErrors = { missing: [ENV_KEYS.RESEND_API_KEY] }
    throw new ActionError(ACTION_ERRORS.SERVER_ERROR, getErrorMessage(ACTION_ERRORS.SERVER_ERROR), details)
  }

  // Build payload for provider
  const payload: Record<string, unknown> = {
    from,
    to: input.to,
    subject: input.subject,
    cc: input.cc,
    bcc:
      input.bcc ?? process.env[ENV_KEYS.EMAIL_BCC_DEFAULT]?.split(',').map(s => s.trim()).filter(Boolean),
    reply_to: input.replyTo ?? process.env[ENV_KEYS.EMAIL_REPLY_TO],
    headers: input.headers,
  }

  if (input.tags) {
    payload.tags = Object.entries(input.tags).map(([name, value]) => ({ name, value }))
  }

  try {
    // Render from JSX when provided
    if (input.jsx) {
      const { html, text } = renderEmail(input.jsx)
      payload.html = html
      payload.text = text
    } else {
      payload.html = input.html
      payload.text = input.text
    }

    if (dryRun) {
      logger.info('Email dry-run', { to: payload.to, subject: payload.subject, payload })
      return { ok: true, id: 'dry-run', provider: 'resend' }
    }

    const resend = getResend()
    type ResendResponse = { data?: { id?: string | null } | null; error?: { message?: string } | null }
    const res = (await resend.emails.send(payload as any)) as ResendResponse
    // Resend SDK returns { data: { id }, error?: { message } }
    if (res?.error?.message) {
      throw new Error(res.error.message)
    }
    const id = res?.data?.id ?? null
    logger.info('Email sent', { to: payload.to, subject: payload.subject, id })
    return { ok: true, id, provider: 'resend' }
  } catch (e) {
    logger.error('Email send failed', { error: e })
    throw mapErrorToActionError(e)
  }
}
