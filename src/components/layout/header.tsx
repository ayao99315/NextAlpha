import { AnimatedThemeToggler } from "@/components/magicui";
import { LanguageToggle } from "@/components/layout/language-toggle";
import HeaderUserArea from './header-user'
import type { User } from '@/lib/schemas'
import { Link } from "@/i18n/routing"
import Image from "next/image"
import { Logo } from '@/components/layout'
import { Button } from "../ui/button";
import { ROUTES } from "@/lib/constants";
import { LargeSearchToggle, SearchToggle } from 'fumadocs-ui/components/layout/search-toggle'
import { HEADER_NAV } from '@/config/header-nav'
import { getTranslations } from 'next-intl/server'

/**
 * Website header navigation component
 * Contains logo, navigation links and authentication UI
 */
export async function Header({ initialUser, showSearch }: { initialUser?: User | null; showSearch?: boolean }) {
  const t = await getTranslations()
  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* 使用与 admin 一致的左右内边距 */}
      <div className="w-full px-4 md:px-6 flex h-14 items-center">
        {/* Left: logo + primary nav. Left padding equals right padding via px-6 */}
        <div className="hidden md:flex items-center">
          <Link href="/" aria-label="go home" className="block w-fit mr-8 lg:mr-10 xl:mr-12">
            <Logo />
          </Link>

          {/* Navigation links */}
          <nav className="flex items-center text-sm gap-7 lg:gap-8">
            {HEADER_NAV.map((item) => {
              const label = t(item.labelKey as any)
              return (
                <Link
                  key={item.labelKey}
                  href={item.href}
                  className="transition-colors hover:text-foreground/80 text-foreground font-bold"
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Mobile logo */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none flex items-center gap-2">
            {/* 去掉多余的左边距，保证与页面左边缘（px 对齐）一致 */}
            <Link href="/" className="ml-0 mr-6 flex items-center space-x-2 md:hidden">
              <Image
                src="/brands/logo.svg"
                alt="NextAlpha"
                width={42}
                height={42}
                className="dark:invert"
              />
            </Link>
          </div>

          {/* Authentication and controls */}
          <div className="flex items-center space-x-2 pr-0">
            {showSearch && (
              <>
                <div className="hidden md:block w-64">
                  <LargeSearchToggle className="w-full" />
                </div>
                <SearchToggle className="p-2 md:hidden" />
              </>
            )}
            <Button variant="ghost" size="sm" asChild>
              <Link href={ROUTES.ADMIN_ROOT}>{t('header.console')}</Link>
            </Button>
            <LanguageToggle />
            <AnimatedThemeToggler />
            <HeaderUserArea initialUser={initialUser ?? null} />
          </div>
        </div>
      </div>
    </header>
  )
}
