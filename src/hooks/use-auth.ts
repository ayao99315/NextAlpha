"use client"

/**
 * Lightweight client hook for reading auth state from the user store.
 * This hook is read-only. All mutations should go through Server Actions
 * and then call setUserFromServer() on the client to sync.
 */
import { useUserStore, type User } from '@/lib/store'

export function useAuth(): {
  user: User | null
  isAuthenticated: boolean
  role: User['role'] | undefined
} {
  return useUserStore((s) => ({
    user: s.currentUser,
    isAuthenticated: s.isAuthenticated,
    role: s.currentUser?.role,
  }))
}
