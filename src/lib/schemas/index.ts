/**
 * Schemas unified export
 * Single responsibility: Export all schema definitions for unified access
 * Following single source of truth principle
 */

// ============================================================================
// DATABASE TABLE EXPORTS (for Drizzle operations)
// ============================================================================

export {
  userTable as user,
  accountTable as account,
  sessionTable as session,
  verificationTable as verification
} from './user.schema'

export {
  creditsTable as credit,
  creditLogsTable as credit_log
} from './credits.schema'

export { ordersTable as order } from './orders.schema'
export { aiModelsTable as ai_model } from './ai-models.schema'

// ============================================================================
// TYPESCRIPT TYPES EXPORTS
// ============================================================================

export type {
  User,
  InsertUser,
  Account,
  InsertAccount,
  Session,
  InsertSession,
  Verification,
  InsertVerification,
  Role
} from './user.schema'

export type {
  Credits,
  InsertCredits,
  CreditLog,
  InsertCreditLog,
  CreditType
} from './credits.schema'

export type {
  Order,
  InsertOrder,
  OrderStatus,
  PaymentMethod
} from './orders.schema'

export type {
  AiModel,
  InsertAiModel,
  AiProvider,
  AiModelStatus
} from './ai-models.schema'

// ============================================================================
// VALIDATION SCHEMAS EXPORTS
// ============================================================================

// Common validation utilities
export * from './common.schema'

// Authentication business logic schemas
export * from './auth.schema'

// Individual schema validation utilities
export {
  insertUserSchema,
  selectUserSchema,
  userEmailField,
  userNameField,
  userPasswordField,
  userRoleField,
  userImageField
} from './user.schema'

export {
  insertCreditsSchema,
  selectCreditsSchema,
  insertCreditLogSchema,
  selectCreditLogSchema,
  creditRechargeSchema,
  creditConsumeSchema
} from './credits.schema'

export {
  insertOrderSchema,
  selectOrderSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  orderQuerySchema
} from './orders.schema'

export {
  insertAiModelSchema,
  selectAiModelSchema,
  createAiModelSchema,
  updateAiModelSchema,
  aiModelQuerySchema
} from './ai-models.schema'