/**
 * Better Auth Next.js route handler
 * Mounts all REST endpoints under /api/auth/* so that
 * - GET /api/auth/get-session
 * - POST /api/auth/sign-in/email
 * - POST /api/auth/sign-up/email
 * - POST /api/auth/sign-out
 * and others are available to the client.
 */

import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

// Export Next.js Route Handlers
export const { GET, POST } = toNextJsHandler(auth)
