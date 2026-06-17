import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronLeft,
  Car,
  User,
  Link2,
  PackageCheck,
  XCircle,
  CheckCircle,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getSale } from '@/queries/sales'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { SaleStatusBadge } from '@/components/sales/sale-status-badge'
import { ConfirmDeliveryDialog } from '@/components/sales/confirm-delivery-dialog'
import { CancelSaleDialog } from '@/components/sales/cancel-sale-dialog'
import { ROUTES } from '@/constants/routes'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
  relativeTime,
} from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const sale = await getSale(id)
  if (!sale) return { title: 'Venda' }
  return { title: `${sale.vehicle} — ${sale.lead?.name ?? 'Venda'}` }
}

// ---------------------------------------------------------------------------
// Payment method labels
// ---------------------------------------------------------------------------

const PAYMENT_LABELS: Record<string, string> = {
  a_vista: 'À Vista',
  financiamento: 'Financiamento',
  consorcio: 'Consórcio',
  leasing: 'Leasing',
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function SaleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  const isAdmin = ['admin', 'super_admin'].includes(role)

  const sale = await getSale(id)

  if (!sale) notFound()

  const canConfirmDelivery =
    sale.status === 'pendente_entrega' &&
    (isAdmin || sale.seller_id === user.id)

  const canCancel = isAdmin && sale.status !== 'cancelada'

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Breadcrumb */}
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/sales">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Vendas
          </Link>
        </Button>
      </div>

      {/* Hero */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <SaleStatusBadge status={sale.status} />
            <h1 className="flex items-center gap-2 text-xl font-semibold leading-tight">
              <Car className="h-5 w-5 text-muted-foreground" />
              {sale.vehicle}
              {sale.vehicle_year && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({sale.vehicle_year})
                </span>
              )}
            </h1>
            {sale.lead && (
              <Link
                href={`/leads/${sale.lead.id}`}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                <Link2 className="h-3.5 w-3.5" />
                {sale.lead.name} · {sale.lead.phone}
              </Link>
            )}
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(sale.final_price)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canConfirmDelivery && <ConfirmDeliveryDialog saleId={sale.id} />}
            {canCancel && <CancelSaleDialog saleId={sale.id} />}
            {sale.negotiation && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/negotiations/${sale.negotiation_id}`}>
                  Ver negociação
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Left: Details */}
        <div className="space-y-4 lg:col-span-2">
          {/* Financing */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Detalhes Financeiros</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Valor Final</span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(sale.final_price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Forma de Pagamento</span>
                <span>{PAYMENT_LABELS[sale.payment_method] ?? sale.payment_method}</span>
              </div>
              {sale.installments && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Parcelas</span>
                  <span>{sale.installments}x</span>
                </div>
              )}
              {sale.down_payment && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entrada</span>
                  <span>{formatCurrency(sale.down_payment)}</span>
                </div>
              )}
              {sale.trade_in_value && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor Troca</span>
                  <span>{formatCurrency(sale.trade_in_value)}</span>
                </div>
              )}
              {sale.extras_included && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground">Extras incluídos</p>
                    <p className="mt-1">{sale.extras_included}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Vehicle details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Veículo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Modelo</span>
                <span className="font-medium">{sale.vehicle}</span>
              </div>
              {sale.vehicle_year && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ano</span>
                  <span>{sale.vehicle_year}</span>
                </div>
              )}
              {sale.vehicle_color && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cor</span>
                  <span>{sale.vehicle_color}</span>
                </div>
              )}
              {sale.vehicle_plate && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Placa</span>
                  <span className="font-mono">{sale.vehicle_plate}</span>
                </div>
              )}
              {sale.vehicle_chassis && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Chassi</span>
                  <span className="font-mono text-xs">{sale.vehicle_chassis}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Info */}
        <div className="space-y-4">
          {/* People */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Pessoas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {sale.seller && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    Vendedor
                  </p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={sale.seller.avatar_url ?? undefined} />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(sale.seller.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span>{sale.seller.full_name}</span>
                  </div>
                </div>
              )}

              {sale.delivery_confirmed_by_profile && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">Entrega confirmada por</p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage
                        src={sale.delivery_confirmed_by_profile.avatar_url ?? undefined}
                      />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(sale.delivery_confirmed_by_profile.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span>{sale.delivery_confirmed_by_profile.full_name}</span>
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p>Venda criada {relativeTime(sale.created_at)}</p>
                <p>Negociação fechada em {formatDate(sale.closed_at)}</p>
                {sale.expected_delivery_at && (
                  <p>Entrega prevista: {formatDate(sale.expected_delivery_at)}</p>
                )}
                {sale.delivered_at && (
                  <p className="text-emerald-600">
                    <CheckCircle className="mr-1 inline h-3 w-3" />
                    Entregue em {formatDateTime(sale.delivered_at)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delivery notes */}
      {sale.delivery_notes && (
        <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <PackageCheck className="mr-1 inline h-4 w-4" />
              Observações de Entrega
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{sale.delivery_notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Cancellation info */}
      {sale.status === 'cancelada' && (
        <Card className="border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-red-700 dark:text-red-400">
              <XCircle className="mr-1 inline h-4 w-4" />
              Venda Cancelada
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sale.cancelled_at && (
              <p className="text-xs text-muted-foreground">
                Cancelada em {formatDateTime(sale.cancelled_at)}
                {sale.cancelled_by_profile && ` por ${sale.cancelled_by_profile.full_name}`}
              </p>
            )}
            {sale.cancelled_reason && (
              <p className="text-sm text-muted-foreground">{sale.cancelled_reason}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
