"use client"

import * as React from 'react'
import { useTransition, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'
import { getUsersWithProfiles, deleteUser } from '@/actions/user'
import { useActionFeedback } from '@/hooks/use-action-feedback'
import type { ActionResult } from '@/lib/utils/action-result'
import type { User } from '@/lib/schemas'
import { Spinner } from '@/components/ui/spinner'
import { UsersSearch } from '@/components/user/users-search'
import { UsersTable } from '@/components/user/users-table'
import { UsersPagination } from '@/components/user/users-pagination'

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isPending, startTransition] = useTransition()
  const [actionResult, setActionResult] = useState<ActionResult<unknown> | null>(null)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)

  // Handle UI feedback for all actions
  useActionFeedback(actionResult)

  // Pagination settings
  const itemsPerPage = 10

  // Load users data from database
  const loadUsers = React.useCallback(() => {
    startTransition(async () => {
      const result = await getUsersWithProfiles()
      setActionResult(result)

      if (result.success) {
        setUsers(result.data)
        logger.info('Users loaded successfully', { count: result.data.length })
      }
    })
  }, [])

  React.useEffect(() => {
    loadUsers()
  }, [loadUsers])

  // Handle user deletion with optimistic updates
  const handleDeleteUser = (userId: string) => {
    setDeletingUserId(userId)
    startTransition(async () => {
      const result = await deleteUser(userId)
      setActionResult(result)

      if (result.success) {
        // Optimistic update: remove user from local state immediately
        setUsers(prev => prev.filter(user => user.id !== userId))
        logger.info('User deleted and UI updated', { userId })
      }
      setDeletingUserId(null)
    })
  }

  const handleAddUser = () => {
    logger.info('Adding new user')
    // TODO: Implement add new user functionality
  }

  // Filter users based on search term
  const filteredUsers = React.useMemo(() => {
    if (!searchTerm.trim()) {
      return users
    }

    const term = searchTerm.toLowerCase()
    return users.filter(
      user =>
        (user.name?.toLowerCase().includes(term)) ||
        user.email.toLowerCase().includes(term)
    )
  }, [users, searchTerm])

  // Calculate pagination data
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentUsers = filteredUsers.slice(startIndex, endIndex)

  // Reset to first page when search term changes
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  // NOTE: Keep date formatting inside table cells if needed.

  React.useEffect(() => {
    logger.info('Users management page loaded', {
      totalUsers: users.length,
      filteredUsers: filteredUsers.length,
      currentPage,
      totalPages
    })
  }, [users.length, filteredUsers.length, currentPage, totalPages])

  // Handle pagination navigation
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    logger.info('Page changed', { newPage: page, totalPages })
  }

  // Loading state - show when initially loading or when no users loaded yet
  const isInitialLoading = isPending && users.length === 0

  return (
    <div className="space-y-6">
      {/* Page header with title and add user button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="mt-2 text-muted-foreground">
            Manage user accounts, permissions, and settings
          </p>
        </div>
        <Button onClick={handleAddUser} className="gap-2">
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Users section */}
      <div className="space-y-4">
        {/* Search + summary row */}
        <div className="flex items-center justify-between gap-4">
          <div className="w-full max-w-sm">
            <UsersSearch
              value={searchTerm}
              onChange={setSearchTerm}
              loading={isPending && !isInitialLoading}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Total: {users.length} users
          </p>
        </div>

        {/* Loading State */}
        {isInitialLoading && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 py-4">
              <Spinner variant="circle" className="h-5 w-5" />
              <span className="text-muted-foreground">Loading users...</span>
            </div>
          </div>
        )}

        {/* Users table */}
        {!isInitialLoading && (
          currentUsers.length > 0 ? (
            <UsersTable
              users={currentUsers}
              onDelete={handleDeleteUser}
              deletingUserId={deletingUserId}
            />
          ) : (
            <div className="text-center text-muted-foreground border rounded-lg py-8">
              {searchTerm ? 'No users found matching your search.' : 'No users found.'}
            </div>
          )
        )}

        {/* Pagination */}
        {!isInitialLoading && filteredUsers.length > itemsPerPage && (
          <UsersPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onChange={handlePageChange}
          />
        )}
      </div>
    </div>
  )
}
