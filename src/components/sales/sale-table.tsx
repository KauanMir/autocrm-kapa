'use client'

import Link from 'next/link'
import { Car, ChevronRight, Clock, PackageCheck, Trophy, XCircle } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ConfirmDeliveryDialog } from './confirm-delivery-dialog'
import { CancelSaleDialog } from './cancel-sale-dialog'
import { formatCurrency, getInitials, relativeTime } from '@/lib/utils'
import type { SaleWithRelations } from '@/types/sales'

const PAYMENT_SHORT: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financ.',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

interface SaleTableProps {
  sales: SaleWithRelations[]
  isAdmin: boolean
  currentUserId: string
}

export function SaleTable({ sales, isAdmin, currentUserId }: SaleTableProps) {
  return (
    <>
      {/* Desktop — achievement cards */}
      <div className="hidden flex-col gap-2 md:flex">
        {sales.map((sale) => {
          const isPending = sale.status === 'pendente_entrega'
          const isDelivered = sale.status === 'entregue'
          const isCancelled = sale.status === 'cancelada'
          const canConfirm = isPending && (isAdmin || sale.seller_id === currentUserId)
          const canCancel = isAdmin && !isCancelled

          let cardBg = 'var(--lux-card)'
          let cardBorder = 'var(--lux-border)'
          let cardLeftBorder = 'var(--lux-border)'

          if (isPending) {
            cardBg = 'linear-gradient(180deg, rgba(255,138,0,.08), rgba(255,138,0,.02)), var(--lux-card)'
            cardBorder = 'var(--lux-amber-line)'
            cardLeftBorder = 'var(--lux-amber)'
          } else if (isDelivered) {
            cardLeftBorder = 'var(--lux-green)'
          } else if (isCancelled) {
            cardLeftBorder = 'var(--lux-border)'
          }

          return (
            <div
              key={sale.id}
              className="rounded-xl border transition-all"
              style={{
                background: cardBg,
                borderColor: cardBorder,
                borderLeft: `4px solid ${cardLeftBorder}`,
                boxShadow: 'var(--lux-shadow-sm)',
                opacity: isCancelled ? 0.55 : 1,
              }}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                {/* Achievement icon */}
                {isDelivered && (
                  <Trophy className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-gold-soft)' }} />
                )}
                {isPending && (
                  <Clock className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-amber)' }} />
                )}
                {isCancelled && (
                  <XCircle className="h-5 w-5 flex-shrink-0" style={{ color: 'var(--lux-t-400)' }} />
                )}

                {/* Client + vehicle */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {sale.lead ? (
                      <Link
                        href={`/leads/${sale.lead.id}`}
                        className="font-bold hover:underline"
                        style={{ color: 'var(--lux-t-900)', fontSize: 15 }}
                      >
                        {sale.lead.name}
                      </Link>
                    ) : (
                      <span className="font-bold" style={{ color: 'var(--lux-t-500)' }}>Cliente não identificado</span>
                    )}

                    {/* Status badge */}
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={
                        isPending
                          ? { background: 'rgba(255,138,0,.14)', color: 'var(--lux-amber)', border: '1px solid var(--lux-amber-line)' }
                          : isDelivered
                          ? { background: 'rgba(39,199,95,.14)', color: 'var(--lux-green)', border: '1px solid var(--lux-green-line)' }
                          : { background: 'rgba(255,255,255,.06)', color: 'var(--lux-t-400)', border: '1px solid var(--lux-border)' }
                      }
                    >
                      {isPending ? 'Ag. Entrega' : isDelivered ? 'Entregue' : 'Cancelada'}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--lux-t-600)' }}>
                      <Car className="h-3 w-3" style={{ color: 'var(--lux-t-400)' }} />
                      {sale.vehicle}{sale.vehicle_year ? ` (${sale.vehicle_year})` : ''}
                    </span>

                    <span className="text-xs font-bold" style={{ color: isDelivered ? 'var(--lux-green)' : isPending ? 'var(--lux-gold-soft)' : 'var(--lux-t-500)' }}>
                      {formatCurrency(sale.final_price)}
                    </span>

                    <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                      {PAYMENT_SHORT[sale.payment_method] ?? sale.payment_method}
                      {sale.installments ? ` / ${sale.installments}x` : ''}
                    </span>

                    <span className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                      Fechada {relativeTime(sale.closed_at)}
                    </span>
                  </div>
                </div>

                {/* Seller (admin) */}
                {isAdmin && sale.seller && (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={sale.seller.avatar_url ?? undefined} />
                      <AvatarFallback
                        className="text-[10px] font-bold"
                        style={{ background: 'rgba(255,255,255,.08)', color: 'var(--lux-t-500)', border: '1px solid var(--lux-border)' }}
                      >
                        {getInitials(sale.seller.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
                      {sale.seller.full_name.split(' ')[0]}
                    </span>
                  </div>
                )}

                {/* Actions */}
                {(canConfirm || canCancel) ? (
                  <div className="flex flex-shrink-0 items-center gap-2">
                    {canConfirm && (
                      <ConfirmDeliveryDialog
                        saleId={sale.id}
                        trigger={
                          <button
                            className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:opacity-90"
                            style={{
                              background: 'linear-gradient(180deg, var(--lux-green), #15924B)',
                              color: '#fff',
                              border: '1px solid var(--lux-green-line)',
                            }}
                          >
                            Confirmar entrega
                          </button>
                        }
                      />
                    )}
                    {canCancel && (
                      <CancelSaleDialog
                        saleId={sale.id}
                        trigger={
                          <button
                            className="rounded-lg px-2 py-1.5 text-xs font-semibold transition-all hover:opacity-90"
                            style={{
                              background: 'rgba(255,255,255,.04)',
                              color: 'var(--lux-t-400)',
                              border: '1px solid var(--lux-border)',
                            }}
                          >
                            Cancelar
                          </button>
                        }
                      />
                    )}
                  </div>
                ) : (
                  <Link href={`/sales/${sale.id}`} className="flex-shrink-0">
                    <ChevronRight className="h-4 w-4" style={{ color: 'var(--lux-t-400)' }} />
                  </Link>
                )}
              </div>

              {/* Pending delivery hint */}
              {isPending && sale.expected_delivery_at && (
                <div
                  className="border-t px-5 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--lux-amber-line)', color: 'var(--lux-amber)' }}
                >
                  <PackageCheck className="mr-1.5 inline h-3.5 w-3.5" style={{ verticalAlign: -2 }} />
                  Entrega prevista: {new Date(sale.expected_delivery_at).toLocaleDateString('pt-BR')}
                </div>
              )}

              {/* Delivered celebration */}
              {isDelivered && (
                <div
                  className="border-t px-5 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--lux-green-line)', color: 'var(--lux-green)' }}
                >
                  <PackageCheck className="mr-1.5 inline h-3.5 w-3.5" style={{ verticalAlign: -2 }} />
                  Entregue {sale.delivered_at ? relativeTime(sale.delivered_at) : ''}
                  {sale.delivery_notes && (
                    <span style={{ color: 'var(--lux-t-400)', fontWeight: 400 }}> — {sale.delivery_notes}</span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-2 md:hidden">
        {sales.map((sale) => (
          <Link
            key={sale.id}
            href={`/sales/${sale.id}`}
            className="block rounded-xl border p-4"
            style={{
              background: 'var(--lux-card)',
              borderColor: sale.status === 'pendente_entrega' ? 'var(--lux-amber-line)' : 'var(--lux-border)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold" style={{ color: 'var(--lux-t-900)' }}>
                  {sale.lead?.name ?? '—'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs" style={{ color: 'var(--lux-t-500)' }}>
                  <Car className="h-3 w-3" />
                  {sale.vehicle}{sale.vehicle_year ? ` (${sale.vehicle_year})` : ''}
                </p>
              </div>
              <span
                className="text-xs font-bold"
                style={{
                  color: sale.status === 'entregue' ? 'var(--lux-green)' : sale.status === 'pendente_entrega' ? 'var(--lux-amber)' : 'var(--lux-t-400)',
                }}
              >
                {formatCurrency(sale.final_price)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--lux-t-400)' }}>
              <span>{sale.status === 'entregue' ? 'Entregue' : sale.status === 'pendente_entrega' ? 'Ag. Entrega' : 'Cancelada'}</span>
              <span>{relativeTime(sale.closed_at)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
