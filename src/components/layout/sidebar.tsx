'use client'

import * as React from 'react'
import { ChevronDown, Settings } from 'lucide-react'
import { Link, usePathname } from '@/i18n/routing'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { SIDEBAR_NAV_ADMIN } from '@/config/sidebar-nav'
import { useTranslations } from 'next-intl'

// Types copied from previous navigation.tsx, now colocated here
type IconType = React.ComponentType<{ className?: string }>

export type NavLinkItem = {
  type: 'link'
  title?: string
  titleKey?: string
  url: string
  icon?: IconType
}

export type NavChild = {
  title?: string
  titleKey?: string
  url: string
  icon?: IconType
}

export type NavCollapsibleItem = {
  type: 'collapsible'
  title?: string
  titleKey?: string
  icon?: IconType
  children: NavChild[]
}

export type NavSection = {
  group?: string
  groupKey?: string
  items: (NavLinkItem | NavCollapsibleItem)[]
}

export type NavigationProps = {
  items: NavSection[]
  header?: { icon?: IconType; label?: string }
}

// Local Navigation implementation (merged from navigation.tsx)
export function Navigation({ items, header }: NavigationProps) {
  const pathname = usePathname()
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const t = useTranslations()

  function NavRow({ title, titleKey, url, icon: Icon, depth = 0 }: { title?: string; titleKey?: string; url: string; icon?: IconType; depth?: number }) {
    const isActive = pathname === url
    const label = titleKey ? t(titleKey as any) : (title ?? '')
    return (
      <Button
        asChild
        variant="ghost"
        className={cn(
          'w-full justify-start h-9 gap-3 px-2',
          depth > 0 && 'pl-8',
          isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
        )}
      >
        <Link href={url}>
          {Icon ? <Icon className="size-4" /> : <span className="inline-block w-4" />}
          {label}
        </Link>
      </Button>
    )
  }

  return (
    <nav className="space-y-6">
      {header && (
        <div className="flex items-center gap-2 text-sm font-medium px-2">
          {header.icon ? <header.icon className="size-4" /> : <span className="inline-block w-4" />}
          {header.label}
        </div>
      )}

      {items.map((section, sIdx) => (
        <div key={(section.groupKey ?? section.group) ?? sIdx} className="space-y-2">
          {(section.groupKey || section.group) && (
            <div className="px-2 text-xs font-medium text-muted-foreground">{section.groupKey ? t(section.groupKey as any) : section.group}</div>
          )}
          <div className="space-y-1">
            {section.items.map((item, iIdx) => {
              if (item.type === 'link') {
                return (
                  <NavRow
                    key={`${section.groupKey ?? section.group ?? sIdx}-${(item as any).titleKey ?? (item as any).title}-${iIdx}`}
                    title={item.title}
                    titleKey={(item as any).titleKey}
                    url={item.url}
                    icon={item.icon}
                  />
                )}

              const key = `${section.groupKey ?? section.group ?? sIdx}-${(item as any).titleKey ?? (item as any).title}`
              const isOpen = open[key] ?? false
              const Icon = item.icon

              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => setOpen((s) => ({ ...s, [key]: !s[key] }))}
                    className={cn(
                      'w-full flex items-center gap-3 h-9 px-2 rounded-md text-sm',
                      'text-foreground hover:bg-muted/70'
                    )}
                  >
                    {Icon ? <Icon className="size-4" /> : <span className="inline-block w-4" />}
                    <span className="flex-1 text-left">{(item as any).titleKey ? t((item as any).titleKey) : (item as any).title}</span>
                    <ChevronDown className={cn('size-4 transition-transform', isOpen && 'rotate-180')} />
                  </button>
                  {isOpen && (
                    <div className="mt-1 space-y-1">
                      {item.children.map((c) => (
                        <NavRow key={(c as any).titleKey ?? c.title} title={c.title} titleKey={(c as any).titleKey} url={c.url} icon={c.icon} depth={1} />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

// Unified navigation configuration for Admin and Settings sections
// Navigation data moved to src/config/sidebar-nav.ts

// Renamed component: SideBar
export function SideBar() {
  return <Navigation items={SIDEBAR_NAV_ADMIN} header={{ icon: Settings, label: 'Admin Kit' }} />
}
