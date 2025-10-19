/**
 * OAuth social login buttons component
 */

'use client'

import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'
import { useSearchParams } from 'next/navigation'
import { ROUTES } from '@/lib/constants'

/**
 * Google OAuth login button
 */
export function GoogleOAuthButton() {
  const search = useSearchParams()
  const handleGoogleLogin = async () => {
    const next = search?.get('next') || ROUTES.ADMIN_ROOT
    const callbackURL = next.startsWith('/') ? next : ROUTES.ADMIN_ROOT
    logger.info('Google OAuth login initiated', { callbackURL })
    try {
      const res = await fetch('/api/auth/sign-in/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'google', callbackURL }),
      })
      if (res.redirected) {
        window.location.href = res.url
        return
      }
      // Some handlers return JSON with { url } to navigate
      try {
        const data = await res.json()
        const url = data?.url
        if (url) {
          window.location.href = url
          return
        }
      } catch {}
      // Fallback: navigate to signin as a safe default
      window.location.href = ROUTES.SIGNIN
    } catch (e) {
      logger.error('Google OAuth error', { e })
    }
  }

  return (
    <Button type="button" variant="outline" onClick={handleGoogleLogin}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="0.98em"
        height="1em"
        viewBox="0 0 256 262"
      >
        <path
          fill="#4285f4"
          d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
        />
        <path
          fill="#34a853"
          d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
        />
        <path
          fill="#fbbc05"
          d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
        />
        <path
          fill="#eb4335"
          d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
        />
      </svg>
      <span>Google</span>
    </Button>
  )
}

/**
 * GitHub OAuth login button
 */
export function GitHubOAuthButton() {
  const search = useSearchParams()
  const handleGitHubLogin = async () => {
    const next = search?.get('next') || ROUTES.ADMIN_ROOT
    const callbackURL = next.startsWith('/') ? next : ROUTES.ADMIN_ROOT
    logger.info('GitHub OAuth login initiated', { callbackURL })
    try {
      const res = await fetch('/api/auth/sign-in/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'github', callbackURL }),
      })
      if (res.redirected) {
        window.location.href = res.url
        return
      }
      try {
        const data = await res.json()
        const url = data?.url
        if (url) {
          window.location.href = url
          return
        }
      } catch {}
      window.location.href = ROUTES.SIGNIN
    } catch (e) {
      logger.error('GitHub OAuth error', { e })
    }
  }

  return (
    <Button type="button" variant="outline" onClick={handleGitHubLogin}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
      </svg>
      <span>GitHub</span>
    </Button>
  )
}

/**
 * OAuth buttons container
 */
interface OAuthButtonsProps {
  providers?: ('google' | 'github')[]
}

export function OAuthButtons({ providers = ['google', 'github'] }: OAuthButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {providers.includes('google') && <GoogleOAuthButton />}
      {providers.includes('github') && <GitHubOAuthButton />}
    </div>
  )
}
