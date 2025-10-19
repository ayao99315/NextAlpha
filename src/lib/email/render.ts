/**
 * Render React email template to HTML/Text using @react-email/render
 */
import { render } from '@react-email/render'
import type { ReactElement } from 'react'

export function renderEmail(jsx: ReactElement) {
  const html = render(jsx, { pretty: true })
  const text = render(jsx, { plainText: true })
  return { html, text }
}

