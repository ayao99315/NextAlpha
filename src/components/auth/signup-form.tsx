/**
 * Sign up form component using Better Auth API directly
 */

'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthErrorAlert } from './auth-error-alert'
import { useState } from 'react'
import { logger } from '@/lib/logger'
import { signUpSchema } from '@/lib/schemas'
import { getErrorMessage } from '@/lib/constants'
import { ACTION_ERRORS } from '@/lib/utils/action-error'
import { mapAuthApiError } from '@/lib/auth/errors'
import { useTranslations } from 'next-intl'

/**
 * Sign up form component - uses Better Auth API directly
 */
export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  const t = useTranslations()

  // Show success message if registration completed
  if (isSuccess) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border bg-gradient-to-b from-background to-muted/40 p-6 text-center shadow-sm">
          <div className="text-foreground">
            <svg className="mx-auto mb-3 h-12 w-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <h3 className="mb-2 text-lg font-medium">注册成功！</h3>
            <p className="text-sm">注册成功！请检查您的邮箱完成验证</p>
            <p className="mt-2 text-xs text-muted-foreground">验证邮件可能在垃圾邮件文件夹中，请注意查收</p>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const form = e.currentTarget
    const formData = new FormData(form)

    // Use email as default name if name is not provided
    const email = formData.get('email') as string
    if (email && !formData.get('name')) {
      formData.set('name', email.split('@')[0] || email)
    }

    // Client-side validation using Zod schema
    const raw = {
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
    }
    const parsed = signUpSchema.safeParse(raw)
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
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(formData.get('email') || ''),
          password: String(formData.get('password') || ''),
          name: String(formData.get('name') || (String(formData.get('email') || '').split('@')[0] || '')),
        }),
      })

      if (response.ok) {
        // Registration successful, show success page
        setIsSuccess(true)
      } else {
        // 注册失败：基于状态码/错误码的统一映射
        let errCode: string | undefined
        try {
          const data = await response.json()
          errCode = data?.error?.code || data?.code
          logger.error('Registration failed', { status: response.status, code: errCode, error: data })
        } catch (parseError) {
          const text = await response.text().catch(() => '')
          logger.error('Registration failed (non-JSON)', { status: response.status, text, parseError })
        }
        const mapped = mapAuthApiError({ status: response.status, code: errCode ?? null, message: null }, (k, v) => t(k, v as any))
        setError(mapped.uiMessage)
        setIsLoading(false)
      }
    } catch (error) {
      logger.error('Registration error', { error })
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
        {/* Field-level error messages are unified into the single placeholder above */}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm">
          密码
        </Label>
        <Input
          type="password"
          required
          name="password"
          id="password"
          placeholder="至少8个字符，包含字母和数字"
          autoComplete="new-password"
        />
        {/* Field-level error messages are unified into the single placeholder above */}
      </div>

      {/* Removed bottom error placeholder to avoid duplicate spacing */}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? t('auth.signingUp') : t('auth.createAccount')}
      </Button>
    </form>
  )
}
