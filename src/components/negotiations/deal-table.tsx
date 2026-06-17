'use client'

import Link from 'next/link'
import { AlertTriangle, Car, ChevronRight, Clock, Flame, Shield, TrendingUp } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CloseDealDialog } from './close-deal-dialog'
import { LoseDealDialog } from './lose-deal-dialog'
import { AddProposalDialog } from './add-proposal-dialog'
import { formatCurrency, getInitials, relativeTime } from '@/lib/utils'
import type { NegotiationWithRelations } from '@/types/negotiations'

const PAYMENT_SHORT: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financ.',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

function getDaysSince(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
}

interface DealTableProps {
  deals: NegotiationWithRelations[]
  isAdmin: boolean
}

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  aberta: { label: 'Em andamento', color: 'var(--lux-t-500)', bg: 'rgba(255,255,255,.06)', border: 'var(--lux-border)' },
  aguardando_aprovacao: { label: 'Ag. Aprovação', color: 'var(--lux-amber)', bg: 'rgba(255,138,0,.14)', border: 'var(--lux-amber-line)' },
  aprovada: { label: 'Aprovada', color: 'var(--lux-gold-soft)', bg: 'rgba(212,175,55,.14)', border: 'var(--lux-gold-line)' },
  recusada: { label: 'Recusada', color: 'var(--lux-red)', bg: 'rgba(255,46,46,.12)', border: 'var(--lux-red-line)' },
  fechada: { label: 'Fechada', color: 'var(--lux-green)', bg: 'rgba(39,199,95,.12)', border: 'var(--lux-green-line)' },
  perdida: { label: 'Perdida', color: 'var(--lux-t-400)', bg: 'rgba(255,255,255,.04)', border: 'var(--lux-border)' },
}

