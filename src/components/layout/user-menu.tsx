'use client'

import { useTransition } from 'react'
import { LogOut, Settings, User, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { signOut } from '@/actions/auth'
import { useAuth } from '@/hooks/use-auth'
import { ROLE_LABELS } from '@/constants/roles'
import { getInitials } from '@/lib/utils'

export function UserMenu() {
  const { session } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const [isPending, startTransition] = useTransition()

  if (!session) return null

  function handleSignOut() {
    startTransition(async () => {
      await signOut()
      toast.success('Até logo!')
    })
  }

  function toggleTheme() {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Avatar className="h-8 w-8">
            {session.avatarUrl && (
              <AvatarImage src={session.avatarUrl} alt={session.fullName} />
            )}
            <AvatarFallback className="text-xs bg-[var(--lux-surface-2)] text-[var(--lux-gold-soft)] border border-[var(--lux-gold-line)]">
              {getInitials(session.fullName)}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 bg-[var(--lux-card)] border-[var(--lux-line)]">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none text-[var(--lux-txt-hi)]">{session.fullName}</p>
            <p className="text-xs leading-none text-[var(--lux-t-500)]">{session.email}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <div className="px-2 py-1.5">
          <Badge variant="secondary" className="text-xs bg-[var(--lux-gold-bg)] text-[var(--lux-gold-soft)] border border-[var(--lux-gold-line)]">
            {ROLE_LABELS[session.role]}
          </Badge>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild className="focus:bg-[var(--lux-surface-2)] focus:text-[var(--lux-t-900)]">
          <a href="/settings/account">
            <User className="h-4 w-4" />
            Minha Conta
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="focus:bg-[var(--lux-surface-2)] focus:text-[var(--lux-t-900)]">
          <a href="/settings">
            <Settings className="h-4 w-4" />
            Configurações
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={toggleTheme} className="focus:bg-[var(--lux-surface-2)] focus:text-[var(--lux-t-900)]">
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          {resolvedTheme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleSignOut}
          disabled={isPending}
          className="text-[var(--lux-ferrari-soft)] focus:text-[var(--lux-ferrari-soft)] focus:bg-[var(--lux-red-bg)]"
        >
          <LogOut className="h-4 w-4" />
          {isPending ? 'Saindo...' : 'Sair'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
