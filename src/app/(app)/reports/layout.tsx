'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const REPORT_TABS = [
  { label: 'Resumo', href: '/reports' },
  { label: 'Leads', href: '/reports/leads' },
  { label: 'Pipeline', href: '/reports/pipeline' },
  { label: 'Visitas', href: '/reports/visits' },
  { label: 'Negociações', href: '/reports/negotiations' },
  { label: 'Vendedores', href: '/reports/sellers' },
] as const

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="font-black"
          style={{ fontSize: 22, color: 'var(--lux-t-900)', fontFamily: 'Archivo, sans-serif', letterSpacing: '-.01em' }}
        >
          Relatórios
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: 'var(--lux-t-400)' }}>
          Análise de desempenho do funil de vendas
        </p>
      </div>

      {/* Tab nav with luxury underline */}
      <div className="flex gap-0 border-b" style={{ borderColor: 'var(--lux-border)' }}>
        {REPORT_TABS.map(({ label, href }) => {
          const isActive = href === '/reports' ? pathname === href : pathname.startsWith(href)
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
