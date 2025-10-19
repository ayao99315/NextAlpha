/**
 * Authentication Feature Schema
 * Defines business validation logic for authentication-related operations
 * Reuses field validators from user.schema.ts - Single Source of Truth
 */

import { z } from 'zod'
import { userEmailField, userNameField, userPasswordField, userImageField } from './user.schema'
import { VALIDATION_MESSAGES } from '@/lib/constants'

/**
 * Login validation schema
 */
export const loginSchema = z.object({
  email: userEmailField,
  password: z.string().min(1, VALIDATION_MESSAGES.PASSWORD.REQUIRED), // Login password validation is more permissive
})

/**
 * Sign up validation schema
 */
export const signUpSchema = z.object({
  email: userEmailField,
  password: userPasswordField,
})

/**
 * Forgot password validation schema
 */
export const forgotPasswordSchema = z.object({
  email: userEmailField,
})

/**
 * Reset password validation schema
 */
export const resetPasswordSchema = z.object({
  token: z.string().min(1, VALIDATION_MESSAGES.TOKENS.RESET_INVALID),
  password: userPasswordField,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: VALIDATION_MESSAGES.PASSWORD.CONFIRM_MISMATCH,
  path: ['confirmPassword'],
})

/**
 * Change password validation schema
 */
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, VALIDATION_MESSAGES.PASSWORD.OLD_REQUIRED),
  newPassword: userPasswordField,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: VALIDATION_MESSAGES.PASSWORD.CONFIRM_MISMATCH,
  path: ['confirmPassword'],
})

/**
 * Update profile validation schema
 */
export const updateProfileSchema = z.object({
  name: userNameField.optional(),
  image: userImageField,
}).partial()

/**
 * Verify email validation schema
 */
export const verifyEmailSchema = z.object({
  token: z.string().min(1, VALIDATION_MESSAGES.TOKENS.VERIFY_INVALID),
})

/**
 * OAuth callback validation schema
 */
export const oauthCallbackSchema = z.object({
  code: z.string().min(1, VALIDATION_MESSAGES.TOKENS.OAUTH_CODE_INVALID),
  state: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

/**
 * TypeScript types derived from schemas
 */
export type LoginData = z.infer<typeof loginSchema>
export type SignUpData = z.infer<typeof signUpSchema>
export type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordData = z.infer<typeof resetPasswordSchema>
export type ChangePasswordData = z.infer<typeof changePasswordSchema>
export type UpdateProfileData = z.infer<typeof updateProfileSchema>
export type VerifyEmailData = z.infer<typeof verifyEmailSchema>
export type OAuthCallbackData = z.infer<typeof oauthCallbackSchema>
