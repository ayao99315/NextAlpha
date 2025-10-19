"use client"

import { Badge } from '@/components/ui/badge'
import type { User } from '@/lib/schemas'

/** Render role as a styled badge */
export function UserRoleBadge({ role }: { role: User['role'] }) {
  const getRoleConfig = (r: User['role']) => {
    switch (r) {
      case 'ADMIN':
        return { variant: 'destructive' as const, label: 'Admin' }
      case 'PRO_MEMBER':
        return { variant: 'default' as const, label: 'Pro Member' }
      case 'FREE_USER':
      default:
        return { variant: 'secondary' as const, label: 'Free User' }
    }
  }
  const cfg = getRoleConfig(role)
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

