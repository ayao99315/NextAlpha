import type { ReactNode } from 'react'
import { RootProvider } from 'fumadocs-ui/provider'
import { DocsLayout as FumaDocsLayout } from 'fumadocs-ui/layouts/notebook'
import CustomSearchDialog from '@/components/docs/custom-search-dialog'
import { getTree, type DocLocale, SUPPORTED_DOC_LOCALES } from '@/lib/docs/source'
import { Header } from '@/components/layout/header'

export default async function DocsLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: localeParam } = await params
  const lang = (localeParam as DocLocale) ?? 'zh'
  // Guard: fallback to 'zh' if unsupported
  const locale: DocLocale = (SUPPORTED_DOC_LOCALES.includes(lang as DocLocale) ? (lang as DocLocale) : 'zh')
  const tree = getTree(locale)
  return (
    <RootProvider
      // Keep Fumadocs context, rely on our global theme tokens
      theme={{ enabled: true, attribute: 'class', defaultTheme: 'system' }}
      search={{ enabled: true, SearchDialog: CustomSearchDialog, options: { api: '/api/docs' } }}
      i18n={{ locale }}
    >
      {/* Global site header for consistent navigation across /docs */}
      <Header initialUser={null} showSearch />
      <FumaDocsLayout
        nav={{ enabled: false }}
        tree={tree}
        // Keep sidebar from Fumadocs, but rely on our global header
        containerProps={{ className: 'bg-background text-foreground' }}
        disableThemeSwitch
        searchToggle={{ enabled: false }}
        sidebar={{
          defaultOpenLevel: 1,
          collapsible: true,
          className: 'bg-sidebar text-sidebar-foreground border-r border-sidebar-border',
        }}
      >
        {children}
      </FumaDocsLayout>
    </RootProvider>
  )
}
