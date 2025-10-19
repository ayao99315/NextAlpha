"use client"

/**
 * AuthProvider
 * Hydrates the client-side user store (Zustand) with the initial user from server.
 * This provider should wrap app children high in the tree (e.g., RootLayout).
 */

import { useEffect } from 'react'
import type { User } from '@/lib/schemas'
import { useUserStore } from '@/lib/store'

type Props = {
  initialUser?: User | null
  children: React.ReactNode
}

export function AuthProvider({ initialUser, children }: Props) {
  useEffect(() => {
    // Only initialize when initialUser is explicitly provided by a parent layout/page.
    // If it's undefined, do nothing to avoid resetting store to null on public routes.
    if (typeof initialUser !== 'undefined') {
      useUserStore.setState((state) => ({
        ...state,
        currentUser: initialUser ?? null,
        isAuthenticated: !!initialUser,
      }))
      useUserStore.getState().setUiUserSnapshot?.(initialUser ?? null)
    }
  }, [initialUser])

  return <>{children}</>
}
