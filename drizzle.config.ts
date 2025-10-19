import type { Config } from 'drizzle-kit'
import { config } from 'dotenv'
import { ENV_KEYS } from './src/lib/constants/env'

// Load environment variables from .env.local
config({ path: '.env.local' })

export default {
  schema: './src/lib/schemas/index.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env[ENV_KEYS.DATABASE_URL]!,
  },
  verbose: true,
  strict: true,
} satisfies Config
