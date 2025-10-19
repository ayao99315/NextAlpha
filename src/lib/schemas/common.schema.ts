/**
 * Common Schema Validators
 * Provides reusable field validators and type definitions shared across the application
 */

import { z } from 'zod'

/**
 * Basic field validators
 */
export const emailField = z.string()
  .email('请输入有效的邮箱地址')
  .max(255, '邮箱长度不能超过255个字符')

export const passwordField = z.string()
  .min(8, '密码至少8个字符')
  .max(128, '密码不能超过128个字符')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, '密码必须包含大小写字母和数字')

export const uuidField = z.string()
  .uuid('ID格式无效')

export const urlField = z.string()
  .url('链接格式无效')

/**
 * Pagination validation schema
 */
export const paginationSchema = z.object({
  limit: z.number()
    .min(1, '每页数量至少为1')
    .max(100, '每页数量最多为100')
    .default(20),
  offset: z.number()
    .min(0, '偏移量不能为负数')
    .default(0),
})

/**
 * Search query validation schema
 */
export const searchSchema = z.object({
  q: z.string().min(1, '搜索关键词不能为空').optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
})

/**
 * Common status validation schema
 */
export const statusSchema = z.enum(['active', 'inactive', 'disabled'], {
  message: '状态只能为active、inactive或disabled',
})

/**
 * Timestamp validation schema
 */
export const timestampSchema = z.date()
  .or(z.string().datetime())
  .or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, '时间格式无效'))

/**
 * Sort order validation schema
 */
export const sortOrderSchema = z.enum(['asc', 'desc'], {
  message: '排序方式只能为asc或desc',
})

/**
 * Sort validation schema
 */
export const sortSchema = z.object({
  field: z.string().min(1, '排序字段不能为空'),
  order: sortOrderSchema.default('asc'),
})

/**
 * Admin CRUD operations common parameters
 */
export const idParamSchema = z.object({
  id: uuidField,
})

export const softDeleteSchema = z.object({
  deletedAt: timestampSchema.nullable(),
})

/**
 * Common response schemas
 */
export const successResponseSchema = z.object({
  success: z.boolean().default(true),
  message: z.string().optional(),
  data: z.any().optional(),
})

export const errorResponseSchema = z.object({
  success: z.boolean().default(false),
  error: z.string(),
  details: z.any().optional(),
})

export const paginatedResponseSchema = z.object({
  success: z.boolean().default(true),
  data: z.array(z.any()),
  pagination: z.object({
    total: z.number(),
    limit: z.number(),
    offset: z.number(),
    hasNext: z.boolean(),
    hasPrev: z.boolean(),
  }),
})

/**
 * TypeScript types inferred from schemas
 */
export type PaginationParams = z.infer<typeof paginationSchema>
export type SearchParams = z.infer<typeof searchSchema>
export type Status = z.infer<typeof statusSchema>
export type SortOrder = z.infer<typeof sortOrderSchema>
export type SortParams = z.infer<typeof sortSchema>
export type IdParam = z.infer<typeof idParamSchema>
export type SuccessResponse = z.infer<typeof successResponseSchema>
export type ErrorResponse = z.infer<typeof errorResponseSchema>
export type PaginatedResponse = z.infer<typeof paginatedResponseSchema>