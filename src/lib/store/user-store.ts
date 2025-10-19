/**
 * User information state management
 * Example store demonstrating how to use Zustand to manage user-related state
 */

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { createBaseActions } from './utils'
import type { BaseState, BaseActions, Store } from './types'
import type { User, Account, Session } from '../schemas'

// Re-export user types from schemas for consistency
export type { User, Account, Session } from '../schemas'

// User store state definition
export interface UserState extends BaseState {
  currentUser: User | null
  isAuthenticated: boolean
  currentSession: Session | null
  accounts: Account[] // OAuth accounts linked to user
  // Lightweight UI snapshot to avoid server reads on public pages
  uiUserSnapshot: {
    id: string
    name?: string | null
    image?: string | null
  } | null
  preferences: {
    theme: 'light' | 'dark' | 'system'
    language: 'zh' | 'en'
    notifications: boolean
  }
}

// User store actions definition
export interface UserActions extends BaseActions {
  // User authentication related
  setCurrentUser: (user: User | null) => void
  setUiUserSnapshot: (user: User | null) => void
  setCurrentSession: (session: Session | null) => void
  setAccounts: (accounts: Account[]) => void
  login: (credentials: { email: string; password: string }) => Promise<void>
  logout: () => void
  
  // OAuth authentication
  loginWithOAuth: (provider: string, account: Account) => Promise<void>
  
  // User preferences
  updatePreferences: (preferences: Partial<UserState['preferences']>) => void
  setTheme: (theme: UserState['preferences']['theme']) => void
  
  // User profile update
  updateProfile: (profile: Partial<Pick<User, 'name' | 'image'>>) => Promise<void>
  
  // Session management
  refreshSession: () => Promise<void>
  validateSession: (sessionToken: string) => Promise<boolean>
}

// Initial state
const initialState: UserState = {
  currentUser: null,
  isAuthenticated: false,
  currentSession: null,
  accounts: [],
  isLoading: false,
  error: null,
  uiUserSnapshot: null,
  preferences: {
    theme: 'system',
    language: 'zh',
    notifications: true
  }
}

