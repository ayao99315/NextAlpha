/**
 * Settings Server Actions
 * Profile update (name only)
 */
'use server'

import { db } from '@/db'
import { user as userTable, userNameField } from '@/lib/schemas'
import { getCachedUser } from '@/lib/auth/session'
import { withFormAction } from '@/lib/utils/action-result'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { getErrorMessage } from '@/lib/constants'
import { eq } from 'drizzle-orm'

async function _updateProfileName(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim()
  // Zod validation for username using unified field schema
  const parsed = userNameField.safeParse(name)
  if (!parsed.success) {
    // Collect human-readable error messages from Zod issues
    const messages = parsed.error.issues.map((iss) => iss.message)
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR),
      { name: messages }
    )
  }

  const me = await getCachedUser()
  if (!me) {
    throw new ActionError(
      ACTION_ERRORS.UNAUTHORIZED,
      getErrorMessage(ACTION_ERRORS.UNAUTHORIZED)
    )
  }

  const updated = await db
    .update(userTable)
    .set({ name: parsed.data, updatedAt: new Date() })
    .where(eq(userTable.id, me.id))
    .returning()

  return { user: updated[0] }
}

export const updateProfileName = withFormAction(_updateProfileName)
