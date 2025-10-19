/**
 * Session bridge layer - connects Better Auth with business logic
 * Provides unified user session access for Server Components and Actions
 */

import { headers } from 'next/headers'
import { cache } from 'react'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { logger } from '@/lib/logger'
import type { User as DbUser } from '@/lib/schemas'

/**
 * User session type (aligned with database schema)
 */
export type User = DbUser

/**
 * Get current authenticated user in server-side environment
 * Returns complete user information or null if not authenticated
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    // Real Better Auth session validation
    const sessionResult = await auth.api.getSession({
      headers: await headers(),
    })

    // If no session or user, return null
    if (!sessionResult || !sessionResult.session || !sessionResult.user) {
      return null
    }

    const { user } = sessionResult

    // Get complete user information from database
    // This ensures we have the latest user data including role and business fields
    const dbUser = await db.query.user.findFirst({
      where: (users, { eq }) => eq(users.id, user.id),
    })

    if (!dbUser) {
      logger.warn('Session user not found in database', { userId: user.id })
      return null
    }

    return dbUser
  } catch (error) {
    logger.error('Session verification failed', { error })
    return null
  }
}

/**
 * Cached getter to avoid repeated session lookups within the same request.
 * React's cache deduplicates by arguments and request context.
 */
export const getCachedUser = cache(getCurrentUser)

/**
 * Check if user is authenticated (client-side compatible)
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getCachedUser()
  return user !== null
}
