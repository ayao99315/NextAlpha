"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAuthRedirect } from "@/hooks/use-auth-redirect"
import { Spinner } from "@/components/ui/spinner"
import { Link } from "@/i18n/routing"
import { useSearchParams } from "next/navigation"
import { ROUTES } from "@/lib/constants"

/**
 * Unauthorized access page
 * Shows login required message and automatically redirects to login page
 */
export default function UnauthorizedPage() {
  useAuthRedirect({ delayMs: 1500 })
  const search = useSearchParams()
  const next = search?.get("next") ?? "/"
  const signinUrl = `${ROUTES.SIGNIN}?next=${encodeURIComponent(next)}`

  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>需要登录</AlertDialogTitle>
          <AlertDialogDescription>
            您访问的页面需要登录，正在跳转到登录界面…
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="mt-2 flex items-center gap-2">
          <Spinner variant="circle" className="h-4 w-4" />
          <span className="text-xs text-muted-foreground">正在跳转…</span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          页面未自动跳转？
          <Link href={signinUrl} className="ml-1 text-primary underline underline-offset-4">
            点这里
          </Link>
          手动跳转到登录页面
        </p>
      </AlertDialogContent>
    </AlertDialog>
  )
}
