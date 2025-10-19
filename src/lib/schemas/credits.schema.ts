/**
 * Credits Management Schema
 * Defines credit balance and transaction tracking for users
 */

import { pgTable, uuid, integer, timestamp, text } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { userTable } from './user.schema'

/**
 * User credits table
 * Tracks user credit balances with 30-day expiration policy
 */
export const creditsTable = pgTable('credit', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').references(() => userTable.id, { onDelete: 'cascade' }).notNull(),
  balance: integer('balance').default(0).notNull(),
  expiresAt: timestamp('expires_at').notNull(), // 30 days from creation
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
})

/**
 * Credit transaction logs
 * Records all credit operations: recharge, consume, expire
 */
export const creditLogsTable = pgTable('credit_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').references(() => userTable.id, { onDelete: 'cascade' }).notNull(),
  amount: integer('amount').notNull(), // positive for recharge, negative for consumption
  type: text('type', { enum: ['recharge', 'consume', 'expire'] }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

/**
 * TypeScript types inferred from database tables
 */
export type Credits = InferSelectModel<typeof creditsTable>
export type InsertCredits = InferInsertModel<typeof creditsTable>
export type CreditLog = InferSelectModel<typeof creditLogsTable>
export type InsertCreditLog = InferInsertModel<typeof creditLogsTable>
export type CreditType = 'recharge' | 'consume' | 'expire'

/**
 * Zod schemas for validation
 */
export const insertCreditsSchema = createInsertSchema(creditsTable)
export const selectCreditsSchema = createSelectSchema(creditsTable)
export const insertCreditLogSchema = createInsertSchema(creditLogsTable)
export const selectCreditLogSchema = createSelectSchema(creditLogsTable)

/**
 * Credit operation validation schemas
 */
export const creditRechargeSchema = z.object({
  userId: z.string().min(1, '用户ID不能为空'),
  amount: z.number().int().positive('充值金额必须为正整数'),
  description: z.string().optional()
})

export const creditConsumeSchema = z.object({
  userId: z.string().min(1, '用户ID不能为空'),
  amount: z.number().int().positive('消费金额必须为正整数'),
  description: z.string().optional()
})