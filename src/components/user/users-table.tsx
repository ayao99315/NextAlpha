"use client"

import Image from 'next/image'
import type { User } from '@/lib/schemas'
import { getUserAvatar } from '@/lib/constants'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UserRoleBadge } from './user-role-badge'
import { UserActions } from './user-actions'

type Props = {
  users: User[]
  onDelete: (userId: string) => void
  deletingUserId?: string | null
}

/** Users data table */
export function UsersTable({ users, onDelete, deletingUserId }: Props) {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left font-semibold">User</TableHead>
            <TableHead className="text-left font-semibold">Registration Date</TableHead>
            <TableHead className="text-left font-semibold">Role</TableHead>
            <TableHead className="text-left font-semibold">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length > 0 ? (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Image
                      src={getUserAvatar(user.image, user.role || 'FREE_USER')}
                      alt={`Avatar for ${user.name || user.email}`}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                    <div>
                      <div className="font-medium text-foreground">{user.name || 'No name'}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{formatDate(new Date(user.createdAt))}</TableCell>
                <TableCell>
                  <UserRoleBadge role={user.role} />
                </TableCell>
                <TableCell className="text-right">
                  <UserActions
                    user={user}
                    onDelete={onDelete}
                    isDeleting={deletingUserId === user.id}
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No users found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

