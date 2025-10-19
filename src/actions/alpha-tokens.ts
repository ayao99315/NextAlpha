"use server"

import { withTransitionAction } from '@/lib/utils/action-result'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { getErrorMessage } from '@/lib/constants/errors'
import { getAlphaTokenList } from '@/lib/services/binance/alpha'

async function _getAlphaTokenListAction() {
  try {
    return await getAlphaTokenList()
  } catch (error) {
    if (ActionError.isActionError(error)) throw error
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      getErrorMessage(ACTION_ERRORS.SERVER_ERROR),
    )
  }
}

export const fetchAlphaTokenListAction = withTransitionAction(_getAlphaTokenListAction)

