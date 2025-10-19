import { ENV_KEYS } from '@/lib/constants'
import type { BinanceAlphaConfig } from './types'

/**
 * Binance Alpha Market Data service configuration.
 * Provides shared metadata for server actions and data fetching utilities.
 * Docs: https://developers.binance.com/docs/alpha/market-data/rest-api/
 */
export const binanceAlphaConfig: BinanceAlphaConfig = {
  serviceName: 'binance-alpha',
  baseUrl: 'https://api.binance.com',
  docsUrl: 'https://developers.binance.com/docs/alpha/market-data/rest-api/',
  auth: {
    apiKeyEnv: ENV_KEYS.BINANCE_ALPHA_API_KEY,
    apiSecretEnv: ENV_KEYS.BINANCE_ALPHA_API_SECRET,
    headerKey: 'X-MBX-APIKEY',
    signatureAlgorithm: 'HMAC-SHA256',
  },
  endpoints: {
    tokenList: {
      method: 'GET',
      path: '/bapi/alpha/v1/public/token/list',
      description: 'Retrieve all Alpha board tokens with pagination metadata.',
      docsUrl: 'https://developers.binance.com/docs/alpha/market-data/rest-api/token-list',
      requiresSignature: true,
    },
    exchangeInfo: {
      method: 'GET',
      path: '/bapi/alpha/v1/public/exchange/info',
      description: 'Get Alpha exchange configuration, trading rules and symbol filters.',
      docsUrl: 'https://developers.binance.com/docs/alpha/market-data/rest-api/get-exchange-info',
      requiresSignature: true,
    },
  },
  defaultRecvWindowMs: 5000,
}

