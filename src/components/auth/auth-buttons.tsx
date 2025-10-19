/**
 * Authentication buttons for header
 * Shows sign in/sign up buttons for unauthenticated users
 */

import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/routing'
import { ROUTES } from '@/lib/constants'

export function AuthButtons() {
  return (
    <div className="flex items-center space-x-2">
      <Button variant="ghost" size="sm" asChild>
        <Link href={ROUTES.SIGNIN}>登录</Link>
      </Button>
      <Button size="sm" asChild>
        <Link href={ROUTES.SIGNUP}>注册</Link>
      </Button>
    </div>
  )
}
