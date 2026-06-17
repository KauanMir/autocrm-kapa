import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronLeft,
  Car,
  User,
  Link2,
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  ShieldX,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getNegotiation, getProposals } from '@/queries/negotiations'
import { getCompanySellers } from '@/queries/leads'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { DealStatusBadge } from '@/components/negotiations/deal-status-badge'
import { DealFormDialog } from '@/components/negotiations/deal-form-dialog'
import { CloseDealDialog } from '@/components/negotiations/close-deal-dialog'
import { LoseDealDialog } from '@/components/negotiations/lose-deal-dialog'
import { AddProposalDialog } from '@/components/negotiations/add-proposal-dialog'
import { ProposalHistory } from '@/components/negotiations/proposal-history'
import { FinancingCard } from '@/components/negotiations/financing-card'
import { TradeInCard } from '@/components/negotiations/trade-in-card'
import {
  requestApproval,
  approveNegotiation,
  rejectNegotiation,
} from '@/actions/negotiations'
import { ROUTES } from '@/constants/routes'
import { formatCurrency, formatDate, formatDateTime, getInitials, relativeTime } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const deal = await getNegotiation(id)
  if (!deal) return { title: 'Negociação' }
  return { title: `${deal.vehicle} — ${deal.lead?.name ?? 'Negociação'}` }
}

// ---------------------------------------------------------------------------
// Inline approval action buttons (server-side form actions)
// ---------------------------------------------------------------------------

function RequestApprovalButton({ negotiationId }: { negotiationId: string }) {
  return (
    <form
      action={async () => {
        'use server'
        await requestApproval({ negotiationId })
      }}
    >
      <Button type="submit" variant="outline" size="sm" className="gap-1.5">
        <Clock className="h-4 w-4" />
        Solicitar aprovação
      </Button>
    </form>
  )
}

function ApproveButton({ negotiationId }: { negotiationId: string }) {
  return (
    <form
      action={async () => {
        'use server'
        await approveNegotiation({ negotiationId })
      }}
    >
      <Button
        type="submit"
        size="sm"
        className="gap-1.5 bg-emerald-600 hover:bg-emerald-700"
      >
        <ShieldCheck className="h-4 w-4" />
        Aprovar
      </Button>
    </form>
  )
}

function RejectButton({ negotiationId }: { negotiationId: string }) {
  return (
    <form
      action={async () => {
        'use server'
        await rejectNegotiation({ negotiationId })
      }}
    >
      <Button type="submit" variant="destructive" size="sm" className="gap-1.5">
        <ShieldX className="h-4 w-4" />
        Rejeitar
      </Button>
    </form>
  )
}

// ---------------------------------------------------------------------------
// Loss reason labels
// ---------------------------------------------------------------------------

