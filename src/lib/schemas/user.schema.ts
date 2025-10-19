/**
 * User Model Schema
 * Defines core user data structures, database tables, and field validators
 * Based on Better Auth compatibility requirements
 */

import { pgTable, text, timestamp, boolean, jsonb, pgEnum, index } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import { VALIDATION_MESSAGES } from '@/lib/constants'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'

/**
 * Database enumeration - User roles for RBAC
 */
export const roleEnum = pgEnum('role', ['FREE_USER', 'PRO_MEMBER', 'ADMIN'])

/**
 * User table definition - Better Auth compatible
 * Central user identity with business extensions
 */
export const userTable = pgTable('user', {
  // Better Auth required fields
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').default(false).notNull(),
  image: text('image'), // Better Auth uses 'image' not 'avatarUrl'
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  
  // Business extension fields
  role: roleEnum('role').default('FREE_USER').notNull(),
  rawUserData: jsonb('raw_user_data'), // Flexible JSON storage for business data
  deletedAt: timestamp('deleted_at'), // Soft delete support
}, (table) => ({
  emailIdx: index('users_email_idx').on(table.email),
  roleIdx: index('users_role_idx').on(table.role),
  deletedAtIdx: index('users_deleted_at_idx').on(table.deletedAt)
}))

/**
 * OAuth accounts table - Better Auth compatible
 * Links users with external authentication providers
 */
export const accountTable = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => userTable.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt')
    .$onUpdate(() => new Date())
    .notNull(),
}, (table) => ({
  providerAccountIdx: index('accounts_provider_account_idx').on(table.providerId, table.accountId),
  userIdIdx: index('accounts_user_id_idx').on(table.userId)
}))

/**
 * User sessions table - Better Auth compatible
 * Manages user login sessions
 */
export const sessionTable = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt')
    .$onUpdate(() => new Date())
    .notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => userTable.id, { onDelete: 'cascade' }),
}, (table) => ({
  sessionTokenIdx: index('sessions_token_idx').on(table.token),
  userIdIdx: index('sessions_user_id_idx').on(table.userId),
  expiresAtIdx: index('sessions_expires_at_idx').on(table.expiresAt)
}))

/**
 * Verification table - Better Auth verification tokens
 */
export const verificationTable = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

/**
 * TypeScript types inferred from database tables
 */
export type User = InferSelectModel<typeof userTable>
export type InsertUser = InferInsertModel<typeof userTable>
export type Account = InferSelectModel<typeof accountTable>
export type InsertAccount = InferInsertModel<typeof accountTable>
export type Session = InferSelectModel<typeof sessionTable>
export type InsertSession = InferInsertModel<typeof sessionTable>
export type Verification = InferSelectModel<typeof verificationTable>
export type InsertVerification = InferInsertModel<typeof verificationTable>
export type Role = 'FREE_USER' | 'PRO_MEMBER' | 'ADMIN'

/**
 * Basic Zod validators automatically generated from database schema
 */
export const insertUserSchema = createInsertSchema(userTable)
export const selectUserSchema = createSelectSchema(userTable)

/**
 * Reusable field validators - for use in feature schemas
 */
export const userEmailField = z.string()
  .email(VALIDATION_MESSAGES.EMAIL.INVALID)
  .max(255, VALIDATION_MESSAGES.EMAIL.MAX_LENGTH)

export const userNameField = z.string()
  .min(2, VALIDATION_MESSAGES.NAME.MIN_LENGTH)
  .max(50, VALIDATION_MESSAGES.NAME.MAX_LENGTH)
  .regex(/^[\u4e00-\u9fa5a-zA-Z\s]+$/, VALIDATION_MESSAGES.NAME.INVALID)

export const userPasswordField = z.string()
  .min(8, VALIDATION_MESSAGES.PASSWORD.MIN_LENGTH)
  .max(128, VALIDATION_MESSAGES.PASSWORD.MAX_LENGTH)
  // Require at least one letter (any case) and one digit
  .regex(/^(?=.*[A-Za-z])(?=.*\d)/, VALIDATION_MESSAGES.PASSWORD.COMPLEXITY)

export const userRoleField = z.enum(['FREE_USER', 'PRO_MEMBER', 'ADMIN'], {
  message: VALIDATION_MESSAGES.ROLE.INVALID
})

export const userImageField = z.string()
  .url(VALIDATION_MESSAGES.IMAGE_URL.INVALID)
  .optional()
  .nullable()
