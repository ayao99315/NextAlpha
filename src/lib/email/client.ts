/**
 * Resend client singleton (server-only)
 */
import { Resend } from 'resend'
import { requireEnv } from '@/lib/constants'
import type { EnvKey } from '@/lib/constants'

let _client: Resend | null = null

/** Get singleton Resend client */
export function getResend(): Resend {
  if (_client) return _client
  // NOTE: requireEnv expects key name, not the env var value alias
  _client = new Resend(requireEnv('RESEND_API_KEY' as EnvKey))
  return _client
}
