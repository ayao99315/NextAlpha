/**
 * Common constants and utilities
 * Basic constants shared across the application
 */

import type { Role } from '@/lib/schemas'

/**
 * Default avatar paths for different user roles
 */
export const DEFAULT_AVATARS = {
  ADMIN: '/images/avatar-admin-user.png',
  PRO_MEMBER: '/images/avatar-pro-user.png',
  FREE_USER: '/images/avatar-free-user.png',
} as const

/**
 * Get default avatar URL based on user role
 * @param role - User role from database
 * @returns Default avatar path
 */
export function getDefaultAvatar(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return DEFAULT_AVATARS.ADMIN
    case 'PRO_MEMBER':
      return DEFAULT_AVATARS.PRO_MEMBER
    case 'FREE_USER':
    default:
      return DEFAULT_AVATARS.FREE_USER
  }
}

/**
 * Get user avatar URL with fallback to default
 * @param avatarUrl - Custom avatar URL from database (optional)
 * @param role - User role for default avatar fallback
 * @returns Final avatar URL to display
 */
export function getUserAvatar(avatarUrl: string | null | undefined, role: Role): string {
  // If user has a custom avatar, use it
  if (avatarUrl && avatarUrl.trim()) {
    return avatarUrl
  }
  
  // Otherwise, use default avatar based on role
  return getDefaultAvatar(role)
}

/**
 * Application limits and constraints
 */
export const APP_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_UPLOAD_FILES: 5,
  MAX_USERNAME_LENGTH: 50,
  MIN_PASSWORD_LENGTH: 8,
  MAX_EMAIL_LENGTH: 255,
} as const

/**
 * Common timeout values (in milliseconds)
 */
export const TIMEOUTS = {
  REQUEST_TIMEOUT: 30000, // 30 seconds
  DEBOUNCE_DELAY: 300, // 300ms
  TOAST_DURATION: 5000, // 5 seconds
} as const