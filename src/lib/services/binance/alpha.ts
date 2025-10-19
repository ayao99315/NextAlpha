import { logger } from '@/lib/logger'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { getErrorMessage } from '@/lib/constants/errors'

const ALPHA_TOKEN_LIST_URL =
  'https://www.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/cex/alpha/all/token/list'

type RawAlphaToken = Record<string, unknown>

type AlphaTokenListPayload =
  | RawAlphaToken[]
  | {
      tokenList?: RawAlphaToken[]
      list?: RawAlphaToken[]
      tokens?: RawAlphaToken[]
      [key: string]: unknown
    }

type AlphaTokenListResponse = {
  code?: string
  message?: string
  success?: boolean
  data?: AlphaTokenListPayload
  [key: string]: unknown
}

export interface AlphaTokenListResult {
  tokens: RawAlphaToken[]
  raw: AlphaTokenListResponse
}

function extractTokens(data: AlphaTokenListPayload | undefined): RawAlphaToken[] {
  if (!data) return []
  if (Array.isArray(data)) return data

  const potentialLists = [data.tokenList, data.list, data.tokens]
  for (const list of potentialLists) {
    if (Array.isArray(list)) return list
  }
  // Fallback: when payload is an object with numeric keys
  const values = Object.values(data).filter((value): value is RawAlphaToken => typeof value === 'object' && value !== null)
  if (values.length && values.every((value) => !Array.isArray(value))) {
    return values as RawAlphaToken[]
  }
  return []
}

/**
 * Fetch Alpha board token list from Binance public API.
 * The endpoint is public and does not require API key authentication.
 */
export async function getAlphaTokenList(): Promise<AlphaTokenListResult> {
  let response: Response
  try {
    response = await fetch(ALPHA_TOKEN_LIST_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NextAlpha/1.0 (+https://nextalpha.dev)',
        'Accept': 'application/json',
      },
      cache: 'no-store',
    })
  } catch (error) {
    logger.error('Failed to reach Binance Alpha token endpoint', {
      error,
      endpoint: ALPHA_TOKEN_LIST_URL,
    })
    throw new ActionError(
      ACTION_ERRORS.NETWORK_ERROR,
      getErrorMessage(ACTION_ERRORS.NETWORK_ERROR),
    )
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    logger.error('Binance Alpha token endpoint returned non-OK status', {
      status: response.status,
      statusText: response.statusText,
      bodySnippet: body.slice(0, 512),
    })
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      getErrorMessage(ACTION_ERRORS.SERVER_ERROR),
      { status: response.status },
    )
  }

  let payload: AlphaTokenListResponse
  try {
    payload = (await response.json()) as AlphaTokenListResponse
  } catch (error) {
    logger.error('Failed to parse Binance Alpha token response as JSON', { error })
    throw new ActionError(
      ACTION_ERRORS.SERVER_ERROR,
      getErrorMessage(ACTION_ERRORS.SERVER_ERROR),
    )
  }

  const tokens = extractTokens(payload.data)
  return { tokens, raw: payload }
}

