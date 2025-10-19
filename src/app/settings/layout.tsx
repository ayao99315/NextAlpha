import * as React from 'react'
import { Suspense } from 'react'
import { Header } from '@/components/layout'
import { getCachedUser } from '@/lib/auth/session'
import { SettingLayoutClient } from './client-layout'
import { Spinner } from '@/components/ui/spinner'

interface SettingLayoutProps {
  children: React.ReactNode
}

export default async function SettingLayout({ children }: SettingLayoutProps) {
  const user = await getCachedUser()
  return (
    <div className="min-h-screen bg-background">
      <Header initialUser={user} />
      <Suspense
        fallback={
          <div className="p-6 flex items-center gap-2 text-muted-foreground">
            <Spinner variant="circle" className="h-5 w-5" />
            <span>Loading...</span>
          </div>
        }
      >
        <SettingLayoutClient>
          {children}
        </SettingLayoutClient>
      </Suspense>
    </div>
  )
}
