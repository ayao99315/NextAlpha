"use client"

import { Link, useRouter } from "@/i18n/routing"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/constants"

export default function ForbiddenPage() {
  const router = useRouter()
  const handleBack = () => {
    if (typeof window !== 'undefined') {
      if (window.history.length > 1 && document.referrer) {
        router.back()
      } else {
        router.push(ROUTES.LANDING)
      }
    } else {
      router.push(ROUTES.LANDING)
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Card className="mx-auto w-full max-w-md space-y-4 p-6 text-center">
        <div className="space-y-2">
          <div className="text-3xl font-bold">403</div>
          <p className="text-sm text-muted-foreground">抱歉，您没有访问该页面的权限。</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Button asChild variant="outline">
            <Link href={ROUTES.LANDING}>返回首页</Link>
          </Button>
          <Button onClick={handleBack}>返回上一页</Button>
        </div>
      </Card>
    </div>
  )
}
