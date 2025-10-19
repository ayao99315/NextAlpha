import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { ROUTES, BLOCK_ROUTES, AUTH_SESSION_COOKIE_CANDIDATES } from '@/lib/constants'
import { locales, defaultLocale, localePrefix } from '@/i18n/config'
import { RBAC_RULES } from '@/config/security'

// Public prefixes in canonical form (without locale)
const PUBLIC_CANONICAL_PREFIXES: string[] = [
  ROUTES.DOCS,
]

function getRequiredRoles(pathname: string): string[] | null {
  const rule = RBAC_RULES.find((r) => pathname.startsWith(r.prefix))
  return rule ? rule.roles : null
}

const intl = createIntlMiddleware({
  locales: locales as unknown as string[],
  defaultLocale,
  localePrefix,
})

export async function middleware(req: NextRequest) {
  // 1) i18n normalization first
  const intlRes = intl(req)
  if (intlRes) {
    // If next-intl decides to redirect (e.g., add /en), return early
    const status = (intlRes as NextResponse).status
    if (status >= 300 && status < 400) return intlRes
  }

  // 2) Resolve URL after potential rewrite
  const rewritten = (intlRes as any)?.headers?.get?.('x-middleware-rewrite') as string | null
  const url = new URL(rewritten ?? req.url)
  const { pathname, search } = url

  // 3) Derive canonical path by stripping '/en' or '/zh'
  const canonicalPath = pathname.replace(/^\/(en|zh)(?=\/|$)/, '') || '/'

  // 4) Skip public assets and API routes early
  if (pathname.startsWith('/api')) return intlRes ?? NextResponse.next()

  // 5) Skip public canonical prefixes (e.g., docs)
  if (PUBLIC_CANONICAL_PREFIXES.some((p) => canonicalPath.startsWith(p))) {
    return intlRes ?? NextResponse.next()
  }

  // 6) RBAC only for protected areas (canonical)
  const needsRBAC = canonicalPath.startsWith('/admin') || canonicalPath.startsWith('/settings')
  if (!needsRBAC) return intlRes ?? NextResponse.next()

  // Fast path: check session cookie presence first (avoid network for most requests)
  const hasSessionCookie = AUTH_SESSION_COOKIE_CANDIDATES.some((name) => Boolean(req.cookies.get(name)?.value))
  const hasSession = hasSessionCookie
  let role: string | null = null

  // Unauthenticated → redirect to unauthorized page
  if (!hasSession) {
    const next = pathname + (search || '')
    const url = new URL(BLOCK_ROUTES.UNAUTHORIZED, req.nextUrl.origin)
    url.searchParams.set('next', next)
    return NextResponse.redirect(url)
  }

  // Role-based restriction via centralized RBAC rules (against canonicalPath)
  const required = getRequiredRoles(canonicalPath)
  if (required) {
    try {
      const sessionUrl = new URL('/api/auth/get-session', req.nextUrl.origin)
      const res = await fetch(sessionUrl, {
        headers: { cookie: req.headers.get('cookie') ?? '' },
        cache: 'no-store',
      })
      if (!res.ok) {
        const next = pathname + (search || '')
        const url = new URL(BLOCK_ROUTES.UNAUTHORIZED, req.nextUrl.origin)
        url.searchParams.set('next', next)
        return NextResponse.redirect(url)
      }
      const data = await res.json()
      role = data?.user?.role ?? null
    } catch {
      role = null
    }

    if (!role || !required.includes(role)) {
      const url = new URL(BLOCK_ROUTES.FORBIDDEN, req.nextUrl.origin)
      return NextResponse.redirect(url)
    }
  }

  return intlRes ?? NextResponse.next()
}

// Apply to all routes except _next, static files, and API
export const config = {
  matcher: ['/((?!_next|.*\\..*|api).*)'],
}
