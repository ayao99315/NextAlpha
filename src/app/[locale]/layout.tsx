import {NextIntlClientProvider} from 'next-intl'
import {setRequestLocale} from 'next-intl/server'
import type {ReactNode} from 'react'
import {locales} from '@/i18n/config'

export function generateStaticParams() {
  return locales.map((locale) => ({locale}))
}

export default async function LocaleLayout({
  params,
  children
}: {
  params: Promise<{ locale: string }>
  children: ReactNode
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const messages = (await import(`@/i18n/messages/${locale}.json`).catch(async () => ({
    default: (await import('@/i18n/messages/en.json')).default
  }))).default

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  )
}
