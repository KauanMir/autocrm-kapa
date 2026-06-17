import Link from 'next/link'
import { Trophy } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import type { SellerRankingRow } from '@/types/dashboard'

interface SellerRankingTableProps {
  sellers: SellerRankingRow[]
}

const POSITION_STYLE = [
  'bg-[var(--lux-gold-bg)] text-[var(--lux-gold)] border-[var(--lux-gold-line)]',
  'bg-[rgba(168,169,173,.12)] text-[#A8A9AD] border-[rgba(168,169,173,.28)]',
  'bg-[rgba(205,127,50,.12)] text-[#CD7F32] border-[rgba(205,127,50,.28)]',
]

export function SellerRankingTable({ sellers }: SellerRankingTableProps) {
  if (sellers.length === 0) {
    return (
      <Card className="lux-surface border-[var(--lux-line)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Ranking de Vendedores</CardTitle>
        </CardHeader>
        <CardContent className="flex h-28 items-center justify-center text-sm text-[var(--lux-t-500)]">
          Nenhum vendedor cadastrado.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="lux-surface border-[var(--lux-line)]">
      <CardHeader className="flex flex-row items-center gap-2 pb-3">
        <Trophy className="h-4 w-4 text-[var(--lux-gold)]" />
        <CardTitle className="text-sm font-medium text-[var(--lux-txt-hi)]">Ranking — Mês Atual</CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="divide-y divide-[var(--lux-line)]">
          {sellers.map((seller, index) => (
            <div
              key={seller.id}
              className={`flex items-center gap-3 px-6 py-3 transition-colors hover:bg-[var(--lux-surface-2)] ${
                index === 0 ? 'bg-[var(--lux-gold-bg)]' : ''
              }`}
            >
              {/* Position */}
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                  POSITION_STYLE[index] ?? 'bg-[var(--lux-surface-3)] text-[var(--lux-t-500)] border-[var(--lux-line)]'
                }`}
              >
                {index + 1}
              </div>

              {/* Avatar + Name */}
              <Avatar className="h-8 w-8 shrink-0">
                {seller.avatarUrl && <AvatarImage src={seller.avatarUrl} alt={seller.fullName} />}
                <AvatarFallback className="text-xs bg-[var(--lux-surface-2)] text-[var(--lux-t-500)]">
                  {getInitials(seller.fullName)}
                </AvatarFallback>
              </Avatar>
              <span className={`flex-1 text-sm font-medium ${index === 0 ? 'text-[var(--lux-gold)]' : 'text-[var(--lux-txt-hi)]'}`}>
                {seller.fullName}
              </span>

              {/* Metrics */}
              <div className="hidden gap-6 sm:flex">
                <Metric label="Leads" value={seller.leadsCount} />
                <Metric label="Visitas" value={seller.visitsDone} />
                <Metric label="Neg." value={seller.openNegotiations} />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--lux-line)] px-6 py-3">
          <Link
            href="/reports"
            className="text-xs font-medium text-[var(--lux-gold)] hover:underline"
          >
            Ver relatório completo →
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p className="text-sm font-semibold text-[var(--lux-txt-hi)] lux-mono-num">{value.toLocaleString('pt-BR')}</p>
      <p className="text-xs text-[var(--lux-t-500)]">{label}</p>
    </div>
  )
}
