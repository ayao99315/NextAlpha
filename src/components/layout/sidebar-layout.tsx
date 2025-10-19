"use client"

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Footer } from './footer'

export function SidebarLayout({
  sidebar,
  children,
  className,
  contentClassName,
}: {
  sidebar: React.ReactNode
  children: React.ReactNode
  className?: string
  contentClassName?: string
}) {
  return (
    <div className={cn('flex flex-col min-h-screen w-full', className)}>
      <div className="flex flex-1 min-h-0 gap-6 items-stretch px-4 md:px-6 py-6">
        <aside className="w-64 shrink-0 pl-0">
          {sidebar}
        </aside>
        <main className={cn('flex-1 h-full min-h-0', contentClassName)}>
          {children}
        </main>
      </div>
      <Footer />
    </div>
  )
}
