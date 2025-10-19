"use client"

import { useEffect, useState } from 'react'
import type { User } from '@/lib/schemas'
import { useUserStore } from '@/lib/store'

/**
 * Client-only user reader that is SSR-safe.
 * - Uses initialUser for SSR first paint
 * - On mount, primes from store and subscribes to changes
 */
export function useClientUser(initialUser?: User | null) {
  const [user, setUser] = useState<User | null>(initialUser ?? null)

  useEffect(() => {
    // Initialize from store once on client, then subscribe to changes
    try {
      const state = useUserStore.getState()
      const current = state.currentUser as User | null
      if (current) {
        setUser(current)
      } else if (state.uiUserSnapshot) {
        // Build a minimal user object for UI rendering only
        const snap = state.uiUserSnapshot as { id: string; name?: string | null; image?: string | null }
        const fallbackUser: User = {
          id: snap.id,
          name: snap.name ?? '',
          email: '',
          emailVerified: true,
          image: snap.image ?? null,
          role: 'FREE_USER',
          rawUserData: null,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setUser(fallbackUser)
      }
    } catch {
      // noop
    }
    const unsub = useUserStore.subscribe((s) => {
      const current = s.currentUser as User | null
      if (current) {
        setUser(current)
        return
      }
      const snap = s.uiUserSnapshot as { id: string; name?: string | null; image?: string | null } | null
      if (snap) {
        const fallbackUser: User = {
          id: snap.id,
          name: snap.name ?? '',
          email: '',
          emailVerified: true,
          image: snap.image ?? null,
          role: 'FREE_USER',
          rawUserData: null,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setUser(fallbackUser)
      }
      // If neither current nor snapshot exists, keep previous user value to avoid flicker
    })
    return () => unsub()
  }, [])

  return {
    user,
    isAuthenticated: !!user,
    role: user?.role as User['role'] | undefined,
  }
}
