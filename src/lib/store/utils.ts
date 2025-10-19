/**
 * Zustand Store utility functions
 * Provide common tools and middleware for creating stores
 */

import { create, StateCreator } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { PersistOptions } from 'zustand/middleware'
import type { BaseState, BaseActions } from './types'

/**
 * Create basic async handler function
 * @param setState - zustand's setState function
 * @param asyncFn - async function to execute
 * @param onSuccess - success callback
 * @param onError - error handling callback
 */
export const createAsyncHandler = <T>(
  setState: (fn: (state: any) => any) => void,
  asyncFn: () => Promise<T>,
  onSuccess?: (data: T, setState: (fn: (state: any) => any) => void) => void,
  onError?: (error: Error, setState: (fn: (state: any) => any) => void) => void
) => {
  return async () => {
    setState((state) => ({ ...state, isLoading: true, error: null }))
    
    try {
      const data = await asyncFn()
      
      if (onSuccess) {
        onSuccess(data, setState)
      } else {
        setState((state) => ({ 
          ...state, 
          data, 
          isLoading: false,
          lastUpdated: new Date()
        }))
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      
      if (onError) {
        onError(error as Error, setState)
      } else {
        setState((state) => ({ 
          ...state, 
          isLoading: false, 
          error: errorMessage 
        }))
      }
    }
  }
}

/**
 * Create store with development tools
 * @param stateCreator - store state creator function
 * @param name - store name (for development tools)
 */
export const createDevStore = <T>(
  stateCreator: StateCreator<T>,
  name?: string
) => {
  return create<T>()(
    devtools(
      stateCreator,
      {
        name: name || 'store'
      }
    )
  )
}

/**
 * Create store with persistence
 * @param stateCreator - store state creator function
 * @param persistOptions - persistence configuration
 */
export const createPersistedStore = <T>(
  stateCreator: StateCreator<T>,
  persistOptions: PersistOptions<T>
) => {
  return create<T>()(
    devtools(
      persist(stateCreator, persistOptions),
      {
        name: persistOptions.name || 'persisted-store'
      }
    )
  )
}

/**
 * Create basic actions
 * @param set - zustand's set function
 */
export const createBaseActions = <T extends BaseState>(
  set: (fn: (state: T) => T) => void
): BaseActions => ({
  setLoading: (loading: boolean) => 
    set((state) => ({ ...state, isLoading: loading })),
    
  setError: (error: string | null) => 
    set((state) => ({ ...state, error })),
    
  reset: () => 
    set((state) => ({ 
      ...state, 
      isLoading: false, 
      error: null,
      data: null 
    } as T))
})