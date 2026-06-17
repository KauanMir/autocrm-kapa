'use client'

import { useState, useTransition } from 'react'
import { MoreHorizontal, UserPlus } from 'lucide-react'
import { toast } from 'sonner'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { InviteUserDialog } from './invite-user-dialog'
import { EditUserDialog } from './edit-user-dialog'
import { toggleUserStatus } from '@/actions/users'
import { ROLE_LABELS } from '@/constants/roles'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'

// ---------------------------------------------------------------------------
// Role badge variant mapping
// ---------------------------------------------------------------------------

const ROLE_BADGE_VARIANT: Record<string, 'default' | 'secondary' | 'outline'> = {
  super_admin: 'default',
  admin: 'default',
  sdr: 'secondary',
  seller: 'outline',
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface UsersTableProps {
  users: Profile[]
  currentUserId: string
  maxUsers: number
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function UsersTable({ users, currentUserId, maxUsers }: UsersTableProps) {
  const [editTarget, setEditTarget] = useState<Profile | null>(null)
  const [isPending, startTransition] = useTransition()

  const activeCount = users.filter((u) => u.is_active).length

  function handleToggleStatus(user: Profile) {
    startTransition(async () => {
      const result = await toggleUserStatus(user.id, !user.is_active)
      if (result.success) {
        toast.success(user.is_active ? 'Usuário desativado.' : 'Usuário reativado.')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Usuários</CardTitle>
            <CardDescription>
              {activeCount} de {maxUsers} usuários ativos
            </CardDescription>
          </div>
          <InviteUserDialog>
            <Button size="sm" className="gap-2">
              <UserPlus className="size-4" />
              Convidar usuário
            </Button>
          </InviteUserDialog>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
              {users.map((user) => {
                const isCurrentUser = user.id === currentUserId
                const isSuperAdmin = user.role === 'super_admin'
                const canEdit = !isCurrentUser && !isSuperAdmin

                return (
                  <TableRow key={user.id} className={!user.is_active ? 'opacity-60' : undefined}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(user.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium leading-none">
                            {user.full_name}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-muted-foreground">(você)</span>
                            )}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant={ROLE_BADGE_VARIANT[user.role] ?? 'outline'}>
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge variant={user.is_active ? 'success' : 'outline'}>
                        {user.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {canEdit && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={isPending}>
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">Ações</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditTarget(user)}>
                              Alterar perfil
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleToggleStatus(user)}
                              className={user.is_active ? 'text-destructive' : undefined}
                            >
                              {user.is_active ? 'Desativar' : 'Reativar'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editTarget && (
        <EditUserDialog
          user={editTarget}
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
        />
      )}
    </>
  )
}
