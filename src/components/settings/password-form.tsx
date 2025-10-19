"use client"

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { changePasswordSchema } from '@/lib/schemas'
import { mapAuthApiError } from '@/lib/auth/errors'
import { getErrorMessage } from '@/lib/constants'
import { useTranslations } from 'next-intl'
import { ACTION_ERRORS } from '@/lib/utils/action-error'
import { Spinner } from '@/components/ui/spinner'

export function ChangePasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const t = useTranslations()

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    const fd = new FormData(e.currentTarget)
    const raw = {
      oldPassword: String(fd.get('oldPassword') || ''),
      newPassword: String(fd.get('newPassword') || ''),
      confirmPassword: String(fd.get('confirmPassword') || ''),
    }
    const parsed = changePasswordSchema.safeParse(raw)
    if (!parsed.success) {
      const flat = parsed.error.flatten()
      setError(flat.fieldErrors?.confirmPassword?.[0] || flat.fieldErrors?.newPassword?.[0] || flat.fieldErrors?.oldPassword?.[0] || getErrorMessage(ACTION_ERRORS.VALIDATION_ERROR, (k, v) => t(k, v as any)))
      setIsLoading(false)
      return
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPassword: parsed.data.oldPassword,
          newPassword: parsed.data.newPassword,
        }),
      })
      if (res.ok) {
        setSuccess('密码已更新')
        e.currentTarget.reset()
      } else {
        let code: string | undefined
        try {
          const data = await res.json()
          code = data?.error?.code || data?.code
        } catch {}
        const mapped = mapAuthApiError({ status: res.status, code: code ?? null, message: null }, (k, v) => t(k, v as any))
        setError(mapped.uiMessage)
      }
    } catch {
      setError(getErrorMessage(ACTION_ERRORS.NETWORK_ERROR, (k, v) => t(k, v as any)))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className="space-y-6 max-w-xl" onSubmit={onSubmit}>
      <div>
        <h2 className="text-xl font-semibold">修改密码</h2>
        <p className="mt-2 text-sm text-muted-foreground">使用您的当前密码验证并设置新密码</p>
      </div>

      {error && (
        <Alert className="px-3 py-1.5 text-sm">
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="px-3 py-1.5 text-sm">
          <AlertDescription className="font-medium">{success}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="oldPassword">当前密码</Label>
        <Input id="oldPassword" name="oldPassword" type="password" autoComplete="current-password" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="newPassword">新密码</Label>
        <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">确认新密码</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
      </div>

      <div>
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading && <Spinner variant="circle" className="h-4 w-4" />}
          更新密码
        </Button>
      </div>
    </form>
  )
}
