"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "@/i18n/routing"
import { useSearchParams } from "next/navigation"
import { ROUTES } from "@/lib/constants"

type Options = {
  delayMs?: number
  to?: string
}

/**
 * Auto redirect helper for unauthorized scenarios
 */
export function useAuthRedirect(opts: Options = {}) {
  const router = useRouter()
  const search = useSearchParams()
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    const delay = typeof opts.delayMs === "number" ? opts.delayMs : 1500
    const next = search?.get("next") ?? "/"
    const target = opts.to ?? `${ROUTES.SIGNIN}?next=${encodeURIComponent(next)}`

    timeoutRef.current = window.setTimeout(() => {
      router.replace(target)
    }, delay)

    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [opts.delayMs, opts.to, router, search])
}
