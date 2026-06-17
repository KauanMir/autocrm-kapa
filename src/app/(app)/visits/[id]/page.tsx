import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronLeft,
  Calendar,
  Clock,
  User,
  MapPin,
  Car,
  Link2,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getVisit } from '@/queries/visits'
import { getCompanySellers } from '@/queries/leads'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { VisitStatusBadge } from '@/components/visits/visit-status-badge'
import { VisitFormDialog } from '@/components/visits/visit-form-dialog'
import { ConfirmVisitDialog } from '@/components/visits/confirm-visit-dialog'
import { RecordVisitDialog } from '@/components/visits/record-visit-dialog'
import { RescheduleVisitDialog } from '@/components/visits/reschedule-visit-dialog'
import { CancelVisitDialog } from '@/components/visits/cancel-visit-dialog'
import { ROUTES } from '@/constants/routes'
import { formatDateTime, formatDate, getInitials, isVisitToday, isVisitPast } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const visit = await getVisit(id)
  if (!visit) return { title: 'Visita' }
  return { title: `Visita — ${visit.lead?.name ?? 'Lead'} ${formatDateTime(visit.scheduled_at)}` }
}

export default async function VisitDetailPage({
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

  const companyId = user.app_metadata?.company_id as string | undefined

  const [visit, sellers] = await Promise.all([
    getVisit(id),
    companyId ? getCompanySellers(companyId) : Promise.resolve([]),
  ])

  if (!visit) notFound()

  const today = isVisitToday(visit.scheduled_at)
  const past = isVisitPast(visit.scheduled_at)
  const isActive =
    visit.status !== 'realizada' &&
    visit.status !== 'cancelada' &&
    visit.status !== 'reagendada' &&
    visit.status !== 'nao_compareceu'
  const canConfirm = visit.status === 'agendada'
  const canRecord = visit.status === 'agendada' || visit.status === 'confirmada'
  const canReschedule = visit.status === 'agendada' || visit.status === 'confirmada'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/visits">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Visitas
          </Link>
        </Button>
      </div>

      {/* Hero */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <VisitStatusBadge status={visit.status} />
            <h1 className="text-xl font-semibold leading-tight">
              {visit.lead ? (
                <Link href={`/leads/${visit.lead.id}`} className="hover:underline">
                  {visit.lead.name}
                </Link>
              ) : (
                'Visita'
              )}
            </h1>
            <p className={`text-sm ${today ? 'font-medium text-blue-600' : past && isActive ? 'text-red-500' : 'text-muted-foreground'}`}>
              {formatDateTime(visit.scheduled_at)}
              {today && (
                <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs dark:bg-blue-900/30">
                  Hoje
                </span>
              )}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canConfirm && <ConfirmVisitDialog visitId={visit.id} />}
            {canRecord && <RecordVisitDialog visitId={visit.id} />}
            {canReschedule && (
              <RescheduleVisitDialog
                visitId={visit.id}
                currentScheduledAt={visit.scheduled_at}
              />
            )}
            {isActive && (
              <VisitFormDialog
                sellers={sellers}
                visit={visit}
                trigger={<Button variant="outline" size="sm">Editar</Button>}
              />
            )}
            {isActive && <CancelVisitDialog visitId={visit.id} />}
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Detalhes da Visita</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <VisitStatusBadge status={visit.status} />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Agendada para
              </span>
              <span className={today ? 'font-medium text-blue-600' : ''}>
                {formatDateTime(visit.scheduled_at)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Duração
              </span>
              <span>{visit.duration_minutes} minutos</span>
            </div>

            {visit.location && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  Local
                </span>
                <span>{visit.location}</span>
              </div>
            )}

            {visit.vehicles_to_show && visit.vehicles_to_show.length > 0 && (
              <div className="flex items-start justify-between gap-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Car className="h-3.5 w-3.5" />
                  Veículos
                </span>
                <span className="text-right">{visit.vehicles_to_show.join(', ')}</span>
              </div>
            )}

            {visit.cancelled_at && (
              <>
                <Separator />
                <div className="flex items-center gap-1.5 text-destructive">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Cancelada em {formatDate(visit.cancelled_at)}</span>
                </div>
                {visit.cancelled_reason && (
                  <p className="text-xs text-muted-foreground">{visit.cancelled_reason}</p>
                )}
              </>
            )}

            {visit.result_recorded_at && (
              <>
                <Separator />
                <div
                  className={`flex items-center gap-1.5 ${visit.status === 'realizada' ? 'text-green-600' : 'text-red-600'}`}
                >
                  {visit.status === 'realizada' ? (
                    <CheckCircle className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  <span>
                    Resultado registrado em {formatDate(visit.result_recorded_at)}
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Pessoas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {visit.lead && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Link2 className="h-3 w-3" />
                  Lead
                </p>
                <Link
                  href={`/leads/${visit.lead.id}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {visit.lead.name}
                </Link>
                <p className="text-xs text-muted-foreground">{visit.lead.phone}</p>
              </div>
            )}

            {visit.seller && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  Vendedor responsável
                </p>
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={visit.seller.avatar_url ?? undefined} />
                    <AvatarFallback className="text-[10px]">
                      {getInitials(visit.seller.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{visit.seller.full_name}</span>
                </div>
              </div>
            )}

            {visit.scheduled_by_profile && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Agendada por</p>
                <span>{visit.scheduled_by_profile.full_name}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      {visit.notes && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{visit.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Confirmation notes */}
      {visit.confirmation_notes && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Notas de Confirmação</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {visit.confirmation_notes}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {(visit.result_notes || visit.no_show_reason) && (
        <Card
          className={
            visit.status === 'realizada'
              ? 'border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20'
              : 'border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20'
          }
        >
          <CardHeader className="pb-3">
            <CardTitle
              className={`text-sm font-semibold ${visit.status === 'realizada' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}
            >
              {visit.status === 'realizada' ? 'Resultado da Visita' : 'Motivo do Não Comparecimento'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {visit.result_notes ?? visit.no_show_reason}
            </p>
            {visit.result_recorded_by_profile && (
              <p className="mt-2 text-xs text-muted-foreground">
                Registrado por {visit.result_recorded_by_profile.full_name}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Rescheduled to */}
      {visit.rescheduled_to && (
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">
              Esta visita foi reagendada.{' '}
              <Link
                href={`/visits/${visit.rescheduled_to}`}
                className="font-medium text-primary hover:underline"
              >
                Ver nova visita →
              </Link>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
