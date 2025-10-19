/**
 * Shared types for application-wide configuration.
 * Keep this file framework-agnostic and UI-agnostic.
 */

export type SocialLinks = Partial<{
  github: string
  twitter: string
  discord: string
  youtube: string
  facebook: string
  linkedin: string
  instagram: string
  tiktok: string
  wechat: string
}>

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface ApiEndpointConfig {
  method: HttpMethod
  path: string
  description?: string
  docsUrl?: string
  requiresSignature?: boolean
}

export interface ExternalApiAuthConfig {
  apiKeyEnv: string
  apiSecretEnv?: string
  headerKey?: string
  signatureAlgorithm?: 'HMAC-SHA256'
}

export interface BinanceAlphaConfig {
  serviceName: 'binance-alpha'
  baseUrl: string
  docsUrl: string
  auth: ExternalApiAuthConfig
  endpoints: {
    tokenList: ApiEndpointConfig
    exchangeInfo: ApiEndpointConfig
  }
  defaultRecvWindowMs: number
}

export interface ThemeConfig {
  /** Predefined theme token name. */
  defaultTheme: 'default' | 'blue' | 'green' | 'amber' | 'neutral'
  /** Allow end-users to switch theme at runtime. */
  enableSwitch: boolean
}

export interface ModeConfig {
  /** Light/Dark/System preference. */
  defaultMode: 'light' | 'dark' | 'system'
  /** Allow end-users to toggle color scheme. */
  enableSwitch: boolean
}

export interface ImageConfig {
  /** Open Graph image path for social sharing. */
  ogImage?: string
  /** Logo used in light mode. */
  logoLight?: string
  /** Logo used in dark mode. */
  logoDark?: string
}

export interface MetadataConfig {
  theme: ThemeConfig
  mode: ModeConfig
  images?: ImageConfig
  social?: SocialLinks
}

export interface FeatureFlags {
  /** Example features; extend safely when new toggles are introduced. */
  enableUpgradeCard?: boolean
  enableUpdateAvatar?: boolean
  enableTurnstileCaptcha?: boolean
  enableCrispChat?: boolean
}

export interface RoutesConfig {
  /** Default redirect after successful login. */
  defaultLoginRedirect: string
}

export interface AnalyticsConfig {
  enableVercelAnalytics?: boolean
  enableSpeedInsights?: boolean
}

export interface AuthConfig {
  enableGoogleLogin?: boolean
  enableGithubLogin?: boolean
  enableCredentialLogin?: boolean
}

export interface I18nLocale {
  flag?: string
  name: string
}

export interface I18nConfig {
  defaultLocale: string
  locales: Record<string, I18nLocale>
}

export interface BlogConfig {
  enable?: boolean
  paginationSize?: number
  relatedPostsSize?: number
}

export interface DocsConfig {
  enable?: boolean
}

export interface MailConfig {
  provider?: 'resend' | 'smtp' | 'none'
  fromEmail?: string
}

export interface NewsletterConfig {
  enable?: boolean
  provider?: 'resend' | 'none'
  autoSubscribeAfterSignUp?: boolean
}

export interface StorageConfig {
  enable?: boolean
  provider?: 's3' | 'supabase' | 'none'
}

export type PaymentType = 'subscription' | 'one_time'
export type PlanInterval = 'month' | 'year' | 'lifetime'

export interface PriceItem {
  /** One-time or subscription. */
  type: PaymentType
  /** Provider-specific price id (e.g., Stripe price id). */
  priceId: string
  /** Amount in minor units (e.g., cents). */
  amount: number
  currency: string
  /** Subscription interval when type === 'subscription'. */
  interval?: Exclude<PlanInterval, 'lifetime'>
  /** Allow using promotion code at checkout. */
  allowPromotionCode?: boolean
}

export interface PlanCreditsConfig {
  enable?: boolean
  amount?: number
  expireDays?: number
}

export interface PricePlan {
  id: string
  prices: PriceItem[]
  isFree: boolean
  isLifetime: boolean
  popular?: boolean
  credits?: PlanCreditsConfig
}

export interface PriceConfig {
  plans: Record<string, PricePlan>
}

export interface CreditPackagePrice {
  priceId: string
  amount: number
  currency: string
  allowPromotionCode?: boolean
}

export interface CreditPackage {
  id: string
  popular?: boolean
  credits: number
  expireDays?: number
  price: CreditPackagePrice
}

export interface CreditsConfig {
  enableCredits: boolean
  enablePackagesForFreePlan?: boolean
  registerGiftCredits?: {
    enable: boolean
    credits: number
    expireDays?: number
  }
  packages: Record<string, CreditPackage>
}

export interface WebsiteConfig {
  metadata: MetadataConfig
  features?: FeatureFlags
  routes: RoutesConfig
  analytics?: AnalyticsConfig
  auth?: AuthConfig
  i18n?: I18nConfig
  blog?: BlogConfig
  docs?: DocsConfig
  mail?: MailConfig
  newsletter?: NewsletterConfig
  storage?: StorageConfig
  payment?: { provider?: 'stripe' | 'none' }
  price?: PriceConfig
  credits?: CreditsConfig
}
