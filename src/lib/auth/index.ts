/**
 * Better Auth configuration
 * Core authentication setup with Drizzle ORM integration
 */

import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/db'
import * as schema from '@/lib/schemas'
import { logger } from '@/lib/logger'
import { ENV_KEYS } from '@/lib/constants'

export const auth = betterAuth({
  // Database adapter configuration
  database: drizzleAdapter(db, {
    provider: 'pg', // PostgreSQL
    schema: {
      // Map existing schema tables to Better Auth expectations
      user: schema.user,
      account: schema.account,
      session: schema.session,
      verification: schema.verification,
    }
  }),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // Auto sign-in after email verification to avoid manual login
    autoSignIn: true,
    // Set default redirect after successful sign-in
    redirectTo: '/admin',
  },

  // Email verification configuration (development mode)
  emailVerification: {
    sendVerificationEmail: async ({ user, url, token }) => {
      logger.info('📧 Email verification required', {
        email: user.email,
        verificationUrl: url,
        token,
        action: 'email-verification'
      })

      // Development environment: log verification link to console
      if (process.env.NODE_ENV === 'development') {
        logger.debug(`\n🔗 Email Verification Link: ${url}\n`)
      }

      // TODO: In production, integrate with Resend or other email service
    },
    expiresIn: 24 * 60 * 60, // 24 hours
    sendOnSignUp: true, // Auto-send verification email on registration
  },

  // OAuth social providers (enabled when env present)
  socialProviders: {
    ...(process.env[ENV_KEYS.GITHUB_CLIENT_ID] && process.env[ENV_KEYS.GITHUB_CLIENT_SECRET]
      ? {
          github: {
            clientId: process.env[ENV_KEYS.GITHUB_CLIENT_ID]!,
            clientSecret: process.env[ENV_KEYS.GITHUB_CLIENT_SECRET]!,
            // Request primary verified email for safe auto-linking
            scope: ['read:user', 'user:email'],
          },
        }
      : {}),
    ...(process.env[ENV_KEYS.GOOGLE_CLIENT_ID] && process.env[ENV_KEYS.GOOGLE_CLIENT_SECRET]
      ? {
          google: {
            clientId: process.env[ENV_KEYS.GOOGLE_CLIENT_ID]!,
            clientSecret: process.env[ENV_KEYS.GOOGLE_CLIENT_SECRET]!,
            // Request openid+email+profile to receive verified email
            scope: ['openid', 'email', 'profile'],
          },
        }
      : {}),
  },

  // Account linking policy: allow auto-link from trusted providers when email is verified
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['github', 'google'],
      updateUserInfoOnLink: true,
      // allowUnlinkingAll: false by default for safety
    },
  },

  // Session configuration
  session: {
    cookieName: 'nextalpha-session',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    updateAge: 24 * 60 * 60,   // Update session every day
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    httpOnly: true,
  },

  // Base configuration
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET!,

  // Trust proxy in production (for correct IP detection)
  trustedOrigins: [process.env.BETTER_AUTH_URL || 'http://localhost:3000'],
})

// Export auth type for TypeScript support
export type Auth = typeof auth
