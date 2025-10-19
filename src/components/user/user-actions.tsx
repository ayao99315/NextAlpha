"use client"

import { Button } from '@/components/ui/button'
import { Eye, Edit, Trash2 } from 'lucide-react'
import { logger } from '@/lib/logger'
import type { User } from '@/lib/schemas'

type Props = {
  user: User
  onDelete: (userId: string) => void
  isDeleting: boolean
  onView?: (userId: string) => void
  onEdit?: (userId: string) => void
}

/** Row action buttons: view/edit/delete */
export function UserActions({ user, onDelete, isDeleting, onView, onEdit }: Props) {
  const handleView = (userId: string) => {
    if (onView) return onView(userId)
    logger.info('Viewing user details', { userId })
  }

  const handleEdit = (userId: string) => {
    if (onEdit) return onEdit(userId)
    logger.info('Editing user', { userId })
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleView(user.id)}
        className="h-8 w-8"
        disabled={isDeleting}
      >
        <Eye className="h-4 w-4" />
        <span className="sr-only">View user {user.name || user.email}</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleEdit(user.id)}
        className="h-8 w-8"
        disabled={isDeleting}
      >
        <Edit className="h-4 w-4" />
        <span className="sr-only">Edit user {user.name || user.email}</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(user.id)}
        className="h-8 w-8"
        disabled={isDeleting}
      >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Delete user {user.name || user.email}</span>
      </Button>
    </div>
  )
}