export function DealTable({ deals, isAdmin }: DealTableProps) {
  return (
    <>
      {/* Desktop — pressure cards */}
      <div className="hidden flex-col gap-2 md:flex">
        {deals.map((deal) => {
          const isActive = deal.status !== 'fechada' && deal.status !== 'perdida'
          const isDone = !isActive
          const canClose = deal.status === 'aberta' || deal.status === 'aprovada'
          const canLose = isActive
          const daysSinceUpdate = getDaysSince(deal.updated_at)
          const isStalled = isActive && daysSinceUpdate >= 2
          const isVeryStalled = isActive && daysSinceUpdate >= 7
          const isHot = deal.status === 'aprovada'
          const isPendingApproval = deal.status === 'aguardando_aprovacao'
          const statusCfg = STATUS_CFG[deal.status] ?? STATUS_CFG.aberta

          let cardBg = 'var(--lux-card)'
          let cardBorder = 'var(--lux-border)'
          let cardLeftBorder = 'var(--lux-border)'

          if (isVeryStalled) {
            cardBg = 'linear-gradient(180deg, rgba(255,46,46,.10), rgba(255,46,46,.03)), var(--lux-card)'
            cardBorder = 'var(--lux-red-line)'
            cardLeftBorder = 'var(--lux-red)'
          } else if (isStalled) {
            cardBg = 'linear-gradient(180deg, rgba(255,138,0,.08), rgba(255,138,0,.02)), var(--lux-card)'
            cardBorder = 'var(--lux-amber-line)'
            cardLeftBorder = 'var(--lux-amber)'
          } else if (isHot) {
            cardBg = 'linear-gradient(180deg, rgba(212,175,55,.09), rgba(212,175,55,.02)), var(--lux-card)'
            cardBorder = 'var(--lux-gold-line)'
            cardLeftBorder = 'var(--lux-gold-soft)'
          } else if (isPendingApproval) {
            cardBg = 'linear-gradient(180deg, rgba(255,138,0,.08), rgba(255,138,0,.02)), var(--lux-card)'
            cardBorder = 'var(--lux-amber-line)'
            cardLeftBorder = 'var(--lux-amber)'
          } else if (isDone && deal.status === 'fechada') {
            cardLeftBorder = 'var(--lux-green)'
          }

          return (
            <div
              key={deal.id}
              className="rounded-xl border transition-all"
              style={{
                background: cardBg,
                borderColor: cardBorder,
                borderLeft: `4px solid ${cardLeftBorder}`,
                boxShadow: 'var(--lux-shadow-sm)',
                opacity: deal.status === 'perdida' ? 0.55 : 1,
              }}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Hot/stall icon */}
                {isHot && (
                  <Flame className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-gold-soft)' }} />
                )}
                {isPendingApproval && !isHot && (
                  <Shield className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
                )}
                {isVeryStalled && !isHot && !isPendingApproval && (
                  <AlertTriangle className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-red)' }} />
                )}
                {isStalled && !isVeryStalled && !isHot && !isPendingApproval && (
                  <Clock className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
                )}

                {/* Client + vehicle */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {deal.lead ? (
                      <Link
                        href={`/leads/${deal.lead.id}`}
                        className="font-bold hover:underline"
                        style={{ color: 'var(--lux-t-900)', fontSize: 15 }}
                      >
                        {deal.lead.name}
                      </Link>
                    ) : (
                      <span className="font-bold" style={{ color: 'var(--lux-t-500)' }}>Cliente não identificado</span>
                    )}

                    {/* Status badge */}
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        background: statusCfg.bg,
                        color: statusCfg.color,
                        border: `1px solid ${statusCfg.border}`,
                      }}
                    >
                      {statusCfg.label}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--lux-t-600)' }}>
                      <Car className="h-3 w-3" style={{ color: 'var(--lux-t-400)' }} />
                      {deal.vehicle}{deal.vehicle_year ? ` (${deal.vehicle_year})` : ''}
                    </span>

                    <span className="text-xs font-semibold" style={{ color: 'var(--lux-t-700)' }}>
                      {formatCurrency(deal.final_price ?? deal.proposed_price)}
                    </span>

                    <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                      {PAYMENT_SHORT[deal.payment_method] ?? deal.payment_method}
                      {deal.installments ? ` / ${deal.installments}x` : ''}
                    </span>

                    {/* Stall / recency signal */}
                    {isVeryStalled && (
                      <span className="text-xs font-bold" style={{ color: 'var(--lux-red)' }}>
                        Sem atualização há {daysSinceUpdate} dias
                      </span>
                    )}
                    {isStalled && !isVeryStalled && (
                      <span className="text-xs font-semibold" style={{ color: 'var(--lux-amber)' }}>
                        Parada há {daysSinceUpdate} dia{daysSinceUpdate !== 1 ? 's' : ''}
                      </span>
                    )}
                    {!isStalled && isActive && (
                      <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                        Atualizada {relativeTime(deal.updated_at)}
                      </span>
                    )}
                    {isDone && (
                      <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                        {deal.status === 'fechada' ? 'Fechada' : 'Perdida'} {relativeTime(deal.closed_at ?? deal.updated_at)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Seller (admin only) */}
                {isAdmin && deal.seller && (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={deal.seller.avatar_url ?? undefined} />
                      <AvatarFallback
                        className="text-[10px] font-bold"
                        style={{ background: 'rgba(255,255,255,.08)', color: 'var(--lux-t-500)', border: '1px solid var(--lux-border)' }}
                      >
                        {getInitials(deal.seller.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
                      {deal.seller.full_name.split(' ')[0]}
                    </span>
                  </div>
                )}

                {/* Action buttons */}
                {isActive ? (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    {/* Primary: Fechar negócio */}
                    {canClose && (
                      <CloseDealDialog
                        negotiationId={deal.id}
                        proposedPrice={deal.proposed_price}
                        trigger={
                          <button
                            className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                            style={{
                              background: isHot
                                ? 'linear-gradient(180deg, var(--lux-gold-soft), var(--lux-gold-deep))'
                                : 'linear-gradient(180deg, var(--lux-green), #15924B)',
                              color: isHot ? '#241c04' : '#fff',
                              border: `1px solid ${isHot ? 'var(--lux-gold-line)' : 'var(--lux-green-line)'}`,
                            }}
                          >
                            {isHot ? 'Fechar agora' : 'Fechar negócio'}
                          </button>
                        }
                      />
                    )}

                    {/* Secondary: Nova proposta */}
                    <AddProposalDialog
                      negotiationId={deal.id}
                      trigger={
                        <button
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                          style={{
                            background: 'rgba(255,255,255,.06)',
                            color: 'var(--lux-t-500)',
                            border: '1px solid var(--lux-border)',
                          }}
                        >
                          Nova proposta
                        </button>
                      }
                    />

                    {/* Tertiary: Perder */}
                    {canLose && (
                      <LoseDealDialog
                        negotiationId={deal.id}
                        trigger={
                          <button
                            className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                            style={{
                              background: 'rgba(255,255,255,.04)',
                              color: 'var(--lux-t-400)',
                              border: '1px solid var(--lux-border)',
                            }}
                          >
                            Perder
                          </button>
                        }
                      />
                    )}
                  </div>
                ) : (
                  <Link href={`/negotiations/${deal.id}`} className="flex-shrink-0">
                    <ChevronRight className="h-4 w-4" style={{ color: 'var(--lux-t-400)' }} />
                  </Link>
                )}
              </div>

              {/* Hot opportunity hint */}
              {isHot && (
                <div
                  className="border-t px-5 py-2 text-xs font-bold"
                  style={{
                    borderColor: 'var(--lux-gold-line)',
                    color: 'var(--lux-gold-soft)',
                  }}
                >
                  <TrendingUp className="mr-1.5 inline h-3.5 w-3.5" style={{ verticalAlign: -2 }} />
                  Proposta aprovada — acione o cliente agora para fechar.
                </div>
              )}

              {/* Very stalled hint */}
              {isVeryStalled && !isHot && (
                <div
                  className="border-t px-5 py-2 text-xs font-bold"
                  style={{
                    borderColor: 'var(--lux-red-line)',
                    color: 'var(--lux-red)',
                  }}
                >
                  <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" style={{ verticalAlign: -2 }} />
                  Negociação parada há {daysSinceUpdate} dias — retome o contato ou marque como perdida.
                </div>
              )}

              {/* Approval pending hint */}
              {isPendingApproval && (
                <div
                  className="border-t px-5 py-2 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--lux-amber-line)',
                    color: 'var(--lux-amber)',
                  }}
                >
                  <Shield className="mr-1.5 inline h-3.5 w-3.5" style={{ verticalAlign: -2 }} />
                  Aguardando aprovação do gestor — lembre para desbloquear.
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-2 md:hidden">
        {deals.map((deal) => (
          <Link
            key={deal.id}
            href={`/negotiations/${deal.id}`}
            className="block rounded-xl border p-4"
            style={{
              background: 'var(--lux-card)',
              borderColor: deal.status === 'aprovada' ? 'var(--lux-gold-line)' : 'var(--lux-border)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold" style={{ color: 'var(--lux-t-900)' }}>
                  {deal.lead?.name ?? '—'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs" style={{ color: 'var(--lux-t-500)' }}>
                  <Car className="h-3 w-3" />
                  {deal.vehicle}{deal.vehicle_year ? ` (${deal.vehicle_year})` : ''}
                </p>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  background: (STATUS_CFG[deal.status] ?? STATUS_CFG.aberta).bg,
                  color: (STATUS_CFG[deal.status] ?? STATUS_CFG.aberta).color,
                  border: `1px solid ${(STATUS_CFG[deal.status] ?? STATUS_CFG.aberta).border}`,
                }}
              >
                {(STATUS_CFG[deal.status] ?? STATUS_CFG.aberta).label}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold" style={{ color: 'var(--lux-t-700)' }}>
                {formatCurrency(deal.final_price ?? deal.proposed_price)}
              </span>
              <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                {relativeTime(deal.updated_at)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
