/**
 * Permission checking utilities for Server Actions and components
 * Based on role hierarchy and authentication state
 */

import { getCurrentUser } from './session'
import { ActionError, ACTION_ERRORS } from '@/lib/utils/action-error'
import { roleEnum } from '@/lib/schemas/user.schema'
import { getErrorMessage } from '@/lib/constants'

// Extract role type from the enum
type Role = typeof roleEnum.enumValues[number]

/**
 * Role hierarchy mapping (higher number = more permissions)
 */
const ROLE_HIERARCHY: Record<Role, number> = {
  'FREE_USER': 0,
  'PRO_MEMBER': 1,
  'ADMIN': 2
} as const

/**
 * Check if user has required role level
 * @param userRole - Current user's role
 * @param requiredRole - Minimum required role
 * @returns boolean - True if user has sufficient permissions
 */
export function hasRequiredRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/**
 * Require user authentication in Server Actions
 * Throws ActionError if user is not authenticated
 * @returns Promise<User> - Returns authenticated user data
 */
export async function requireAuth() {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new ActionError(ACTION_ERRORS.UNAUTHORIZED, getErrorMessage(ACTION_ERRORS.UNAUTHORIZED))
  }
  
  return user
}

/**
 * Require specific role level in Server Actions
 * Throws ActionError if user doesn't have sufficient permissions
 * @param requiredRole - Minimum required role
 * @returns Promise<User> - Returns authenticated user with sufficient role
 */
export async function requireRole(requiredRole: Role) {
  const user = await requireAuth()
  
  if (!hasRequiredRole(user.role, requiredRole)) {
    throw new ActionError(
      ACTION_ERRORS.FORBIDDEN, 
      getErrorMessage(ACTION_ERRORS.FORBIDDEN)
    )
  }
  
  return user
}

/**
 * Require admin role (convenience function)
 * @returns Promise<User> - Returns authenticated admin user
 */
export async function requireAdmin() {
  return requireRole('ADMIN')
}

/**
 * Require pro member or higher role (convenience function)
 * @returns Promise<User> - Returns authenticated pro member or admin user
 */
export async function requireProMember() {
  return requireRole('PRO_MEMBER')
}

/**
 * Check if user owns a resource (for resource-based permissions)
 * @param userId - Resource owner's ID
 * @returns Promise<User> - Returns authenticated user if they own the resource
 */
export async function requireResourceOwnership(userId: string) {
  const user = await requireAuth()
  
  if (user.id !== userId) {
    throw new ActionError(
      ACTION_ERRORS.FORBIDDEN,
      getErrorMessage(ACTION_ERRORS.FORBIDDEN)
    )
  }
  
  return user
}

/**
 * Check if user owns resource OR is admin
 * @param userId - Resource owner's ID
 * @returns Promise<User> - Returns authenticated user
 */
export async function requireOwnershipOrAdmin(userId: string) {
  const user = await requireAuth()
  
  // Admin can access any resource
  if (user.role === 'ADMIN') {
    return user
  }
  
  // Otherwise, must be the owner
  if (user.id !== userId) {
    throw new ActionError(
      ACTION_ERRORS.FORBIDDEN,
      getErrorMessage(ACTION_ERRORS.FORBIDDEN)
    )
  }
  
  return user
}