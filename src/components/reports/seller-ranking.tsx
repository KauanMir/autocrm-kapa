import Link from 'next/link'
import { Medal, TrendingUp } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import type { SellerMetricsRow } from '@/types/reports'

interface SellerRankingProps {
  sellers: SellerMetricsRow[]
}

const MEDAL_COLORS = [
  'var(--lux-gold-soft)',
  'rgba(180,180,180,.9)',
  'var(--lux-amber)',
]

export function SellerRanking({ sellers }: SellerRankingProps) {
  if (sellers.length === 0) {
    return (
      <div
        className="rounded-xl border p-6 text-center text-sm"
        style={{
          background: 'var(--lux-card)',
          borderColor: 'var(--lux-border)',
          color: 'var(--lux-t-400)',
        }}
      >
        Nenhum vendedor no período.
      </div>
    )
  }

  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
      <div className="border-b px-4 py-3" style={{ borderColor: 'var(--lux-border)' }}>
        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
          Ranking de Vendedores
        </h3>
      </div>

      {/* Header row */}
      <div className="grid grid-cols-[32px_1fr_56px_56px_56px_80px] gap-2 border-b px-4 py-2" style={{ borderColor: 'var(--lux-border)' }}>
        <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>#</span>
        <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>Vendedor</span>
        <span className="text-right text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>Leads</span>
        <span className="text-right text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>Visitas</span>
        <span className="text-right text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>Negoc.</span>
        <span className="text-right text-[10px] font-bold uppercase" style={{ color: 'var(--lux-t-400)' }}>Convers.</span>
      </div>

      {sellers.map((seller, i) => {
        const isTop3 = i < 3
        const isFirst = i === 0
        const convRate = seller.conversionRate
        const rateColor =
          convRate >= 20 ? 'var(--lux-green)' :
          convRate >= 10 ? 'var(--lux-amber)' :
          'var(--lux-t-400)'

        return (
          <Link
            key={seller.id}
            href={`/sellers/${seller.id}`}
            className="grid grid-cols-[32px_1fr_56px_56px_56px_80px] gap-2 items-center border-b px-4 py-3 transition-colors last:border-b-0"
            style={{
              borderColor: 'var(--lux-border)',
              background: isFirst ? 'rgba(212,175,55,.04)' : 'transparent',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.04)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = isFirst ? 'rgba(212,175,55,.04)' : 'transparent' }}
          >
            <div className="flex items-center justify-center">
              {isTop3 ? (
                <Medal className="h-4 w-4" style={{ color: MEDAL_COLORS[i] }} />
              ) : (
                <span className="text-xs tabular-nums" style={{ color: 'var(--lux-t-400)' }}>{i + 1}</span>
              )}
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="h-7 w-7 flex-shrink-0">
                <AvatarImage src={seller.avatarUrl ?? undefined} />
                <AvatarFallback
                  className="text-[10px] font-bold"
                  style={{ background: 'rgba(255,255,255,.08)', color: 'var(--lux-t-500)', border: '1px solid var(--lux-border)' }}
                >
                  {getInitials(seller.name)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate text-sm font-semibold" style={{ color: 'var(--lux-t-900)' }}>
                {seller.name.split(' ')[0]} {seller.name.split(' ').slice(1, 2).join('')}
              </span>
              {isFirst && (
                <TrendingUp className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--lux-gold-soft)' }} />
              )}
            </div>

            <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{seller.leads}</span>
            <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{seller.visits}</span>
            <span className="text-right tabular-nums text-sm" style={{ color: 'var(--lux-t-600)' }}>{seller.negotiations}</span>
            <span className="text-right tabular-nums text-sm font-bold" style={{ color: rateColor }}>
              {convRate}%
            </span>
          </Link>
        )
      })}
    </div>
  )
}
