/**
 * Unified store export entry
 * Convenient for unified management and importing all stores
 */

// Utils and types export
export * from './types'
export * from './utils'

// Store instance export
export { useUserStore, userSelectors, type User, type UserState, type UserActions } from './user-store'
export { useUIStore } from './ui-store'
export { setUserFromServer } from './user-store'

// Can add more store exports here...
