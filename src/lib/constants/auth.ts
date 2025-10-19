/**
 * Auth-related constants
 */

// Better Auth composes cookie name as `${cookiePrefix}${cookieName}` and the default prefix is 'better-auth.'
// We set session.cookieName = 'nextalpha-session', so the actual cookie is usually 'better-auth.nextalpha-session'.
// For safety, also include fallbacks when prefixing behavior changes.
export const AUTH_SESSION_COOKIE_CANDIDATES = [
  'better-auth.nextalpha-session', // expected
  'nextalpha-session',             // fallback if prefix disabled
  'better-auth.session_token',    // default name in some setups
] as const
