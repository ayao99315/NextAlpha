/**
 * Global Toast component that bridges Zustand UI Store and Sonner
 * This component doesn't render anything visible, it just manages toast notifications
 */
'use client'

import { useUIStore } from '@/lib/store/ui-store'
import { toast as sonnerToast } from 'sonner'
import { useEffect } from 'react'

export function GlobalToast() {
  const { toasts, dismissToast } = useUIStore()
  
  useEffect(() => {
    // Process each toast from Zustand store
    toasts.forEach((toastState) => {
      const toastFn = {
        success: sonnerToast.success,
        error: sonnerToast.error,
        warning: sonnerToast.warning,
        info: sonnerToast.info
      }[toastState.type]
      
      // Display toast with Sonner
      toastFn(toastState.message, {
        id: toastState.id,
        onDismiss: () => dismissToast(toastState.id)
      })
    })
  }, [toasts, dismissToast])
  
  // This component doesn't render anything - it's just a bridge
  return null
}