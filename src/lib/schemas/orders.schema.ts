/**
 * Orders Management Schema  
 * Defines order transaction tracking with payment status
 */

import { pgTable, uuid, text, integer, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { userTable } from './user.schema'

/**
 * Orders table
 * Tracks all order transactions with payment status
 */
export const ordersTable = pgTable('order', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderNo: text('order_no').notNull().unique(), // unique order number
  userId: text('user_id').references(() => userTable.id, { onDelete: 'cascade' }).notNull(),
  amount: integer('amount').notNull(), // amount in cents (smallest currency unit)
  status: text('status', { 
    enum: ['pending', 'paid', 'refunded', 'cancelled'] 
  }).default('pending').notNull(),
  paymentMethod: text('payment_method'), // stripe, alipay, wechat, etc.
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
})

/**
 * TypeScript types inferred from database tables
 */
export type Order = InferSelectModel<typeof ordersTable>
export type InsertOrder = InferInsertModel<typeof ordersTable>
export type OrderStatus = 'pending' | 'paid' | 'refunded' | 'cancelled'
export type PaymentMethod = string

/**
 * Zod schemas for validation
 */
export const insertOrderSchema = createInsertSchema(ordersTable)
export const selectOrderSchema = createSelectSchema(ordersTable)

/**
 * Order operation validation schemas
 */
export const createOrderSchema = z.object({
  userId: z.string().min(1, '用户ID不能为空'),
  amount: z.number().int().positive('订单金额必须为正整数'),
  paymentMethod: z.string().optional()
})

export const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid('订单ID格式无效'),
  status: z.enum(['pending', 'paid', 'refunded', 'cancelled'], {
    message: '订单状态只能为pending、paid、refunded或cancelled'
  }),
  paidAt: z.date().optional()
})

export const orderQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.enum(['pending', 'paid', 'refunded', 'cancelled']).optional(),
  paymentMethod: z.string().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional()
})