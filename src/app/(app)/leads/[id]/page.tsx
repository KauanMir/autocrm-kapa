import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ChevronLeft,
  Phone,
  Mail,
  User,
  Car,
  DollarSign,
  Calendar,
  Edit,
  MapPin,
  CreditCard,
  ArrowRightLeft,
  AlertTriangle,
  Star,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getLead, getLeadActivities, getCompanySellers } from '@/queries/leads'
import { getTasksForLead } from '@/queries/tasks'
import { getVisitsForLead } from '@/queries/visits'
import { getNegotiationsForLead } from '@/queries/negotiations'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LeadStatusBadge } from '@/components/leads/lead-status-badge'
import { LeadOriginBadge } from '@/components/leads/lead-origin-badge'
import { LeadTimeline } from '@/components/leads/lead-timeline'
import { AddNoteDialog } from '@/components/leads/add-note-dialog'
import { AssignLeadDialog } from '@/components/leads/assign-lead-dialog'
import { LeadTasksCard } from '@/components/tasks/lead-tasks-card'
import { LeadVisitsCard } from '@/components/visits/lead-visits-card'
import { LeadDealsCard } from '@/components/negotiations/lead-deals-card'
import { LoseLeadDialog } from '@/components/leads/lose-lead-dialog'
import { DeleteLeadButton } from '@/components/leads/delete-lead-button'
import { ROUTES } from '@/constants/routes'
import { formatDate, formatCurrency, getInitials, relativeTime } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const lead = await getLead(id)
  return { title: lead ? `${lead.name} — Lead` : 'Lead' }
}

// ---------------------------------------------------------------------------
// Quality score indicator
// ---------------------------------------------------------------------------

function QualityScore({ score }: { score: number | null }) {
  const value = score ?? 0
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor:
                i < value
                  ? value >= 7
                    ? 'var(--lux-success)'
                    : value >= 4
                      ? 'var(--lux-warning)'
                      : 'var(--lux-ferrari-soft)'
                  : 'rgba(255,255,255,0.08)',
            }}
          />
        ))}
      </div>
      <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
        {value}/10
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Urgency config
// ---------------------------------------------------------------------------

const URGENCY_CONFIG = {
  baixa: { label: 'Baixa', color: 'var(--lux-t-500)' },
  media: { label: 'Média', color: 'var(--lux-warning)' },
  alta: { label: 'Alta', color: 'var(--lux-urgent)', bold: true },
}

// ---------------------------------------------------------------------------
// Admin-only delete
// ---------------------------------------------------------------------------

function ConditionalDelete({
  leadId,
  leadName,
  role,
}: {
  leadId: string
  leadName: string
  role: string
}) {
  if (!['admin', 'super_admin'].includes(role)) return null
  return <DeleteLeadButton leadId={leadId} leadName={leadName} />
}

// ---------------------------------------------------------------------------
// Info row helper
// ---------------------------------------------------------------------------

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value?: string | null
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: 'var(--lux-t-400)' }} />
      <div className="min-w-0">
        <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
          {label}
        </p>
        <p className="text-sm" style={{ color: 'var(--lux-t-900)' }}>
          {value}
        </p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Data section card
// ---------------------------------------------------------------------------

function DataCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        background: 'linear-gradient(180deg, var(--lux-card) 0%, var(--lux-card-2) 100%)',
        border: '1px solid var(--lux-line)',
        boxShadow: 'var(--lux-shadow-sm)',
      }}
      className="rounded-xl overflow-hidden"
    >
      <div
        className="px-4 py-3"
        style={{ borderBottom: '1px solid var(--lux-border-2)' }}
      >
        <h3 className="lux-label">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function LeadDetailPage({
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
  const companyId = user.app_metadata?.company_id as string | undefined

  const [lead, activities, sellers, tasks, visits, deals] = await Promise.all([
    getLead(id),
    getLeadActivities(id),
    companyId ? getCompanySellers(companyId) : Promise.resolve([]),
    getTasksForLead(id),
    getVisitsForLead(id),
    getNegotiationsForLead(id),
  ])

  if (!lead) notFound()

  const paymentLabels: Record<string, string> = {
    a_vista: 'À Vista',
    financiamento: 'Financiamento',
    consorcio: 'Consórcio',
    leasing: 'Leasing',
  }

  const urgencyConfig = lead.urgency ? URGENCY_CONFIG[lead.urgency] : null

  // Dormancy detection — active lead with no contact in 3+ days
  const ACTIVE_STATUSES = new Set(['novo', 'qualificado', 'em_negociacao'])
  const daysWithoutContact = lead.last_activity_at
    ? Math.floor(
        (Date.now() - new Date(lead.last_activity_at).getTime()) / (1000 * 60 * 60 * 24)
      )
    : null
  const isDormant =
    ACTIVE_STATUSES.has(lead.status) &&
    (daysWithoutContact === null || daysWithoutContact >= 3)

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* ── Breadcrumb ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 gap-1"
          style={{ color: 'var(--lux-t-500)' }}
        >
          <Link href="/leads">
            <ChevronLeft className="h-4 w-4" />
            Leads
          </Link>
        </Button>
      </div>

      {/* ── Dormancy alert ─────────────────────────────────────────── */}
      {isDormant && (
        <div
          className="lux-urgent-glow flex items-center gap-3 rounded-xl border px-4 py-3"
          style={{
            backgroundColor: 'rgba(255,46,46,0.08)',
            borderColor: 'rgba(255,46,46,0.35)',
          }}
        >
          <AlertTriangle
            className="h-5 w-5 flex-shrink-0"
            style={{ color: 'var(--lux-urgent)' }}
          />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: 'var(--lux-urgent)' }}>
              {daysWithoutContact === null
                ? 'Sem contato registrado'
                : `${daysWithoutContact} dias sem contato`}
            </p>
            <p className="text-xs" style={{ color: 'rgba(255,46,46,0.70)' }}>
              Este lead ativo não recebeu nenhum contato recente. Entre em ação agora.
            </p>
          </div>
          <AddNoteDialog
            leadId={lead.id}
            trigger={
              <Button
                size="sm"
                style={{
                  backgroundColor: 'rgba(255,46,46,0.15)',
                  borderColor: 'rgba(255,46,46,0.35)',
                  color: 'var(--lux-urgent)',
                }}
                className="hover:opacity-80 transition-opacity"
              >
                Registrar contato
              </Button>
            }
          />
        </div>
      )}

      {/* ── Hero header ─────────────────────────────────────────────── */}
      <div
        style={{
          background: 'linear-gradient(180deg, var(--lux-surface-2) 0%, var(--lux-surface) 100%)',
          border: '1px solid var(--lux-line)',
          boxShadow: 'var(--lux-shadow-md)',
        }}
        className="rounded-xl p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Lead identity */}
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div
              className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full text-lg font-bold"
              style={{
                background: 'linear-gradient(135deg, #D4AF37 0%, #A9831F 100%)',
                color: '#060606',
              }}
            >
              {lead.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <h1
                className="text-xl font-bold leading-tight"
                style={{ color: 'var(--lux-txt-hi)' }}
              >
                {lead.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <LeadStatusBadge status={lead.status} />
                {lead.origin && <LeadOriginBadge origin={lead.origin} />}
                {lead.urgency === 'alta' && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'rgba(255,46,46,0.12)',
                      color: 'var(--lux-urgent)',
                      border: '1px solid rgba(255,46,46,0.30)',
                    }}
                  >
                    Urgência Alta
                  </span>
                )}
                {lead.urgency === 'media' && urgencyConfig && (
                  <span className="text-xs" style={{ color: urgencyConfig.color }}>
                    Urgência Média
                  </span>
                )}
              </div>
              <div
                className="mt-2 flex flex-wrap items-center gap-3 text-sm"
                style={{ color: 'var(--lux-t-500)' }}
              >
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {lead.phone}
                </span>
                {lead.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" />
                    {lead.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <AddNoteDialog leadId={lead.id} />
            <AssignLeadDialog
              leadId={lead.id}
              currentAssignedId={lead.assigned_to}
              sellers={sellers}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  Transferir
                </Button>
              }
            />
            {lead.status !== 'perdido' && lead.status !== 'convertido' && (
              <LoseLeadDialog leadId={lead.id} />
            )}
            <Button
              variant="outline"
              size="sm"
              asChild
              style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
            >
              <Link href={`/leads/${lead.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Link>
            </Button>
            <ConditionalDelete leadId={lead.id} leadName={lead.name} role={role} />
          </div>
        </div>
      </div>

      {/* ── Main grid ───────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* ── Left: tabs ──────────────────────────────────────────── */}
        <div className="space-y-4 lg:col-span-2">
          <Tabs defaultValue="dados">
            <TabsList
              className="w-full justify-start"
              style={{
                backgroundColor: 'var(--lux-surface)',
                border: '1px solid var(--lux-line)',
              }}
            >
              <TabsTrigger value="dados">Dados</TabsTrigger>
              <TabsTrigger value="timeline">
                Timeline{activities.length > 0 && ` (${activities.length})`}
              </TabsTrigger>
              <TabsTrigger value="tarefas">
                Tarefas{tasks.length > 0 ? ` (${tasks.length})` : ''}
              </TabsTrigger>
              <TabsTrigger value="visitas">
                Visitas{visits.length > 0 ? ` (${visits.length})` : ''}
              </TabsTrigger>
              <TabsTrigger value="negociacoes">
                Negociações{deals.length > 0 ? ` (${deals.length})` : ''}
              </TabsTrigger>
            </TabsList>

            {/* ── Tab: Dados ── */}
            <TabsContent value="dados" className="space-y-4 pt-3">
              {/* Contact */}
              <DataCard title="Contato">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow icon={Phone} label="Telefone principal" value={lead.phone} />
                  <InfoRow icon={Phone} label="Telefone 2" value={lead.phone_secondary} />
                  <InfoRow icon={Mail} label="E-mail" value={lead.email} />
                  <InfoRow icon={User} label="CPF" value={lead.cpf} />
                </div>
              </DataCard>

              {/* Vehicle Interest */}
              <DataCard title="Interesse">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow icon={Car} label="Veículo desejado" value={lead.interest_vehicle} />
                  {(lead.interest_year_from || lead.interest_year_to) && (
                    <InfoRow
                      icon={Calendar}
                      label="Ano do veículo"
                      value={
                        lead.interest_year_from && lead.interest_year_to
                          ? `${lead.interest_year_from} a ${lead.interest_year_to}`
                          : lead.interest_year_from
                            ? `A partir de ${lead.interest_year_from}`
                            : `Até ${lead.interest_year_to}`
                      }
                    />
                  )}
                  <InfoRow
                    icon={DollarSign}
                    label="Orçamento"
                    value={lead.budget ? formatCurrency(lead.budget) : null}
                  />
                  <InfoRow
                    icon={CreditCard}
                    label="Forma de pagamento"
                    value={lead.payment_method ? paymentLabels[lead.payment_method] : null}
                  />
                </div>
              </DataCard>

              {/* Trade-in */}
              {lead.has_trade_in && (
                <DataCard title="Veículo para Troca">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InfoRow icon={Car} label="Veículo" value={lead.trade_in_vehicle} />
                    <InfoRow
                      icon={DollarSign}
                      label="Valor estimado"
                      value={
                        lead.trade_in_estimated_value
                          ? formatCurrency(lead.trade_in_estimated_value)
                          : null
                      }
                    />
                  </div>
                </DataCard>
              )}

              {/* Qualification */}
              <DataCard title="Qualificação">
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow
                    icon={MapPin}
                    label="Origem"
                    value={lead.origin_detail || (lead.origin ?? null)}
                  />
                  <div className="space-y-1">
                    <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                      Score de qualidade
                    </p>
                    <QualityScore score={lead.quality_score} />
                  </div>
                </div>
              </DataCard>

              {/* Notes */}
              {lead.notes && (
                <DataCard title="Observações Iniciais">
                  <p
                    className="whitespace-pre-wrap text-sm"
                    style={{ color: 'var(--lux-t-700)' }}
                  >
                    {lead.notes}
                  </p>
                </DataCard>
              )}

              {/* Loss info */}
              {lead.status === 'perdido' && (
                <div
                  className="rounded-xl border p-4 space-y-3"
                  style={{
                    backgroundColor: 'rgba(193,18,31,0.07)',
                    borderColor: 'rgba(193,18,31,0.25)',
                  }}
                >
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--lux-ferrari-soft)' }}>
                    Motivo de Perda
                  </h3>
                  {lead.lost_reason && (
                    <span
                      className="inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        backgroundColor: 'rgba(193,18,31,0.12)',
                        color: 'var(--lux-ferrari-soft)',
                        borderColor: 'rgba(193,18,31,0.30)',
                      }}
                    >
                      {lead.lost_reason.replace(/_/g, ' ')}
                    </span>
                  )}
                  {lead.lost_reason_notes && (
                    <p className="text-sm" style={{ color: 'var(--lux-t-500)' }}>
                      {lead.lost_reason_notes}
                    </p>
                  )}
                  {lead.lost_at && (
                    <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>
                      Perdido em {formatDate(lead.lost_at)}
                    </p>
                  )}
                </div>
              )}
            </TabsContent>

            {/* ── Tab: Timeline ── */}
            <TabsContent value="timeline" className="pt-3">
              <div
                style={{
                  background: 'linear-gradient(180deg, var(--lux-card) 0%, var(--lux-card-2) 100%)',
                  border: '1px solid var(--lux-line)',
                  boxShadow: 'var(--lux-shadow-sm)',
                }}
                className="rounded-xl overflow-hidden"
              >
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: '1px solid var(--lux-border-2)' }}
                >
                  <h3 className="lux-label">Histórico de Atividades</h3>
                  <AddNoteDialog
                    leadId={lead.id}
                    trigger={
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        style={{
                          borderColor: 'var(--lux-line)',
                          color: 'var(--lux-t-700)',
                        }}
                      >
                        + Observação
                      </Button>
                    }
                  />
                </div>
                <div className="p-4">
                  <LeadTimeline activities={activities} />
                </div>
              </div>
            </TabsContent>

            {/* ── Tab: Tarefas ── */}
            <TabsContent value="tarefas" className="pt-3">
              <LeadTasksCard
                tasks={tasks}
                leadId={lead.id}
                leadName={lead.name}
                sellers={sellers}
              />
            </TabsContent>

            {/* ── Tab: Visitas ── */}
            <TabsContent value="visitas" className="pt-3">
              <LeadVisitsCard
                visits={visits}
                leadId={lead.id}
                leadName={lead.name}
                sellers={sellers}
              />
            </TabsContent>

            {/* ── Tab: Negociações ── */}
            <TabsContent value="negociacoes" className="pt-3">
              <LeadDealsCard
                deals={deals}
                leadId={lead.id}
                leadName={lead.name}
                sellers={sellers}
                currentUserId={user.id}
                isAdmin={['admin', 'super_admin'].includes(role)}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* ── Right: sidebar ──────────────────────────────────────── */}
        <div className="space-y-4">
          {/* Responsible */}
          <div
            style={{
              background: 'linear-gradient(180deg, var(--lux-card) 0%, var(--lux-card-2) 100%)',
              border: '1px solid var(--lux-line)',
              boxShadow: 'var(--lux-shadow-sm)',
            }}
            className="rounded-xl overflow-hidden"
          >
            <div
              className="px-4 py-3"
              style={{ borderBottom: '1px solid var(--lux-border-2)' }}
            >
              <h3 className="lux-label">Responsável</h3>
            </div>
            <div className="space-y-3 p-4">
              {lead.assigned_profile ? (
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={lead.assigned_profile.avatar_url ?? undefined} />
                    <AvatarFallback
                      style={{ backgroundColor: 'var(--lux-surface-3)', color: 'var(--lux-gold)' }}
                    >
                      {getInitials(lead.assigned_profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--lux-t-900)' }}>
                      {lead.assigned_profile.full_name}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm italic" style={{ color: 'var(--lux-t-400)' }}>
                  Sem responsável atribuído.
                </p>
              )}

              <AssignLeadDialog
                leadId={lead.id}
                currentAssignedId={lead.assigned_to}
                sellers={sellers}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    {lead.assigned_profile ? 'Transferir' : 'Atribuir responsável'}
                  </Button>
                }
              />
            </div>
          </div>

          {/* Status & Metadata */}
          <div
            style={{
              background: 'linear-gradient(180deg, var(--lux-card) 0%, var(--lux-card-2) 100%)',
              border: '1px solid var(--lux-line)',
              boxShadow: 'var(--lux-shadow-sm)',
            }}
            className="rounded-xl overflow-hidden"
          >
            <div
              className="px-4 py-3"
              style={{ borderBottom: '1px solid var(--lux-border-2)' }}
            >
              <h3 className="lux-label">Detalhes</h3>
            </div>
            <div className="space-y-3 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--lux-t-500)' }}>Status</span>
                <LeadStatusBadge status={lead.status} />
              </div>

              {lead.origin && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--lux-t-500)' }}>Origem</span>
                  <LeadOriginBadge origin={lead.origin} />
                </div>
              )}

              {lead.urgency && urgencyConfig && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--lux-t-500)' }}>Urgência</span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: urgencyConfig.color }}
                  >
                    {urgencyConfig.label}
                  </span>
                </div>
              )}

              {lead.quality_score !== null && (
                <div className="space-y-1.5">
                  <span style={{ color: 'var(--lux-t-500)' }}>Qualidade</span>
                  <QualityScore score={lead.quality_score} />
                </div>
              )}

              <Separator style={{ backgroundColor: 'var(--lux-border-2)' }} />

              {lead.created_profile && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--lux-t-500)' }}>Criado por</span>
                  <span style={{ color: 'var(--lux-t-700)' }}>
                    {lead.created_profile.full_name}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span style={{ color: 'var(--lux-t-500)' }}>Criado em</span>
                <span style={{ color: 'var(--lux-t-700)' }} title={formatDate(lead.created_at)}>
                  {relativeTime(lead.created_at)}
                </span>
              </div>

              {lead.last_activity_at && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--lux-t-500)' }}>Últ. atividade</span>
                  <span
                    style={{
                      color: isDormant ? 'var(--lux-urgent)' : 'var(--lux-t-700)',
                    }}
                    title={formatDate(lead.last_activity_at)}
                  >
                    {relativeTime(lead.last_activity_at)}
                  </span>
                </div>
              )}

              {lead.converted_at && (
                <div className="flex items-center justify-between">
                  <span style={{ color: 'var(--lux-t-500)' }}>Convertido em</span>
                  <span style={{ color: 'var(--lux-success)' }}>
                    {formatDate(lead.converted_at)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick note */}
          <AddNoteDialog
            leadId={lead.id}
            trigger={
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2"
                style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
              >
                <Star className="h-4 w-4" />
                Adicionar observação
              </Button>
            }
          />
        </div>
      </div>
    </div>
  )
}
