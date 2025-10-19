"use client"

import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'

type Props = {
  value: string
  onChange: (value: string) => void
  loading?: boolean
}

/** Search input with leading icon/spinner */
export function UsersSearch({ value, onChange, loading }: Props) {
  return (
    <div className="relative">
      {loading ? (
        <Spinner variant="circle" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      ) : (
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      )}
      <Input
        placeholder="Search users by name or email..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10"
        aria-label="Search users"
      />
    </div>
  )
}

