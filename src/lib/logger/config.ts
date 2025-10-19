import { LogLevel } from './types'
import { Environment, getCurrentEnvironment, isDevelopment, isLocal } from '@/lib/constants'

/**
 * Check if we are in a local development environment
 * This is a browser-compatible version that doesn't use fs
 */
function checkEnvLocalExists(): boolean {
  try {
    // environment variables or hostname checks
    if (typeof window !== 'undefined') {
      // Browser environment - check hostname for local development
      return window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.includes('local')
    }

    // Server environment - check for common local development indicators
    return process.env.NODE_ENV === 'development' &&
      (process.env.VERCEL !== '1' && process.env.NETLIFY !== 'true')
  } catch (error) {
    // If error occurs when checking, return false by default
    return false
  }
}

/**
 * Get current runtime environment
 */
/**
 * Get minimum log level based on environment
 */
export function getMinLogLevel(): LogLevel {
  const env = getCurrentEnvironment()

  switch (env) {
    case Environment.LOCAL:
      return LogLevel.DEBUG // Local environment: show all logs, most permissive
    case Environment.DEVELOPMENT:
      return LogLevel.DEBUG // Development environment: show all logs
    case Environment.PRODUCTION:
      return LogLevel.ERROR // Production environment: only show errors
    default:
      return LogLevel.ERROR
  }
}

/**
 * Check if it's development-related environment (local or development)
 */
export { getCurrentEnvironment, isDevelopment, isLocal }

/**
 * Determine if log level should be output
 * @param level Current log level
 * @returns Whether it should be output
 */
export function shouldLog(level: LogLevel): boolean {
  return level >= getMinLogLevel()
}
