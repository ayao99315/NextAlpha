/**
 * UI state management with Zustand
 * Manages global UI states like Toast, Loading, Theme, etc.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

interface ToastState {
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  id: string
}

interface UIState {
  // Toast management
  toasts: ToastState[]
  
  // Global loading states
  globalLoading: boolean
  loadingActions: Set<string> // Track which actions are running
  
  // Other global UI states
  sidebarOpen: boolean
  theme: 'light' | 'dark' | 'system'
}

interface UIActions {
  // Toast management
  showToast: (message: string, type?: ToastState['type']) => void
  dismissToast: (id: string) => void
  clearToasts: () => void
  
  // Loading state management
  setActionLoading: (actionName: string, loading: boolean) => void
  isActionLoading: (actionName: string) => boolean
  
  // Other UI operations
  toggleSidebar: () => void
  setTheme: (theme: UIState['theme']) => void
}

export const useUIStore = create<UIState & UIActions>()(
  devtools(
    (set, get) => ({
      // Initial state
      toasts: [],
      globalLoading: false,
      loadingActions: new Set(),
      sidebarOpen: false,
      theme: 'system',
      
      // Toast management
      showToast: (message, type = 'info') => {
        const id = `toast-${Date.now()}-${Math.random()}`
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }]
        }))
        
        // Auto dismiss after 4 seconds
        setTimeout(() => get().dismissToast(id), 4000)
      },
      
      dismissToast: (id) => set((state) => ({
        toasts: state.toasts.filter(toast => toast.id !== id)
      })),
      
      clearToasts: () => set({ toasts: [] }),
      
      // Loading state management
      setActionLoading: (actionName, loading) => set((state) => {
        const newLoadingActions = new Set(state.loadingActions)
        if (loading) {
          newLoadingActions.add(actionName)
        } else {
          newLoadingActions.delete(actionName)
        }
        
        return {
          loadingActions: newLoadingActions,
          globalLoading: newLoadingActions.size > 0
        }
      }),
      
      isActionLoading: (actionName) => get().loadingActions.has(actionName),
      
      // Other UI operations
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme })
    }),
    { name: 'ui-store' }
  )
)