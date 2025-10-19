"use client"

import { Link, useRouter } from '@/i18n/routing'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/constants'
import { AuthButtons } from '@/components/auth/auth-buttons'
import type { User as DbUser } from '@/lib/schemas'
import { useClientUser } from '@/hooks/use-client-user'
import { setUserFromServer } from '@/lib/store'
import { logger } from '@/lib/logger'
import { useTransition } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Settings, LogOut } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { getUserAvatar } from '@/lib/constants'

type Props = { initialUser?: DbUser | null }

/**
 * Header user area.
 * Accepts server-provided initialUser to render correct SSR state and
 * then stays in sync with the client store without flicker.
 */
export default function HeaderUserArea({ initialUser = null }: Props) {
  const t = useTranslations()
  const { user } = useClientUser(initialUser)
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  if (!user) {
    return <AuthButtons />
  }

  const handleSignOut = () => {
    startTransition(async () => {
      try {
        // Optimistic client-side clear
        setUserFromServer(null)
        logger.info('User signing out', { userId: user?.id })
        const res = await fetch('/api/auth/sign-out', { method: 'POST' })
        if (res.ok) {
          let target = undefined as string | undefined
          try {
            const data = await res.json()
            target = data?.url || data?.redirect
          } catch {}
          const redirectUrl = typeof target === 'string' && target.startsWith('/') ? target : ROUTES.LANDING
          const current = typeof window !== 'undefined' ? (window.location.pathname + window.location.search) : ''
          if (typeof window !== 'undefined' && redirectUrl === current) {
            router.refresh()
          } else {
            router.replace(redirectUrl)
          }
          setTimeout(() => router.refresh(), 0)
        } else {
          router.push(ROUTES.SIGNIN)
          router.refresh()
        }
      } catch (error) {
        logger.error('Sign out failed', { error })
        router.push(ROUTES.SIGNIN)
        router.refresh()
      }
    })
  }

  const initials = (user?.name || user?.email || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const avatarUrl = getUserAvatar(user?.image, user?.role || 'FREE_USER')

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={avatarUrl} alt={user?.name || 'user'} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user?.name}</p>
              <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={ROUTES.SETTING_PROFILE} className="w-full flex items-center">
              <Settings className="mr-2 h-4 w-4" />
              <span>{t('header.settings')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20"
            onClick={handleSignOut}
            disabled={isPending}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>{isPending ? t('auth.signingOut') : t('auth.signOut')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
