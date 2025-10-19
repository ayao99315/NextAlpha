// next-intl config for App Router (JS variant for Turbopack resolution)
import {getRequestConfig} from 'next-intl/server'

export default getRequestConfig(async ({locale}) => {
  const locales = ['en', 'zh']
  const defaultLocale = 'en'
  const input = locale ?? defaultLocale
  const normalized = locales.includes(input) ? input : defaultLocale
  const messages = (await import(`./src/i18n/messages/${normalized}.json`)).default
  return {locale: normalized, messages}
})

