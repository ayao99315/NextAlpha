import * as React from 'react'
import { Header } from '@/components/layout'
import { getCachedUser } from '@/lib/auth/session'
import { AdminLayoutClient } from './client-layout'

interface AdminLayoutProps {
  children: React.ReactNode
}

// Server Component layout - handles Header and passes content to client
export default async function AdminLayout({ children }: AdminLayoutProps) {
  const user = await getCachedUser()
  return (
    <div className="min-h-screen bg-background">
      {/* Server Component Header with SSR user */}
      <Header initialUser={user} />
      
      {/* Client Component for interactive parts */}
      <AdminLayoutClient initialUser={user}>
        {children}
      </AdminLayoutClient>
    </div>
  )
}
