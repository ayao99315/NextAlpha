'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { ROUTES, getErrorMessage } from '@/lib/constants'
import { unstable_cache } from 'next/cache'
import { db } from '@/db'
import { user } from '@/lib/schemas'
import { randomUUID } from 'node:crypto'
import { eq, or, ilike, and, isNull } from 'drizzle-orm'
import { logger } from '@/lib/logger'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { withTransitionAction, withFormAction } from '@/lib/utils/action-result'
import type { User } from '@/lib/schemas'
import { userEmailField as emailField } from '@/lib/schemas'

/**
 * Get all user from the database
 * Uses the new unified user table structure
 * Uses caching with tags for smart revalidation
 */
async function _getUsersWithProfiles(): Promise<User[]> {
  logger.info('Fetching user from database')

  // Use unstable_cache for better caching with tags
  const result = await unstable_cache(
    async () => {
      const data = await db
        .select({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          emailVerified: user.emailVerified,
          role: user.role,
          rawUserData: user.rawUserData,
          deletedAt: user.deletedAt,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        })
        .from(user)
        .where(isNull(user.deletedAt)) // Only get non-deleted user
        .orderBy(user.createdAt)

      return data as User[]
    },
    ['user-list'],
    {
      tags: ['user-list'],
      revalidate: 300 // 5 minutes cache
    }
  )()

  if (!result.length) {
    logger.info('No user found in database')
  } else {
    logger.info('Successfully fetched user', { count: result.length })
  }

  return result
}

// Export wrapped version for use with useTransition
export const getUsersWithProfiles = withTransitionAction(_getUsersWithProfiles)

/**
 * Search user by name or email
 * @param searchTerm - The search term to match against name and email
 */
async function _searchUsers(searchTerm: string): Promise<User[]> {
  if (!searchTerm?.trim()) {
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR)
    )
  }

  logger.info('Searching user', { searchTerm })

  const result = await db
    .select()
    .from(user)
    .where(
      and(
        isNull(user.deletedAt), // Only search non-deleted user
        or(
          ilike(user.email, `%${searchTerm}%`),
          ilike(user.name, `%${searchTerm}%`)
        )
      )
    )
    .orderBy(user.createdAt)

  logger.info('Search completed', {
    searchTerm,
    resultCount: result.length
  })

  return result as User[]
}

// Export wrapped version for use with useTransition
export const searchUsers = withTransitionAction(_searchUsers)

/**
 * Create new user from form data (for useActionState)
 * @param formData - Form data containing user information
 */
async function _createUserFromForm(formData: FormData): Promise<User> {
  const email = formData.get('email')?.toString()
  const name = formData.get('name')?.toString()
  const role = formData.get('role')?.toString() as 'FREE_USER' | 'PRO_MEMBER' | 'ADMIN'

  // Basic validation
  if (!email) {
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR),
      {
        email: ['邮箱是必填项']
      }
    )
  }

  // Email format validation using schema
  const emailValidation = emailField.safeParse(email)
  if (!emailValidation.success) {
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR),
      {
        email: ['请输入有效的邮箱地址']
      }
    )
  }

  logger.info('Creating new user', { email, name, role })

  // Check for duplicate email (including soft-deleted user)
  const existingUser = await db
    .select()
    .from(user)
    .where(eq(user.email, email))
    .limit(1)

  if (existingUser.length > 0) {
    throw new ActionError(
      ACTION_ERRORS.DUPLICATE_EMAIL,
      getErrorMessage(ACTION_ERRORS.DUPLICATE_EMAIL),
      {
        email: ['该邮箱已被使用']
      }
    )
  }

  // Create user with unified structure
  const newUser = await db
    .insert(user)
    .values({
      id: randomUUID(),
      email,
      name: name || '',
      emailVerified: true, // Admin-created user are pre-verified
      image: null,
      role: role || 'FREE_USER',
      rawUserData: null,
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    .returning()

  // Invalidate cache
  revalidateTag('user-list')
  revalidatePath(ROUTES.ADMIN_USER)

  logger.info('User created successfully', { userId: newUser[0].id })

  return newUser[0] as User
}

// Export wrapped version for form usage
export const createUserFromForm = withFormAction(_createUserFromForm)

/**
 * Delete user by ID (soft delete for data recovery)
 * @param userId - ID of user to delete
 */
async function _deleteUser(userId: string): Promise<{ deleted: boolean; userId: string }> {
  if (!userId) {
    throw new ActionError(
      ACTION_ERRORS.VALIDATION_ERROR,
      getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR)
    )
  }

  logger.info('Soft deleting user', { userId })

  // Soft delete user by setting deletedAt timestamp
  const result = await db
    .update(user)
    .set({
      deletedAt: new Date(),
      updatedAt: new Date()
    })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt) // Only delete if not already deleted
      )
    )
    .returning()

  if (result.length === 0) {
    throw new ActionError(
      ACTION_ERRORS.NOT_FOUND,
      getErrorMessage(ACTION_ERRORS.NOT_FOUND)
    )
  }

  // Invalidate cache
  revalidateTag('user-list')
  revalidatePath(ROUTES.ADMIN_USER)

  logger.info('User soft deleted successfully', { userId })

  return { deleted: true, userId }
}

// Export wrapped version for transition usage
export const deleteUser = withTransitionAction(_deleteUser)

/**
 * Dashboard statistics interface for user
 */
export interface UserStats {
  totalUsers: {
    value: number
    change: number
    trend: 'up' | 'down'
    description: string
  }
  newUsersThisMonth: {
    value: number
    change: number
    trend: 'up' | 'down'
    description: string
  }
}
