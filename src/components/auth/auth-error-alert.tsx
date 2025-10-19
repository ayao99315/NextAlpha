/**
 * AuthErrorAlert: unified alert for auth forms.
 * - Compact by default, icon inline and vertically centered.
 * - Uses Tailwind utilities only; no custom CSS.
 */

'use client'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

type Border = 'default' | 'primary' | 'destructive'
type Size = 'xs' | 'sm'

interface AuthErrorAlertProps {
  message?: string | null
  show?: boolean
  border?: Border
  size?: Size
  className?: string
  iconClassName?: string
}

export function AuthErrorAlert({
  message,
  show = Boolean(message),
  border = 'primary',
  size = 'sm',
  className,
  iconClassName,
}: AuthErrorAlertProps) {
  if (!show || !message) return <div aria-live="polite" className="min-h-8" />

  const sizeClasses = size === 'xs' ? 'text-xs px-3 py-1.5' : 'text-sm px-4 py-1.5'
  const borderClasses =
    border === 'primary'
      ? 'border-primary/50'
      : border === 'destructive'
      ? 'border-destructive/50'
      : ''

  return (
    <div aria-live="polite" className="min-h-8">
      <Alert
        className={cn(
          sizeClasses,
          'flex items-center gap-2',
          '[&>svg]:!static [&>svg]:relative [&>svg]:top-0 [&>svg]:left-0 [&>svg~*]:pl-0 [&>svg+div]:translate-y-0',
          borderClasses,
          className,
        )}
      >
        <AlertCircle className={cn('h-4 w-4 text-destructive', iconClassName)} />
        <AlertDescription className="font-medium">{message}</AlertDescription>
      </Alert>
    </div>
  )
}
