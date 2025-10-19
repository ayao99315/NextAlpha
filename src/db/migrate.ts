/**
 * Database migration and management script
 * Follows standard practices: migrate for structure, seed for data, setup for complete initialization
 */

import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import { seedDatabase } from './seed'
import { ENV_KEYS, ERROR_MESSAGES } from '@/lib/constants'
import drizzleConfig from '../../drizzle.config'
import { logger } from '../lib/logger'
import { config as loadEnv } from 'dotenv'

// Load environment variables from .env.local for CLI usage
loadEnv({ path: '.env.local' })

/**
 * Migration configuration - reads from drizzle.config.ts
 */
const migrationConfig = {
  migrationsFolder: drizzleConfig.out,
}

/**
 * Run database migrations (structure only)
 * Creates tables, indexes, constraints, etc.
 */
async function runMigrations() {
  logger.info('🔄 Running database migrations (structure only)...')

  if (!process.env[ENV_KEYS.DATABASE_URL]) {
    throw new Error(ERROR_MESSAGES.ENV.MISSING(ENV_KEYS.DATABASE_URL))
  }

  const migrationClient = postgres(process.env[ENV_KEYS.DATABASE_URL]!, { max: 1 })
  const db = drizzle(migrationClient)

  try {
    await migrate(db, migrationConfig)
    logger.info('✅ Database migrations completed successfully!')
  } catch (error) {
    logger.error('❌ Migration failed:', error)
    throw error
  } finally {
    await migrationClient.end()
  }
}

/**
 * Clear all data from database tables (keeps structure)
 * WARNING: This will delete all data! Use only in development
 */
async function clearDatabase() {
  if (process.env[ENV_KEYS.NODE_ENV] === 'production') {
    throw new Error(ERROR_MESSAGES.DB.CLEAR_FORBIDDEN_IN_PROD)
  }

  logger.warn('⚠️  Clearing all data from database tables...')

  if (!process.env[ENV_KEYS.DATABASE_URL]) {
    throw new Error(ERROR_MESSAGES.ENV.MISSING(ENV_KEYS.DATABASE_URL))
  }

  const clearClient = postgres(process.env[ENV_KEYS.DATABASE_URL]!, { max: 1 })

  try {
    // Get all user tables from the public schema
    const tables = await clearClient`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `

    if (tables.length === 0) {
      logger.info('🗑️  No tables found to clear')
      return
    }

    // Build table list for TRUNCATE command
    const tableNames = tables.map(t => `"${t.table_name}"`).join(', ')
    
    logger.info(`🗑️  Clearing ${tables.length} tables: ${tables.map(t => t.table_name).join(', ')}`)
    
    // Clear all tables with CASCADE to handle foreign key constraints
    await clearClient`TRUNCATE TABLE ${clearClient.unsafe(tableNames)} RESTART IDENTITY CASCADE`
    
    logger.info('🗑️  Database cleared successfully!')
  } catch (error) {
    logger.error('❌ Database clearing failed:', error)
    throw error
  } finally {
    await clearClient.end()
  }
}

/**
 * Complete database setup: run migrations + seed data
 * Perfect for fresh development environment setup
 */
async function setupDatabase() {
  logger.info('🚀 Setting up database from scratch (migrate + seed)...')
  
  try {
    await runMigrations()
    await seedDatabase()
    logger.info('🎉 Database setup completed successfully!')
  } catch (error) {
    logger.error('💥 Database setup failed:', error)
    throw error
  }
}

/**
 * Reset database: clear data + run migrations + seed
 * WARNING: This will delete all data! Use only in development
 */
async function resetDatabase() {
  if (process.env[ENV_KEYS.NODE_ENV] === 'production') {
    throw new Error(ERROR_MESSAGES.DB.RESET_FORBIDDEN_IN_PROD)
  }

  logger.warn('⚠️  Resetting database (clear + migrate + seed)...')
  
  try {
    await clearDatabase()
    await runMigrations()
    await seedDatabase()
    logger.info('♻️  Database reset completed successfully!')
  } catch (error) {
    logger.error('💥 Database reset failed:', error)
    throw error
  }
}

/**
 * Drop all database objects (tables, types, etc.)
 * Nuclear option - use when schema changes require complete rebuild
 */
