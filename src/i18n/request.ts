import {getRequestConfig} from 'next-intl/server'
import {defaultLocale, locales} from './config'

export default getRequestConfig(async ({ locale }) => {
  const input = locale ?? defaultLocale
  const normalized = (locales as readonly string[]).includes(input) ? input : defaultLocale
  // Lazy load messages by locale
  const messages = (await import(`./messages/${normalized}.json`)).default
  return { locale: normalized, messages }
})
