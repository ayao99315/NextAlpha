import { LogLevel, LogLevelNames, LogColors } from './types'
import { shouldLog, isDevelopment, isLocal, getCurrentEnvironment } from './config'

/**
 * Logger management class
 */
class Logger {
  /** Detect browser runtime */
  private isBrowser(): boolean {
    return typeof window !== 'undefined'
  }
  /**
   * Format timestamp
   * @param date Date object
   * @returns Formatted time string
   */
  private formatTimestamp(date: Date): string {
    return date.toISOString().slice(11, 23) // Only take time part, accurate to milliseconds
  }

  /**
   * Format log message
   * @param level Log level
   * @param message Message content
   * @returns Formatted message
   */
  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = this.formatTimestamp(new Date())
    const levelName = LogLevelNames[level]
    const envName = getCurrentEnvironment()
    
    // Show colors in local and development environments, not in production
    if (isDevelopment()) {
      const color = LogColors[level]
      const reset = LogColors.reset
      
      // Local environment shows more detailed information
      if (isLocal()) {
        return `${color}[${timestamp}] [${envName}] ${levelName}:${reset} ${message}`
      }
      
      return `${color}[${timestamp}] ${levelName}:${reset} ${message}`
    }
    
    return `[${timestamp}] ${levelName}: ${message}`
  }

  /**
   * Safely serialize data for logging with deep circular reference handling
   * @param data Data to serialize
   * @returns Serializable data
   */
  private safeSerialize(data: unknown[]): unknown[] {
    return data.map(item => this.deepSerialize(item))
  }

  /**
   * Deep serialize a single item, handling all edge cases
   * @param item Item to serialize
   * @param seen Set to track circular references
   * @returns Safe serializable data
   */
  private deepSerialize(item: unknown, seen = new WeakSet()): unknown {
    // Handle primitives and null/undefined
    if (item === null || item === undefined) return item
    if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') return item

    // Handle Error objects specifically
    if (item instanceof Error) {
      const base: Record<string, unknown> = {
        name: item.name,
        message: item.message,
        stack: item.stack,
      }
      // Add optional cause when present (TS lib may not include Error.cause)
      if ('cause' in item && (item as unknown as { cause?: unknown }).cause !== undefined) {
        base.cause = this.deepSerialize((item as unknown as { cause?: unknown }).cause, seen)
      }
      return base
    }

    // Handle Date objects
    if (item instanceof Date) {
      return item.toISOString()
    }

    // Handle functions
    if (typeof item === 'function') {
      return `[Function: ${item.name || 'anonymous'}]`
    }

    // Handle circular references for objects and arrays
    if (typeof item === 'object') {
      if (seen.has(item as object)) {
        return '[Circular Reference]'
      }
      seen.add(item as object)

      try {
        if (Array.isArray(item)) {
          return item.map(element => this.deepSerialize(element, seen))
        }

        // Handle regular objects
        const result: Record<string, unknown> = {}
        for (const key in item) {
          if (Object.prototype.hasOwnProperty.call(item, key)) {
            try {
              result[key] = this.deepSerialize((item as Record<string, unknown>)[key], seen)
            } catch (error) {
              result[key] = `[Serialization Error: ${error instanceof Error ? error.message : String(error)}]`
            }
          }
        }
        return result
      } catch (error) {
        return `[Object Serialization Error: ${error instanceof Error ? error.message : String(error)}]`
      } finally {
        seen.delete(item as object)
      }
    }

    // Fallback for any other types
    return String(item)
  }

  /**
   * Output log to console
   * @param level Log level
   * @param message Message content
   * @param data Additional data
   */
  private log(level: LogLevel, message: string, ...data: unknown[]): void {
    // Check if this level of log should be output
    if (!shouldLog(level)) {
      return
    }

    const formattedMessage = this.formatMessage(level, message)
    const safeData = this.safeSerialize(data)
    
    // Choose output method based on log level
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage, ...safeData)
        break
      case LogLevel.INFO:
        console.info(formattedMessage, ...safeData)
        break
      case LogLevel.WARN:
        console.warn(formattedMessage, ...safeData)
        break
      case LogLevel.ERROR:
        // In browser dev, avoid Next.js overlay triggered by console.error
        if (this.isBrowser() && isDevelopment()) {
          console.warn(formattedMessage, ...safeData)
        } else {
          console.error(formattedMessage, ...safeData)
        }
        break
    }
  }

  /**
   * Output debug log (only shown in local and development environments)
   * @param message Message content
   * @param data Additional data
   */
  debug(message: string, ...data: unknown[]): void {
    this.log(LogLevel.DEBUG, message, ...data)
  }

  /**
   * Output info log (only shown in local and development environments)
   * @param message Message content
   * @param data Additional data
   */
  info(message: string, ...data: unknown[]): void {
    this.log(LogLevel.INFO, message, ...data)
  }

  /**
   * Output warning log (only shown in local and development environments)
   * @param message Message content
   * @param data Additional data
   */
  warn(message: string, ...data: unknown[]): void {
    this.log(LogLevel.WARN, message, ...data)
  }

  /**
   * Output error log (shown in all environments)
   * @param message Message content
   * @param data Additional data
   */
  error(message: string, ...data: unknown[]): void {
    this.log(LogLevel.ERROR, message, ...data)
  }

  /**
   * Get current log system environment info (for debugging only)
   */
  getSystemInfo(): string {
    const env = getCurrentEnvironment()
    return `Log system runtime environment: ${env} (local: ${isLocal()}, dev: ${isDevelopment()})`
  }
}

// Export singleton instance
export const logger = new Logger()
