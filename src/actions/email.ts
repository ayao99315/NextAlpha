'use server'

import { withTransitionAction } from '@/lib/utils/action-result'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { getErrorMessage, EMAIL_SUBJECTS } from '@/lib/constants'
import { getCachedUser } from '@/lib/auth/session'
import { sendEmail } from '@/lib/email/send'
import { WelcomeEmail } from '@/components/email-templates/welcome'

/**
 * Send a test email using the welcome template.
 * Only ADMIN can call this action.
 */
async function _sendTestEmail(to: string) {
  const me = await getCachedUser()
  if (!me || me.role !== 'ADMIN') {
    throw new ActionError(
      ACTION_ERRORS.FORBIDDEN,
      getErrorMessage(ACTION_ERRORS.FORBIDDEN)
    )
  }

  const email = String(to || '').trim()
  if (!email || !email.includes('@')) {
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR),
      { to: ['请输入有效的邮箱地址'] }
    )
  }

  const jsx = WelcomeEmail({ userName: me.name || 'Admin' })
  return sendEmail({
    to: email,
    subject: EMAIL_SUBJECTS.WELCOME,
    jsx,
    tags: { type: 'test', source: 'action' },
  })
}

export const sendTestEmail = withTransitionAction(_sendTestEmail)

