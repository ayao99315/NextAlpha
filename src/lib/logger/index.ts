/**
 * Unified export for log management system
 */

// Export main logger instance
export { logger } from './logger'

// Export type definitions for use when needed
export { LogLevel, LogLevelNames, LogColors } from './types'
export { Environment } from '@/lib/constants'
export type { LogEntry } from './types'

// Export configuration functions for advanced usage
export { 
  getMinLogLevel, 
  isDevelopment, 
  isLocal, 
  shouldLog, 
  getCurrentEnvironment
} from './config'
