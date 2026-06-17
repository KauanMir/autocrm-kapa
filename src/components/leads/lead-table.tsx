import Link from 'next/link'
import { Phone, Mail, ChevronRight, AlertCircle, Clock } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LeadStatusBadge } from './lead-status-badge'
import { LeadOriginBadge } from './lead-origin-badge'
import { formatDate, relativeTime, getInitials } from '@/lib/utils'
import type { LeadWithRelations } from '@/types/leads'

// ── Dormancy detection ──────────────────────────────────────────────────────
// Active lead with no contact in 3+ days = overdue alert.

const ACTIVE_STATUSES = new Set(['novo', 'qualificado', 'em_negociacao'])

function getDaysWithoutContact(lastActivityAt: string | null): number | null {
  if (!lastActivityAt) return null
  return Math.floor(
    (Date.now() - new Date(lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
  )
}

function isLeadDormant(lead: LeadWithRelations): boolean {
  if (!ACTIVE_STATUSES.has(lead.status)) return false
  const days = getDaysWithoutContact(lead.last_activity_at)
  return days === null || days >= 3
}

// ── Component ───────────────────────────────────────────────────────────────

interface LeadTableProps {
  leads: LeadWithRelations[]
}

export function LeadTable({ leads }: LeadTableProps) {
  return (
    <div
      style={{
        background: 'linear-gradient(180deg, var(--lux-surface) 0%, #0f0f11 100%)',
        border: '1px solid var(--lux-line)',
        boxShadow: 'var(--lux-shadow-sm)',
      }}
      className="overflow-hidden rounded-xl"
    >
      {/* ── Desktop table ─────────────────────────────────────────────── */}
      <div className="hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--lux-line)' }}>
              <th className="px-4 py-3 text-left">
                <span className="lux-label">Lead</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="lux-label">Status</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="lux-label">Origem</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="lux-label">Responsável</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="lux-label">Últ. Contato</span>
              </th>
              <th className="w-8 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const dormant = isLeadDormant(lead)
              const daysAgo = getDaysWithoutContact(lead.last_activity_at)

              return (
                <tr
                  key={lead.id}
                  style={{
                    borderBottom: '1px solid var(--lux-border-2)',
                    ...(dormant && {
                      background: 'rgba(255,46,46,0.045)',
                      borderLeft: '3px solid var(--lux-red)',
                    }),
                  }}
                  className="group relative transition-all duration-150 hover:bg-white/[0.022]"
                >
                  {/* Lead info */}
                  <td className="px-4 py-3.5">
                    <Link href={`/leads/${lead.id}`} className="block">
                      <div className="flex items-center gap-2">
                        {dormant && (
                          <span
                            className="lux-urgent-glow inline-flex h-2 w-2 flex-shrink-0 rounded-full"
                            style={{ backgroundColor: 'var(--lux-urgent)' }}
                          />
                        )}
                        <span
                          style={{ color: 'var(--lux-t-900)' }}
                          className="font-medium leading-none transition-colors group-hover:text-[#D4AF37]"
                        >
                          {lead.name}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 flex items-center gap-3 text-xs"
                        style={{ color: 'var(--lux-t-500)' }}
                      >
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {lead.phone}
                        </span>
                        {lead.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {lead.email}
                          </span>
                        )}
                      </div>
                    </Link>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5">
                    <LeadStatusBadge status={lead.status} />
                  </td>

                  {/* Origin */}
                  <td className="px-4 py-3.5">
                    <LeadOriginBadge origin={lead.origin} />
                  </td>

                  {/* Responsible */}
                  <td className="px-4 py-3.5">
                    {lead.assigned_profile ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={lead.assigned_profile.avatar_url ?? undefined} />
                          <AvatarFallback
                            className="text-[10px]"
                            style={{
                              backgroundColor: 'var(--lux-surface-3)',
                              color: 'var(--lux-t-700)',
                            }}
                          >
                            {getInitials(lead.assigned_profile.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span style={{ color: 'var(--lux-t-700)' }}>
                          {lead.assigned_profile.full_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs italic" style={{ color: 'var(--lux-t-400)' }}>
                        Sem responsável
                      </span>
                    )}
                  </td>

                  {/* Last contact */}
                  <td className="px-4 py-3.5">
                    {dormant ? (
                      <div className="flex items-center gap-1.5">
                        <AlertCircle
                          className="h-3.5 w-3.5 flex-shrink-0"
                          style={{ color: 'var(--lux-urgent)' }}
                        />
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--lux-urgent)' }}
                        >
                          {daysAgo === null ? 'Sem contato' : `${daysAgo}d sem contato`}
                        </span>
                      </div>
                    ) : (
                      <div
                        className="flex items-center gap-1 text-xs"
                        style={{ color: 'var(--lux-t-500)' }}
                      >
                        <Clock className="h-3 w-3" />
                        <span
                          title={
                            lead.last_activity_at
                              ? formatDate(lead.last_activity_at)
                              : ''
                          }
                        >
                          {lead.last_activity_at
                            ? relativeTime(lead.last_activity_at)
                            : '—'}
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Arrow */}
                  <td className="px-4 py-3.5">
                    <Link href={`/leads/${lead.id}`}>
                      <ChevronRight
                        className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100"
                        style={{ color: 'var(--lux-gold)' }}
                      />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── Mobile cards ──────────────────────────────────────────────── */}
      <div className="divide-y md:hidden" style={{ borderColor: 'var(--lux-border-2)' }}>
        {leads.map((lead) => {
          const dormant = isLeadDormant(lead)
          const daysAgo = getDaysWithoutContact(lead.last_activity_at)

          return (
            <Link
              key={lead.id}
              href={`/leads/${lead.id}`}
              className="block p-4 transition-colors hover:bg-white/[0.025]"
              style={
                dormant
                  ? {
                      borderLeft: '3px solid var(--lux-red)',
                      background: 'rgba(255,46,46,0.04)',
                    }
                  : {}
              }
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {dormant && (
                      <span
                        className="lux-urgent-glow inline-flex h-2 w-2 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: 'var(--lux-urgent)' }}
                      />
                    )}
                    <p
                      className="truncate font-medium"
                      style={{ color: 'var(--lux-t-900)' }}
                    >
                      {lead.name}
                    </p>
                  </div>
                  <p className="mt-0.5 text-sm" style={{ color: 'var(--lux-t-500)' }}>
                    {lead.phone}
                  </p>
                </div>
                <LeadStatusBadge status={lead.status} />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <LeadOriginBadge origin={lead.origin} />
                {dormant ? (
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" style={{ color: 'var(--lux-urgent)' }} />
                    <span
                      className="text-xs font-semibold"
                      style={{ color: 'var(--lux-urgent)' }}
                    >
                      {daysAgo === null ? 'Sem contato' : `${daysAgo}d sem contato`}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs" style={{ color: 'var(--lux-t-500)' }}>
                    {lead.last_activity_at
                      ? relativeTime(lead.last_activity_at)
                      : '—'}
                  </span>
                )}
              </div>

              {lead.assigned_profile && (
                <div
                  className="mt-2 flex items-center gap-1.5 text-xs"
                  style={{ color: 'var(--lux-t-500)' }}
                >
                  <Avatar className="h-4 w-4">
                    <AvatarFallback
                      className="text-[8px]"
                      style={{ backgroundColor: 'var(--lux-surface-3)' }}
                    >
                      {getInitials(lead.assigned_profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  {lead.assigned_profile.full_name}
                </div>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