const LOSS_LABELS: Record<string, string> = {
  preco: 'Preço',
  produto: 'Produto',
  concorrente: 'Concorrente',
  prazo: 'Prazo',
  credito_negado: 'Crédito Negado',
  desistencia: 'Desistência',
  sem_contato: 'Sem Contato',
  outro: 'Outro',
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function NegotiationDetailPage({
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
  const companyId = user.app_metadata?.company_id as string | undefined

  const [deal, proposals, sellers] = await Promise.all([
    getNegotiation(id),
    getProposals(id),
    isAdmin && companyId ? getCompanySellers(companyId) : Promise.resolve([]),
  ])

  if (!deal) notFound()

  const isActive = deal.status !== 'fechada' && deal.status !== 'perdida'
  const canEdit = isActive && (isAdmin || deal.status === 'aberta' || deal.status === 'aprovada')
  const canClose = isActive && (deal.status === 'aberta' || deal.status === 'aprovada')
  const canLose = isActive
  const canRequestApproval = deal.status === 'aberta' || deal.status === 'recusada'
  const canApproveReject = isAdmin && deal.status === 'aguardando_aprovacao'
  const canAddProposal = isActive

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Breadcrumb */}
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/negotiations">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Negociações
          </Link>
        </Button>
      </div>

      {/* Hero */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <DealStatusBadge status={deal.status} />
            <h1 className="flex items-center gap-2 text-xl font-semibold leading-tight">
              <Car className="h-5 w-5 text-muted-foreground" />
              {deal.vehicle}
              {deal.vehicle_year && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({deal.vehicle_year})
                </span>
              )}
            </h1>
            {deal.lead && (
              <Link
                href={`/leads/${deal.lead.id}`}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                <Link2 className="h-3.5 w-3.5" />
                {deal.lead.name} · {deal.lead.phone}
              </Link>
            )}
            <p className="text-2xl font-bold">
              {formatCurrency(deal.final_price ?? deal.proposed_price)}
              {deal.final_price && deal.status === 'fechada' && (
                <span className="ml-2 text-sm font-normal text-green-600">Valor final</span>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canAddProposal && <AddProposalDialog negotiationId={deal.id} />}
            {canClose && (
              <CloseDealDialog negotiationId={deal.id} proposedPrice={deal.proposed_price} />
            )}
            {canLose && <LoseDealDialog negotiationId={deal.id} />}
            {!isAdmin && canRequestApproval && (
              <RequestApprovalButton negotiationId={deal.id} />
            )}
            {canApproveReject && (
              <>
                <ApproveButton negotiationId={deal.id} />
                <RejectButton negotiationId={deal.id} />
              </>
            )}
            {canEdit && (
              <DealFormDialog
                sellers={sellers}
                currentUserId={user.id}
                isAdmin={isAdmin}
                deal={deal}
                trigger={<Button variant="outline" size="sm">Editar</Button>}
              />
            )}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Left: Proposals */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold">
                Histórico de Propostas{proposals.length > 0 ? ` (${proposals.length})` : ''}
              </CardTitle>
              {canAddProposal && (
                <AddProposalDialog
                  negotiationId={deal.id}
                  trigger={
                    <Button variant="outline" size="sm" className="h-7 text-xs">
                      + Proposta
                    </Button>
                  }
                />
              )}
            </CardHeader>
            <CardContent>
              <ProposalHistory proposals={proposals} />
            </CardContent>
          </Card>
        </div>

        {/* Right: Info cards */}
        <div className="space-y-4">
          {/* Financing */}
          <FinancingCard deal={deal} />

          {/* Trade-in */}
          <TradeInCard deal={deal} />

          {/* People */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Pessoas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {deal.seller && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <User className="h-3 w-3" />
                    Vendedor
                  </p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={deal.seller.avatar_url ?? undefined} />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(deal.seller.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span>{deal.seller.full_name}</span>
                  </div>
                </div>
              )}

              {deal.created_by_profile && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Criada por</p>
                  <span>{deal.created_by_profile.full_name}</span>
                </div>
              )}

              <Separator />

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p>Criada {relativeTime(deal.created_at)}</p>
                {deal.approval_requested_at && (
                  <p>Aprovação solicitada {formatDate(deal.approval_requested_at)}</p>
                )}
                {deal.approved_at && deal.approved_by_profile && (
                  <p>
                    Aprovada por {deal.approved_by_profile.full_name}{' '}
                    em {formatDate(deal.approved_at)}
                  </p>
                )}
                {deal.closed_at && (
                  <p className="text-green-600">
                    <CheckCircle className="mr-1 inline h-3 w-3" />
                    Fechada em {formatDateTime(deal.closed_at)}
                  </p>
                )}
                {deal.lost_at && (
                  <p className="text-muted-foreground">
                    Perdida em {formatDate(deal.lost_at)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Approval notes */}
      {deal.approval_notes && (
        <Card
          className={
            deal.status === 'recusada'
              ? 'border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20'
              : 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20'
          }
        >
          <CardHeader className="pb-3">
            <CardTitle
              className={`text-sm font-semibold ${deal.status === 'recusada' ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}
            >
              {deal.status === 'recusada' ? (
                <>
                  <XCircle className="mr-1 inline h-4 w-4" />
                  Negociação Recusada
                </>
              ) : (
                <>
                  <CheckCircle className="mr-1 inline h-4 w-4" />
                  Notas de Aprovação
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{deal.approval_notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Loss info */}
      {deal.status === 'perdida' && (
        <Card className="border-muted bg-muted/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Motivo da Perda
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {deal.lost_reason && (
              <p className="font-medium">{LOSS_LABELS[deal.lost_reason] ?? deal.lost_reason}</p>
            )}
            {deal.lost_reason_notes && (
              <p className="text-sm text-muted-foreground">{deal.lost_reason_notes}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
