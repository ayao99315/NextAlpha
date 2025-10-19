import {createNavigation} from 'next-intl/navigation'
import React from 'react'
import {locales, localePrefix} from './config'
import {ROUTES, BLOCK_ROUTES} from '@/lib/constants'

// Map canonical routes to localized slugs (keep English for now)
export const pathnames = {
  [ROUTES.LANDING]: {
    en: '/',
    zh: '/',
  },
  [ROUTES.SIGNIN]: {
    en: '/signin',
    zh: '/signin',
  },
  [ROUTES.SIGNUP]: {
    en: '/signup',
    zh: '/signup',
  },
  [ROUTES.DOCS]: {
    en: '/docs',
    zh: '/docs',
  },
  [ROUTES.ADMIN_ROOT]: {
    en: '/admin',
    zh: '/admin',
  },
  [ROUTES.SETTING_ROOT]: {
    en: '/settings',
    zh: '/settings',
  },
  [BLOCK_ROUTES.ROOT]: {
    en: '/blocks',
    zh: '/blocks',
  },
  [BLOCK_ROUTES.AI_CHAT]: { en: '/blocks/ai-chat', zh: '/blocks/ai-chat' },
  [BLOCK_ROUTES.AI_IMAGE]: { en: '/blocks/ai-image', zh: '/blocks/ai-image' },
  [BLOCK_ROUTES.HERO]: { en: '/blocks/hero-section', zh: '/blocks/hero-section' },
  [BLOCK_ROUTES.PRICING]: { en: '/blocks/pricing', zh: '/blocks/pricing' },
  [BLOCK_ROUTES.SIGNIN]: { en: '/blocks/signin', zh: '/blocks/signin' },
  [BLOCK_ROUTES.SIGNUP]: { en: '/blocks/signup', zh: '/blocks/signup' },
  [BLOCK_ROUTES.DASHBOARD]: { en: '/blocks/dashboard', zh: '/blocks/dashboard' },
  [BLOCK_ROUTES.CTA]: { en: '/blocks/cta', zh: '/blocks/cta' },
  [BLOCK_ROUTES.FORBIDDEN]: { en: '/blocks/forbidden', zh: '/blocks/forbidden' },
  [BLOCK_ROUTES.NOT_FOUND]: { en: '/blocks/not-found', zh: '/blocks/not-found' },
  [BLOCK_ROUTES.UNAUTHORIZED]: { en: '/blocks/unauthorized', zh: '/blocks/unauthorized' },
}

const nav = createNavigation({locales: locales as unknown as string[], localePrefix, pathnames})

// Loosen types for broader compatibility across existing code (anchors/external links handled by native <a>)
export const redirect = nav.redirect
export const usePathname = nav.usePathname
export const useRouter = () => nav.useRouter() as unknown as {
  push: (href: any) => void
  replace: (href: any) => void
  refresh: () => void
  back: () => void
}

export const Link: any = (props: any) => {
  const BaseLink = (nav as any).Link
  return React.createElement(BaseLink, props)
}
