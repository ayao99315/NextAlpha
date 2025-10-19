"use client"

import { useEffect, useState, useTransition } from 'react'
import type { User } from '@/lib/schemas'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { updateProfileName } from '@/actions/settings'
import { setUserFromServer } from '@/lib/store'
import { Spinner } from '@/components/ui/spinner'
import { useClientUser } from '@/hooks/use-client-user'

type Props = { initialUser: User | null }

export function ProfileForm({ initialUser }: Props) {
  const { user } = useClientUser(initialUser)
  const [name, setName] = useState(initialUser?.name ?? '')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  // Keep local input in sync when global user updates
  useEffect(() => {
    setName(user?.name ?? '')
  }, [user?.name])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const fd = new FormData()
    fd.set('name', name)
    startTransition(async () => {
      const res = await updateProfileName(null, fd)
      if (res?.success) {
        // sync client store for immediate UI update
        const updated = res.data.user as User | undefined
        if (updated) setUserFromServer(updated)
      } else if (res?.error) {
        setError(res.error.message)
      }
    })
  }

  return (
    <form className="space-y-6 max-w-xl" onSubmit={onSubmit}>
      <div>
        <h2 className="text-xl font-semibold">个人资料</h2>
        <p className="mt-2 text-sm text-muted-foreground">仅支持修改用户名，头像与邮箱暂不支持</p>
      </div>

      {error && (
        <Alert className="px-3 py-1.5 text-sm">
          <AlertDescription className="font-medium">{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">邮箱</Label>
        <Input id="email" value={user?.email ?? ''} readOnly disabled />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">用户名</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div>
        <Button type="submit" disabled={isPending} className="gap-2">
          {isPending && <Spinner variant="circle" className="h-4 w-4" />}
          保存更改
        </Button>
      </div>
    </form>
  )
}
