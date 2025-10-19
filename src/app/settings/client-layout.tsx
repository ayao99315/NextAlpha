'use client'

import * as React from 'react'
import { Link, usePathname } from '@/i18n/routing'
import { SidebarLayout } from '@/components/layout'
import { SideBar, type NavLinkItem, type NavCollapsibleItem } from '@/components/layout/sidebar'
import { SIDEBAR_NAV_SETTINGS } from '@/config/sidebar-nav'
import { ROUTES } from '@/lib/constants'
import { useTranslations } from 'next-intl'

interface SettingLayoutClientProps {
  children: React.ReactNode
}

function PageTitle() {
  const pathname = usePathname()
  const t = useTranslations()
  const flat: { title: string; url: string }[] = []
  SIDEBAR_NAV_SETTINGS.forEach((sec) => {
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
  const title = currentItem?.title || 'Settings'

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
        <Link href={ROUTES.SETTING_ROOT} className="hover:text-foreground">
          Settings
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

export function SettingLayoutClient({ children }: SettingLayoutClientProps) {
  return (
    <SidebarLayout sidebar={<SideBar />}>
      <div className="p-0">
        <PageTitle />
        {children}
      </div>
    </SidebarLayout>
  )
}
