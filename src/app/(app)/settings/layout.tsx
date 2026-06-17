'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useAuth } from '@/hooks/use-auth'
import { ROUTES } from '@/constants/routes'

const SUPER_ADMIN_TABS = [
  { label: 'Conta', href: ROUTES.SETTINGS_ACCOUNT },
] as const

const ADMIN_TABS = [
  { label: 'Empresa', href: ROUTES.SETTINGS_COMPANY },
  { label: 'Usuários', href: ROUTES.SETTINGS_USERS },
  { label: 'Pipeline', href: ROUTES.SETTINGS_PIPELINE },
  { label: 'Notificações', href: ROUTES.SETTINGS_NOTIFICATIONS },
  { label: 'Conta', href: ROUTES.SETTINGS_ACCOUNT },
] as const

const MEMBER_TABS = [
  { label: 'Conta', href: ROUTES.SETTINGS_ACCOUNT },
] as const

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const { session } = useAuth()
  const pathname = usePathname()

  const role = session?.role
  const tabs =
    role === 'super_admin' ? SUPER_ADMIN_TABS :
    role === 'admin' ? ADMIN_TABS :
    MEMBER_TABS

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-black"
          style={{ fontSize: 22, color: 'var(--lux-t-900)', fontFamily: 'Archivo, sans-serif', letterSpacing: '-.01em' }}
        >
          Configurações
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: 'var(--lux-t-400)' }}>
          Gerencie as preferências e configurações do sistema
        </p>
      </div>

      <div className="flex gap-0 border-b" style={{ borderColor: 'var(--lux-border)' }}>
        {tabs.map(({ label, href }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className="-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors"
              style={{
                borderColor: isActive ? 'var(--lux-gold-soft)' : 'transparent',
                color: isActive ? 'var(--lux-t-900)' : 'var(--lux-t-400)',
              }}
            >
              {label}
            </Link>
          )
        })}
      </div>

      <div>{children}</div>
    </div>
  )
}