async function dropDatabase() {
  if (process.env[ENV_KEYS.NODE_ENV] === 'production') {
    throw new Error(ERROR_MESSAGES.DB.DROP_FORBIDDEN_IN_PROD)
  }

  logger.warn('🚨 Dropping all database objects (NUCLEAR OPTION)...')

  if (!process.env[ENV_KEYS.DATABASE_URL]) {
    throw new Error(ERROR_MESSAGES.ENV.MISSING(ENV_KEYS.DATABASE_URL))
  }

  const dropClient = postgres(process.env[ENV_KEYS.DATABASE_URL]!, { max: 1 })

  try {
    // 1. Get all user tables from the public schema
    const tables = await dropClient`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `

    // 2. Drop all user tables
    if (tables.length > 0) {
      logger.info(`💥 Dropping ${tables.length} tables: ${tables.map(t => t.table_name).join(', ')}`)
      for (const table of tables) {
        await dropClient`DROP TABLE IF EXISTS ${dropClient.unsafe(`"${table.table_name}"`)} CASCADE`
      }
    } else {
      logger.info('💥 No user tables found to drop')
    }

    // 3. Get all user-defined types (excluding system types)
    const types = await dropClient`
      SELECT typname 
      FROM pg_type 
      WHERE typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
      AND typtype = 'e'  -- enum types only
      AND typname NOT LIKE 'pg_%'  -- exclude system types
    `

    // 4. Drop all user-defined types
    if (types.length > 0) {
      logger.info(`💥 Dropping ${types.length} types: ${types.map(t => t.typname).join(', ')}`)
      for (const type of types) {
        await dropClient`DROP TYPE IF EXISTS ${dropClient.unsafe(`"${type.typname}"`)} CASCADE`
      }
    } else {
      logger.info('💥 No user-defined types found to drop')
    }
    
    // 5. Clean up Drizzle metadata schema
    await dropClient`DROP SCHEMA IF EXISTS drizzle CASCADE`
    
    logger.info('💥 Database dropped successfully!')
  } catch (error) {
    logger.error('❌ Database drop failed:', error)
    throw error
  } finally {
    await dropClient.end()
  }
}

/**
 * CLI interface with clear command separation
 */
async function main() {
  const command = process.argv[2]

  switch (command) {
    case 'migrate':
      logger.info('📋 Running database structure migrations only...')
      await runMigrations()
      break
      
    case 'seed':
      logger.info('🌱 Seeding database with test data...')
      await seedDatabase()
      break
      
    case 'setup':
      logger.info('🏗️  Complete database setup (migrate + seed)...')
      await setupDatabase()
      break
      
    case 'reset':
      logger.info('🔄 Resetting database (clear + migrate + seed)...')
      await resetDatabase()
      break
      
    case 'clear':
      logger.info('🗑️  Clearing all data (keeping structure)...')
      await clearDatabase()
      break
      
    case 'drop':
      logger.info('💣 Dropping all database objects...')
      await dropDatabase()
      break
      
    default:
      logger.info('Database Management CLI')
      logger.info('')
      logger.info('Usage: pnpm db:<command>')
      logger.info('')
      logger.info('Available commands:')
      logger.info('  migrate  - Run database structure migrations only')
      logger.info('  seed     - Insert development/test data only') 
      logger.info('  setup    - Complete setup (migrate + seed) - recommended for first time')
      logger.info('  reset    - Reset database (clear + migrate + seed)')
      logger.info('  clear    - Clear all data (keep structure)')
      logger.info('  drop     - Drop all objects (nuclear option)')
      logger.info('')
      logger.info('Recommended workflow:')
      logger.info('  1. First time: pnpm db:setup')
      logger.info('  2. Schema changes: pnpm db:migrate')
      logger.info('  3. Refresh data: pnpm db:seed') 
      logger.info('  4. Full reset: pnpm db:reset')
      process.exit(1)
  }
}

/**
 * Execute CLI if called directly
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
    .then(() => {
      logger.info('✨ Operation completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      logger.error('💥 Operation failed:', error)
      process.exit(1)
    })
}

export { runMigrations, seedDatabase, setupDatabase, resetDatabase, clearDatabase, dropDatabase }
