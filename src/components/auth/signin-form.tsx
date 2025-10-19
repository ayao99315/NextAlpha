/**
 * Sign in form component using Better Auth API directly
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Link, useRouter } from '@/i18n/routing'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { ROUTES, getErrorMessage } from '@/lib/constants'
import { logger } from '@/lib/logger'
import { loginSchema } from '@/lib/schemas'
import { ACTION_ERRORS } from '@/lib/utils/action-error'
import { mapAuthApiError } from '@/lib/auth/errors'
import { AuthErrorAlert } from './auth-error-alert'
import { setUserFromServer } from '@/lib/store'


/**
 * Sign in form component - uses Better Auth API directly
 */
export function SignInForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const search = useSearchParams()
  const t = useTranslations()
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    const form = e.currentTarget
    const formData = new FormData(form)
    
    // Client-side validation using Zod schema
    const raw = {
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
    }
    const parsed = loginSchema.safeParse(raw)
    if (!parsed.success) {
      const flat = parsed.error.flatten()
      const emailMsg = flat.fieldErrors?.email?.[0]
      const pwdMsg = flat.fieldErrors?.password?.[0]
      setError(emailMsg || pwdMsg || '')
      setIsLoading(false)
      return
    } else {
      setError('')
    }
    
    try {
      const next = search?.get('next') || ROUTES.ADMIN_ROOT
      const callbackURL = next.startsWith('/') ? next : ROUTES.ADMIN_ROOT

      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: parsed.data.email,
          password: parsed.data.password,
          callbackURL,
        }),
      })
      
      if (response.ok) {
        // 登录成功，使用后端 url/redirect，或回退到 callbackURL
        let redirectUrl = callbackURL
        try {
          const result = await response.json()
          redirectUrl = (result?.url || result?.redirect || callbackURL) as string
        } catch {}
        // Seed local UI snapshot once to improve header rendering on public pages
        try {
          const s = await fetch('/api/auth/get-session', { cache: 'no-store' })
          if (s.ok) {
            const data = await s.json()
            if (data?.user) setUserFromServer(data.user)
          }
        } catch {}
        if (redirectUrl.startsWith('/')) {
          router.push(redirectUrl)
        } else {
          router.push(ROUTES.ADMIN_ROOT)
        }
        router.refresh()
      } else {
        // 登录失败：基于状态码/错误码的统一映射
        let errCode: string | undefined
        try {
          const data = await response.json()
          errCode = data?.error?.code || data?.code
          logger.error('Login failed', { status: response.status, code: errCode, error: data })
        } catch (parseError) {
          const text = await response.text().catch(() => '')
          logger.error('Login failed (non-JSON)', { status: response.status, text, parseError })
        }
        const mapped = mapAuthApiError({ status: response.status, code: errCode ?? null, message: null }, (k, v) => t(k, v as any))
        setError(mapped.uiMessage)
        setIsLoading(false)
      }
    } catch (error) {
      logger.error('Login error', { error })
      setError(getErrorMessage(ACTION_ERRORS.NETWORK_ERROR, (k, v) => t(k, v as any)))
      setIsLoading(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* Global error alert */}
      <AuthErrorAlert message={error} show={!!error} border="primary" />

      <div className="space-y-2">
        <Label htmlFor="email" className="block text-sm">
          邮箱地址
        </Label>
        <Input
          type="email"
          required
          name="email"
          id="email"
          placeholder="请输入邮箱地址"
          autoComplete="email"
        />
        {/* Field-level error messages unified into the single placeholder below */}
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-sm">
            密码
          </Label>
          <Button asChild variant="link" size="sm">
            <Link href="/forgot-password" className="text-sm">
              忘记密码?
            </Link>
          </Button>
        </div>
        <Input
          type="password"
          required
          name="password"
          id="password"
          placeholder="请输入密码"
          autoComplete="current-password"
        />
        {/* Field-level error messages unified into the single placeholder below */}
      </div>

      {/* Removed bottom error placeholder to avoid double spacing */}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? t('auth.signingIn') : t('auth.signIn')}
      </Button>
    </form>
  )
}
