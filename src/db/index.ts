import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from '../lib/schemas'
import { ENV_KEYS, ERROR_MESSAGES } from '@/lib/constants'

if (!process.env[ENV_KEYS.DATABASE_URL]) {
  throw new Error(ERROR_MESSAGES.ENV.MISSING(ENV_KEYS.DATABASE_URL))
}

/**
 * PostgreSQL connection client
 */
const client = postgres(process.env[ENV_KEYS.DATABASE_URL]!)

/**
 * Drizzle ORM database instance with schema
 */
export const db = drizzle(client, { schema })

/**
 * Close database connection
 */
export const closeConnection = async () => {
  await client.end()
}
