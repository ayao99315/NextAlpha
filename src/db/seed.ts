/**
 * Database seed script
 * Creates development and testing data compatible with Better Auth
 */

import { config } from 'dotenv'
import { drizzle } from 'drizzle-orm/postgres-js'
import { sql, inArray } from 'drizzle-orm'
import postgres from 'postgres'
import { user, account, session, verification, order, credit, credit_log } from '../lib/schemas'
import * as schema from '../lib/schemas'
import { ENV_KEYS, ERROR_MESSAGES } from '@/lib/constants'
import { logger } from '../lib/logger'
import { nanoid } from 'nanoid'

// Load environment variables
config({ path: '.env.local' })

if (!process.env[ENV_KEYS.DATABASE_URL]) {
  throw new Error(ERROR_MESSAGES.ENV.MISSING(ENV_KEYS.DATABASE_URL))
}

// Create database connection for seeding
const seedClient = postgres(process.env[ENV_KEYS.DATABASE_URL]!, { max: 1 })
const db = drizzle(seedClient, { schema })

/**
 * Development password for all seeded users.
 * We will create users via Better Auth API so the stored hash is always compatible.
 */
const DEFAULT_SEED_PASSWORD = 'test123456'

/**
 * Generate Better Auth compatible user data
 */
function generateTestUsers() {
  const testUsers = []

  // Admin users
  const adminUsers = [
    {
      id: nanoid(), // Better Auth uses text IDs
      name: 'System Admin',
      email: 'admin@nextalpha.dev',
      emailVerified: true,
      image: null, // Use role-based default avatar
      role: 'ADMIN' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: nanoid(),
      name: 'Super Admin', 
      email: 'superadmin@nextalpha.dev',
      emailVerified: true,
      image: null, // Use role-based default avatar
      role: 'ADMIN' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: nanoid(),
      name: 'Tech Lead',
      email: 'tech-lead@nextalpha.dev',
      emailVerified: true,
      image: null, // Use role-based default avatar
      role: 'ADMIN' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]

  // Pro users
  const proUsers = Array.from({ length: 5 }, (_, i) => ({
    id: nanoid(),
    name: `Pro User ${i + 1}`,
    email: `pro${i + 1}@example.com`,
    emailVerified: true,
    image: null, // Use role-based default avatar
    role: 'PRO_MEMBER' as const,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date()
  }))

  // Free users  
  const freeUsers = Array.from({ length: 10 }, (_, i) => ({
    id: nanoid(),
    name: `Free User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    emailVerified: i % 3 !== 0, // Some unverified users
    image: null, // Use role-based default avatar
    role: 'FREE_USER' as const,
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
    updatedAt: new Date()
  }))

  return [...adminUsers, ...proUsers, ...freeUsers]
}

/**
 * Generate Better Auth compatible account data (OAuth accounts)
 */
function generateTestAccounts(userIds: string[]) {
  const testAccounts = []

  // Create OAuth accounts for some users (about 30% of users)
  const accountUserIds = userIds.filter(() => Math.random() < 0.3)

  for (const userId of accountUserIds) {
    const providers = ['github', 'google']
    const provider = providers[Math.floor(Math.random() * providers.length)]

    testAccounts.push({
      id: nanoid(),
      accountId: `${provider}_${nanoid(8)}`,
      providerId: provider,
      userId,
      accessToken: `access_${nanoid()}`,
      refreshToken: Math.random() > 0.5 ? `refresh_${nanoid()}` : null,
      accessTokenExpiresAt: new Date(Date.now() + 3600 * 1000), // 1 hour
      refreshTokenExpiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000), // 30 days
      scope: 'read:user user:email',
      createdAt: new Date(),
      updatedAt: new Date()
    })
  }

  return testAccounts
}

/**
 * Ensure a user exists using Better Auth sign-up, then set role + verification.
 * Returns the user's database ID.
 */
async function ensureUserWithAuth({ email, name, role }: { email: string; name: string; role: 'FREE_USER' | 'PRO_MEMBER' | 'ADMIN' }) {
  // Lazy import to avoid loading Next/Better Auth before env is ready
  const { auth } = await import('@/lib/auth')

  // 1) Try to sign up via Better Auth and obtain user id directly
  let userId: string | null = null
  try {
    const res: any = await auth.api.signUpEmail({ body: { email, password: DEFAULT_SEED_PASSWORD, name } })
    userId = res?.user?.id ?? null
  } catch {
    // Ignore (likely already exists)
  }

  // 2) If no id returned (already exists), read from DB by email
  if (!userId) {
    const existing = await db.select().from(user).where(sql`"email" = ${email}`).limit(1)
    if (!existing?.[0]) throw new Error(`Failed to create or find user for ${email}`)
    userId = existing[0].id
  }

  // 3) Update business fields (role + verified)
  const updated = await db
    .update(user)
    .set({ role, emailVerified: true, updatedAt: new Date() })
    .where(sql`"email" = ${email}`)
    .returning({ id: user.id, emailVerified: user.emailVerified, role: user.role })
  logger.info('User upserted via Better Auth', { email, id: userId, after: updated?.[0] })

  // 4) Verify again if necessary
  if (!updated || updated.length === 0 || updated[0]?.emailVerified !== true) {
    await db
      .update(user)
      .set({ role, emailVerified: true, updatedAt: new Date() })
      .where(sql`"email" = ${email}`)
    const check = (await db.select().from(user).where(sql`"email" = ${email}`).limit(1))[0]
    logger.info('Post-verify user state', { email, id: userId, emailVerified: check?.emailVerified, role: check?.role })
  }
  return userId!
}


/**
 * Generate test session data
 */
function generateTestSessions(userIds: string[]) {
  const testSessions = []

  // Create active sessions for some users (about 20% of users)
  const sessionUserIds = userIds.filter(() => Math.random() < 0.2)

  for (const userId of sessionUserIds) {
    testSessions.push({
      id: nanoid(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      token: nanoid(32),
      createdAt: new Date(),
      updatedAt: new Date(),
      ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (Test Browser)',
      userId
    })
  }

  return testSessions
}

/**
 * Generate test order data (keeping existing business logic)
 */
function generateTestOrders(userIds: string[]) {
  const testOrders = []
  
  // Generate orders for about 20% of users
  const orderUserIds = userIds.filter(() => Math.random() < 0.2)

  for (const userId of orderUserIds) {
    // Each user may have 1-3 orders
    const orderCount = Math.floor(Math.random() * 3) + 1

    for (let i = 0; i < orderCount; i++) {
      const amount = [999, 1999, 4999, 9999][Math.floor(Math.random() * 4)]
      const statuses = ['paid', 'pending', 'cancelled', 'refunded'] as const
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const paymentMethods = ['stripe', 'alipay', 'wechat', null]
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]

      const createdAt = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000)

      testOrders.push({
        id: crypto.randomUUID(),
        orderNo: `ORD${Date.now()}${Math.floor(Math.random() * 10000)}_${nanoid(8)}`,
        userId,
        amount,
        status,
        paymentMethod,
        paidAt: status === 'paid' ? new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000) : null,
        createdAt,
        updatedAt: new Date()
      })
    }
  }

  return testOrders
}

/**
 * Generate test credit data
 */
function generateTestCredits(userIds: string[]) {
  const testCredits = []
  const testCreditLogs = []

  // Give credits to about 60% of users
  const creditUserIds = userIds.filter(() => Math.random() < 0.6)

  for (const userId of creditUserIds) {
    const balance = Math.floor(Math.random() * 5000)
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

    testCredits.push({
      id: crypto.randomUUID(),
      userId,
      balance,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date()
    })

    // Generate some credit logs for each user
    const logCount = Math.floor(Math.random() * 5) + 1
    for (let i = 0; i < logCount; i++) {
      const types = ['recharge', 'consume', 'expire'] as const
      const type = types[Math.floor(Math.random() * types.length)]
      const amount = type === 'recharge'
        ? Math.floor(Math.random() * 1000) + 100
        : -(Math.floor(Math.random() * 100) + 10)

      testCreditLogs.push({
        id: crypto.randomUUID(),
        userId,
        amount,
        type,
        description: `Test ${type} operation`,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      })
    }
  }

  return { testCredits, testCreditLogs }
}

/**
 * Main seed function
 */
async function seedDatabase() {
  logger.info('🌱 Starting database seeding with Better Auth compatibility...')

  try {
    // Generate desired users (name/email/role)
    logger.info('📊 Generating test users via Better Auth...')
    const testUsers = generateTestUsers()
    const userDefs = testUsers.map(u => ({ email: u.email, name: u.name, role: u.role }))

    // Create with Better Auth then collect DB IDs
    const userIds: string[] = []
    for (const def of userDefs) {
      const id = await ensureUserWithAuth(def)
      userIds.push(id)
    }

    // Generate additional data using collected IDs
    const oauthAccounts = generateTestAccounts(userIds)
    const testSessions = generateTestSessions(userIds)
    const testOrders = generateTestOrders(userIds)
    const { testCredits, testCreditLogs } = generateTestCredits(userIds)

    if (oauthAccounts.length > 0) {
      logger.info('🔗 Inserting OAuth accounts...')
      await db.insert(account).values(oauthAccounts)
    }

    if (testSessions.length > 0) {
      logger.info('🔑 Inserting test sessions...')
      await db.insert(session).values(testSessions)
    }

    if (testOrders.length > 0) {
      logger.info('🛒 Inserting test orders...')
      await db.insert(order).values(testOrders)
    }

    if (testCredits.length > 0) {
      logger.info('💰 Inserting credit data...')
      await db.insert(credit).values(testCredits)
      await db.insert(credit_log).values(testCreditLogs)
    }

    // Finalize: force all users to verified to ensure out-of-the-box login experience
    logger.info('🔧 Forcing all users to emailVerified=true ...')
    await db
      .update(user)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(sql`true`)
    const stillUnverified = await db
      .select({ id: user.id, email: user.email })
      .from(user)
      .where(sql`"emailVerified" = false`)
    if (stillUnverified.length > 0) {
      logger.warn('Some users remain unverified after bulk update', {
        count: stillUnverified.length,
        emails: stillUnverified.map(u => u.email)
      })
    }

    // Finalize: set roles according to testUsers definitions
    const adminEmails = testUsers.filter(u => u.role === 'ADMIN').map(u => u.email)
    const proEmails = testUsers.filter(u => u.role === 'PRO_MEMBER').map(u => u.email)
    if (adminEmails.length > 0) {
      await db.update(user).set({ role: 'ADMIN', updatedAt: new Date() }).where(inArray(user.email, adminEmails))
      logger.info('🔧 Assigned ADMIN role to users', { count: adminEmails.length })
    }
    if (proEmails.length > 0) {
      await db.update(user).set({ role: 'PRO_MEMBER', updatedAt: new Date() }).where(inArray(user.email, proEmails))
      logger.info('🔧 Assigned PRO_MEMBER role to users', { count: proEmails.length })
    }

    // Summary
    logger.info('✅ Database seeding completed successfully!')
    logger.info(`📈 Created:`)
    logger.info(`   - ${userIds.length} users (created via Better Auth)`) 
    logger.info(`   - ${oauthAccounts.length} OAuth accounts`)
    logger.info(`   - ${testSessions.length} active sessions`)
    logger.info(`   - ${testOrders.length} orders`)
    logger.info(`   - ${testCredits.length} credit records`)
    logger.info(`   - ${testCreditLogs.length} credit logs`)
    logger.info('🔐 All passwords: test123456')

  } catch (error) {
    logger.error('❌ Database seeding failed:', error)
    throw error
  } finally {
    await seedClient.end()
  }
}

/**
 * Execute seed if called directly
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      logger.info('✨ Seed operation completed successfully')
      process.exit(0)
    })
    .catch((error) => {
      logger.error('💥 Seed operation failed:', error)
      process.exit(1)
    })
}

export { seedDatabase }
