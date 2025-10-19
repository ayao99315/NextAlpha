"use client"

import * as React from "react"
import { Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Language toggle used in Header.
 * Integrates with next-intl locale + cookie preference.
 */
import { useLocale } from 'next-intl'
import { useRouter } from '@/i18n/routing'

export function LanguageToggle() {
  const locale = useLocale()
  const router = useRouter()

  const switchTo = (next: string) => {
    // Persist preference for 1 year
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000`
    // Stay on current route; next-intl router will update prefix
    router.replace({ href: undefined, locale: next as any } as any)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full">
          <Languages className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => switchTo('zh')} aria-checked={locale === 'zh'} role="menuitemradio">
          🇨🇳 中文
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => switchTo('en')} aria-checked={locale === 'en'} role="menuitemradio">
          🇺🇸 English
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