// Create user store
export const useUserStore = create<Store<UserState, UserActions>>()(
  devtools(
    persist(
      (set, get) => ({
        // State
        ...initialState,
        
        // Basic actions
        ...createBaseActions<UserState>(set),
        
        // User authentication related actions
        setCurrentUser: (user) => set((state) => ({ 
          ...state, 
          currentUser: user,
          isAuthenticated: !!user 
        })),

        // Update lightweight UI snapshot only with non-sensitive fields
        setUiUserSnapshot: (user: User | null) => set((state) => ({
          ...state,
          uiUserSnapshot: user
            ? { id: user.id, name: user.name ?? null, image: user.image ?? null }
            : null,
        })),
        
        setCurrentSession: (session) => set((state) => ({
          ...state,
          currentSession: session
        })),
        
        setAccounts: (accounts) => set((state) => ({
          ...state,
          accounts
        })),
        
        login: async (credentials: { email: string; password: string }) => {
          set((state) => ({ ...state, isLoading: true, error: null }))
          
          try {
            const { email, password: _password } = credentials
            // Should call actual login API here
            // Mock API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            const mockUser: User = {
              id: '00000000-0000-4000-8000-000000000001',
              name: 'Test User',
              email: email || 'test@example.com',
              emailVerified: true,
              image: 'https://avatar.vercel.sh/test',
              role: 'FREE_USER',
              rawUserData: null,
              deletedAt: null,
              createdAt: new Date(),
              updatedAt: new Date()
            }
            
            const mockSession: Session = {
              id: '20000000-0000-4000-8000-000000000001',
              token: `sess_test_${Date.now()}`,
              userId: mockUser.id,
              expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
              createdAt: new Date(),
              updatedAt: new Date(),
              ipAddress: null,
              userAgent: null
            }
            
            set((state) => ({
              ...state,
              currentUser: mockUser,
              currentSession: mockSession,
              isAuthenticated: true,
              isLoading: false,
              error: null
            }))
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed'
            set((state) => ({
              ...state,
              isLoading: false,
              error: errorMessage
            }))
            throw error
          }
        },
        
        loginWithOAuth: async (provider: string, account: Account) => {
          set((state) => ({ ...state, isLoading: true, error: null }))
          
          try {
            // Should call actual OAuth API here
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            // Mock OAuth user creation
            const mockUser: User = {
              id: account.userId,
              name: `${provider} User`,
              email: `user@${provider}.com`,
              emailVerified: true,
              image: `https://avatar.vercel.sh/${provider}`,
              role: 'FREE_USER',
              rawUserData: { oauth_only: true, provider },
              deletedAt: null,
              createdAt: new Date(),
              updatedAt: new Date()
            }
            
            const mockSession: Session = {
              id: '20000000-0000-4000-8000-000000000002',
              token: `sess_${provider}_${Date.now()}`,
              userId: mockUser.id,
              expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              createdAt: new Date(),
              updatedAt: new Date(),
              ipAddress: null,
              userAgent: null
            }
            
            set((state) => ({
              ...state,
              currentUser: mockUser,
              currentSession: mockSession,
              accounts: [account],
              isAuthenticated: true,
              isLoading: false,
              error: null
            }))
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'OAuth login failed'
            set((state) => ({
              ...state,
              isLoading: false,
              error: errorMessage
            }))
            throw error
          }
        },
        
        logout: () => set(() => ({
          ...initialState,
          preferences: get().preferences // Keep user preferences
        })),
        
        // Preference settings actions
        updatePreferences: (newPreferences) => set((state) => ({
          ...state,
          preferences: { ...state.preferences, ...newPreferences }
        })),
        
        setTheme: (theme) => set((state) => ({
          ...state,
          preferences: { ...state.preferences, theme }
        })),
        
        // User profile update
        updateProfile: async (profile: Partial<Pick<User, 'name' | 'image'>>) => {
          const { currentUser } = get()
          if (!currentUser) throw new Error('User not logged in')
          
          set((state) => ({ ...state, isLoading: true, error: null }))
          
          try {
            // Should call actual update API here
            // Mock API call
            await new Promise(resolve => setTimeout(resolve, 500))
            
            const updatedUser = { ...currentUser, ...profile, updatedAt: new Date() }
            
            set((state) => ({
              ...state,
              currentUser: updatedUser,
              isLoading: false,
              error: null
            }))
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            set((state) => ({
              ...state,
              isLoading: false,
              error: errorMessage
            }))
          }
        },
        
        // Session management
        refreshSession: async () => {
          const { currentSession } = get()
          if (!currentSession) return
          
          set((state) => ({ ...state, isLoading: true, error: null }))
          
          try {
            // Should call actual session refresh API here
            await new Promise(resolve => setTimeout(resolve, 500))
            
            const refreshedSession: Session = {
              ...currentSession,
              expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Extend 30 days
            }
            
            set((state) => ({
              ...state,
              currentSession: refreshedSession,
              isLoading: false,
              error: null
            }))
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Session refresh failed'
            set((state) => ({
              ...state,
              isLoading: false,
              error: errorMessage
            }))
          }
        },
        
        validateSession: async (sessionToken: string) => {
          try {
            // Should call actual session validation API here
            await new Promise(resolve => setTimeout(resolve, 200))
            
            // Mock validation - check if session exists and not expired
            const { currentSession } = get()
            if (!currentSession || currentSession.token !== sessionToken) {
              return false
            }
            
            const now = new Date()
            return currentSession.expiresAt > now
          } catch {
            return false
          }
        }
      }),
      {
        name: 'user-storage',
        // Selective persistence, do not persist sensitive information
        partialize: (state) => ({
          preferences: state.preferences,
          uiUserSnapshot: state.uiUserSnapshot,
          // Note: Do not persist currentUser to avoid security issues
        })
      }
    ),
    {
      name: 'user-store'
    }
  )
)

// Selector functions for performance optimization
export const userSelectors = {
  currentUser: (state: Store<UserState, UserActions>) => state.currentUser,
  isAuthenticated: (state: Store<UserState, UserActions>) => state.isAuthenticated,
  currentSession: (state: Store<UserState, UserActions>) => state.currentSession,
  accounts: (state: Store<UserState, UserActions>) => state.accounts,
  isLoading: (state: Store<UserState, UserActions>) => state.isLoading,
  theme: (state: Store<UserState, UserActions>) => state.preferences.theme,
  preferences: (state: Store<UserState, UserActions>) => state.preferences,
  userRole: (state: Store<UserState, UserActions>) => state.currentUser?.role,
  isAdmin: (state: Store<UserState, UserActions>) => state.currentUser?.role === 'ADMIN',
  isProMember: (state: Store<UserState, UserActions>) => state.currentUser?.role === 'PRO_MEMBER',
  hasOAuthAccounts: (state: Store<UserState, UserActions>) => state.accounts.length > 0
}

/** Update the client user store from a server-returned user payload */
export function setUserFromServer(user: User | null) {
  const setCurrentUser = useUserStore.getState().setCurrentUser
  const setUiUserSnapshot = useUserStore.getState().setUiUserSnapshot
  setCurrentUser(user)
  setUiUserSnapshot(user)
}
