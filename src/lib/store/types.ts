/**
 * Zustand Store common type definitions
 * Define basic types and utility types for stores
 */

// Base interface for store state
export interface BaseState {
  isLoading?: boolean
  error?: string | null
}

// Base interface for store actions  
export interface BaseActions {
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

// Generic async operation state
export interface AsyncState<T = any> extends BaseState {
  data: T | null
  lastUpdated?: Date
}

// Generic async operation actions
export interface AsyncActions<T = any> extends BaseActions {
  setData: (data: T) => void
  fetchData: () => Promise<void>
}

// Complete store type
export type Store<S extends BaseState, A extends BaseActions> = S & A