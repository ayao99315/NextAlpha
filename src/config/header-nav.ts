import { ROUTES, BLOCK_ROUTES } from '@/lib/constants'

/**
 * Navigation link schema for site header.
 * NOTE: Use i18n key instead of hard-coded label to avoid duplication.
 */
export interface HeaderNavLink {
  /** i18n key consumed via next-intl, e.g. 'header.nav.docs' */
  labelKey: string
  /** Canonical href path without locale prefix. */
  href: string
  /** Mark external link to add rel/target if needed in future. */
  external?: boolean
}

/**
 * Primary navigation links shown in the global header.
 * Keep order aligned with landing page sections.
 */
export const HEADER_NAV: HeaderNavLink[] = [
  // Use canonical route; i18n Link adds locale prefix automatically
  { labelKey: 'header.nav.docs', href: ROUTES.DOCS },
  { labelKey: 'header.nav.blocks', href: BLOCK_ROUTES.ROOT },
]
