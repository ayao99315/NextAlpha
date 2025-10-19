/**
 * AI Models Management Schema
 * Defines API keys and configuration for different AI model providers
 */

import { pgTable, uuid, text, timestamp, boolean } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'

/**
 * AI Models management table
 * Stores API keys and configuration for different AI model providers
 */
export const aiModelsTable = pgTable('ai_model', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(), // display name for the API key
  provider: text('provider', { 
    enum: ['openai', 'anthropic', 'google', 'local'] 
  }).notNull(),
  model: text('model').notNull(), // gpt-4, claude-3-sonnet, gemini-pro, etc.
  apiKey: text('api_key').notNull(), // encrypted storage required
  status: text('status', { 
    enum: ['active', 'disabled', 'expired'] 
  }).default('active').notNull(),
  expiresAt: timestamp('expires_at'),
  isDefault: boolean('is_default').default(false).notNull(), // default model for the system
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
})

/**
 * TypeScript types inferred from database tables
 */
export type AiModel = InferSelectModel<typeof aiModelsTable>
export type InsertAiModel = InferInsertModel<typeof aiModelsTable>
export type AiProvider = 'openai' | 'anthropic' | 'google' | 'local'
export type AiModelStatus = 'active' | 'disabled' | 'expired'

/**
 * Zod schemas for validation
 */
export const insertAiModelSchema = createInsertSchema(aiModelsTable)
export const selectAiModelSchema = createSelectSchema(aiModelsTable)

/**
 * AI Model operation validation schemas
 */
export const createAiModelSchema = z.object({
  name: z.string().min(1, '模型名称不能为空').max(100, '模型名称不能超过100个字符'),
  provider: z.enum(['openai', 'anthropic', 'google', 'local'], {
    message: '提供商只能为openai、anthropic、google或local'
  }),
  model: z.string().min(1, '模型标识不能为空').max(100, '模型标识不能超过100个字符'),
  apiKey: z.string().min(1, 'API密钥不能为空'),
  expiresAt: z.date().optional(),
  isDefault: z.boolean().default(false)
})

export const updateAiModelSchema = z.object({
  id: z.string().uuid('模型ID格式无效'),
  name: z.string().min(1, '模型名称不能为空').max(100, '模型名称不能超过100个字符').optional(),
  status: z.enum(['active', 'disabled', 'expired'], {
    message: '状态只能为active、disabled或expired'
  }).optional(),
  apiKey: z.string().min(1, 'API密钥不能为空').optional(),
  expiresAt: z.date().optional(),
  isDefault: z.boolean().optional()
})

export const aiModelQuerySchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'local']).optional(),
  status: z.enum(['active', 'disabled', 'expired']).optional(),
  isDefault: z.boolean().optional()
})