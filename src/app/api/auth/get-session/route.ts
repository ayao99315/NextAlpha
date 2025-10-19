import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/db'

/**
 * Custom get-session endpoint with role augmentation
 *
 * Why: The generic Better Auth handler may not include our custom `role` in
 * the session payload. This endpoint calls auth.api.getSession and, when a
 * session exists, fetches the role from our database and merges it into the
 * user payload. Middlewares and clients can rely on this endpoint to read
 * authoritative role information without an extra `/api/me` call.
 */
export async function GET() {
  try {
    const h = await headers()
    const result = await auth.api.getSession({ headers: h })

    // No valid session → mirror unauthorized semantics
    if (!result || !result.session || !result.user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    }

    // Ensure role exists on the user payload
    let outUser: (typeof result.user) & { role?: string } = { ...result.user }
    if (!('role' in outUser) || !outUser.role) {
      const row = await db.query.user.findFirst({
        where: (t, { eq }) => eq(t.id, result.user.id),
        columns: { role: true },
      })
      if (row?.role) {
        outUser = { ...outUser, role: row.role }
      }
    }

    return NextResponse.json({ user: outUser, session: result.session }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }
}
