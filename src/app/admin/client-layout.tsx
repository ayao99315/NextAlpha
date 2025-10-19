'use client'

import * as React from 'react'
import { Link, usePathname } from '@/i18n/routing'
import { SidebarLayout } from '@/components/layout'
import type { User as UserType } from '@/lib/schemas'
import { setUserFromServer, useUserStore } from '@/lib/store'
import { ROUTES } from '@/lib/constants'
import { SideBar, type NavLinkItem, type NavCollapsibleItem } from '@/components/layout/sidebar'
import { SIDEBAR_NAV_ADMIN } from '@/config/sidebar-nav'
import { useTranslations } from 'next-intl'

interface AdminLayoutClientProps {
  children: React.ReactNode
  initialUser?: UserType | null
}

function PageTitle() {
  const pathname = usePathname()
  const t = useTranslations()
  const flat: { title: string; url: string }[] = []
  SIDEBAR_NAV_ADMIN.forEach((sec) => {
    sec.items.forEach((it) => {
      if (it.type === 'link') {
        const link = it as NavLinkItem
        flat.push({ title: (link as any).titleKey ? t((link as any).titleKey) : (link.title as string), url: link.url })
      } else if (it.type === 'collapsible') {
        const col = it as NavCollapsibleItem
        col.children.forEach((c) => flat.push({ title: (c as any).titleKey ? t((c as any).titleKey) : (c.title as string), url: c.url }))
      }
    })
  })
  const currentItem = flat.find((i) => i.url === pathname)
  const title = currentItem?.title || 'Dashboard'

  return (
    <div className="mb-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
        <Link href={ROUTES.ADMIN_ROOT} className="hover:text-foreground">
          Admin
        </Link>
        {currentItem && (
          <>
            <span>/</span>
            <span>{title}</span>
          </>
        )}
      </div>
    </div>
  )
}

export function AdminLayoutClient({ children, initialUser = null }: AdminLayoutClientProps) {
  React.useEffect(() => {
    if (initialUser) {
      try {
        const state = useUserStore.getState()
        if (!state.currentUser && !state.uiUserSnapshot) {
          setUserFromServer(initialUser)
        }
      } catch {}
    }
  }, [initialUser])

  return (
    <SidebarLayout sidebar={<SideBar />}>
      <div className="p-0">
        <PageTitle />
        {children}
      </div>
    </SidebarLayout>
  )
}
