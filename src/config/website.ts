/**
 * Application configuration (site-level).
 * This file centralizes brand, features, integrations and pricing presets.
 */

import { ROUTES } from '@/lib/constants'
import type { WebsiteConfig } from './types'

export const websiteConfig: WebsiteConfig = {
  metadata: {
    theme: {
      defaultTheme: 'default',
      enableSwitch: true,
    },
    mode: {
      defaultMode: 'system',
      enableSwitch: true,
    },
    images: {
      ogImage: '/og.png',
      logoLight: '/logo.png',
      logoDark: '/logo-dark.png',
    },
    social: {
      github: 'https://github.com/your-repo/nextalpha',
      twitter: '',
      discord: '',
      youtube: '',
    },
  },

  features: {
    enableUpgradeCard: true,
    enableUpdateAvatar: true,
    enableTurnstileCaptcha: false,
    enableCrispChat: false,
  },

  routes: {
    defaultLoginRedirect: ROUTES.ADMIN_ROOT,
  },

  analytics: {
    enableVercelAnalytics: false,
    enableSpeedInsights: false,
  },

  auth: {
    enableGoogleLogin: true,
    enableGithubLogin: true,
    enableCredentialLogin: true,
  },

  i18n: {
    defaultLocale: 'zh-CN',
    locales: {
      'zh-CN': { flag: '🇨🇳', name: '中文' },
      'en-US': { flag: '🇺🇸', name: 'English' },
    },
  },

  blog: {
    enable: false,
    paginationSize: 6,
    relatedPostsSize: 3,
  },

  docs: {
    enable: false,
  },

  mail: {
    provider: 'resend',
    fromEmail: 'noreply@nextalpha.dev',
  },

  newsletter: {
    enable: false,
    provider: 'resend',
    autoSubscribeAfterSignUp: false,
  },

  storage: {
    enable: false,
    provider: 'none',
  },

  payment: {
    provider: 'none',
  },

  price: {
    plans: {
      free: {
        id: 'free',
        prices: [],
        isFree: true,
        isLifetime: false,
        credits: { enable: true, amount: 50, expireDays: 30 },
      },
      pro: {
        id: 'pro',
        prices: [
          // Example: fill with Stripe price ids via env when integrating
          // { type: 'subscription', priceId: 'price_month', amount: 990, currency: 'USD', interval: 'month' },
        ],
        isFree: false,
        isLifetime: false,
        popular: true,
        credits: { enable: true, amount: 1000, expireDays: 30 },
      },
      lifetime: {
        id: 'lifetime',
        prices: [
          // { type: 'one_time', priceId: 'price_lifetime', amount: 19900, currency: 'USD', allowPromotionCode: true },
        ],
        isFree: false,
        isLifetime: true,
        credits: { enable: true, amount: 1000, expireDays: 30 },
      },
    },
  },

  credits: {
    enableCredits: false,
    enablePackagesForFreePlan: false,
    registerGiftCredits: {
      enable: true,
      credits: 50,
      expireDays: 30,
    },
    packages: {
      // Example: configure packages when payment provider is ready
      // basic: {
      //   id: 'basic',
      //   popular: false,
      //   credits: 100,
      //   expireDays: 30,
      //   price: { priceId: 'price_basic', amount: 990, currency: 'USD', allowPromotionCode: true },
      // },
    },
  },
}
