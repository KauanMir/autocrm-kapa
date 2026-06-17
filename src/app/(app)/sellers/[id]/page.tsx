import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  CalendarDays,
  Handshake,
  Medal,
  TrendingUp,
  Users,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getSellersReport } from '@/queries/reports/sellers-report'
import { defaultFilters } from '@/lib/report-dates'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Perfil do Vendedor' }

interface PageProps {
  params: Promise<{ id: string }>
}

const ROLE_LABEL: Record<string, string> = {
  seller: 'Vendedor',
  admin: 'Gestor',
  sdr: 'SDR',
}

function StatCard({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--lux-t-500)', letterSpacing: '.08em' }}>
        {label}
      </p>
      <p className="mt-1.5 text-3xl font-black" style={{ color: color ?? 'var(--lux-t-900)', lineHeight: 1 }}>
        {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
      </p>
    </div>
  )
}

export default async function SellerProfilePage({ params }: PageProps) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined
  const currentRole = user.app_metadata?.role as string | undefined
  if (!companyId) redirect(ROUTES.DASHBOARD)
  if (currentRole !== 'admin' && user.id !== id) redirect(ROUTES.DASHBOARD)

  // Fetch seller profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, role, email, created_at, is_active')
    .eq('id', id)
    .eq('company_id', companyId)
    .single()

  if (!profile || !profile.is_active) notFound()

  // Fetch ranking + metrics for this seller
  const def = defaultFilters()
  const report = await getSellersReport(companyId, def)
  const sellerMetrics = report.sellers.find(s => s.id === id)
  const rank = sellerMetrics ? report.sellers.findIndex(s => s.id === id) + 1 : null

  // Fetch additional lifetime stats (all time, not just current period)
  const [leadsRes, visitsRes, negsRes] = await Promise.all([
    supabase
      .from('leads')
      .select('id, status', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('assigned_to', id)
      .is('deleted_at', null),
    supabase
      .from('visits')
      .select('id, status', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('seller_id', id),
    supabase
      .from('negotiations')
      .select('id, status', { count: 'exact' })
      .eq('company_id', companyId)
      .eq('seller_id', id),
  ])

  const totalLeads = leadsRes.count ?? 0
  const convertedLeads = (leadsRes.data ?? []).filter(l => l.status === 'convertido').length
  const lifetimeConvRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0
  const totalVisits = visitsRes.count ?? 0
  const doneVisits = (visitsRes.data ?? []).filter(v => v.status === 'realizada').length
  const totalNegs = negsRes.count ?? 0
  const closedNegs = (negsRes.data ?? []).filter(n => n.status === 'fechada').length

  const memberSince = new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  const rateColor =
    lifetimeConvRate >= 20 ? 'var(--lux-green)' :
    lifetimeConvRate >= 10 ? 'var(--lux-amber)' :
    'var(--lux-t-400)'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back nav */}
      <Link
        href="/reports/sellers"
        className="inline-flex items-center gap-1.5 text-sm transition-colors"
        style={{ color: 'var(--lux-t-400)' }}
      >
        <ArrowLeft className="h-4 w-4" />
        Ranking de Vendedores
      </Link>

      {/* Hero card */}
      <div
        className="rounded-2xl border p-6"
        style={{
          background: 'linear-gradient(135deg, rgba(212,175,55,.06), rgba(0,0,0,0)), var(--lux-card)',
          borderColor: rank === 1 ? 'var(--lux-gold-line)' : 'var(--lux-border)',
          boxShadow: 'var(--lux-shadow-sm)',
        }}
      >
        <div className="flex items-start gap-5">
          <Avatar className="h-16 w-16 flex-shrink-0">
            <AvatarImage src={profile.avatar_url ?? undefined} />
            <AvatarFallback
              className="text-xl font-black"
              style={{ background: 'rgba(212,175,55,.12)', color: 'var(--lux-gold-soft)', border: '1px solid var(--lux-gold-line)' }}
            >
              {getInitials(profile.full_name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-black" style={{ fontSize: 22, color: 'var(--lux-t-900)', fontFamily: 'Archivo, sans-serif' }}>
                {profile.full_name}
              </h1>
              {rank && rank <= 3 && (
                <Medal className="h-5 w-5" style={{ color: rank === 1 ? 'var(--lux-gold-soft)' : rank === 2 ? 'rgba(180,180,180,.9)' : 'var(--lux-amber)' }} />
              )}
            </div>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--lux-t-500)' }}>
              {ROLE_LABEL[profile.role] ?? profile.role}
              {rank && <span style={{ color: 'var(--lux-t-400)' }}> · #{rank} no ranking</span>}
            </p>
            {profile.email && (
              <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>{profile.email}</p>
            )}
            <p className="mt-1 flex items-center gap-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>
              <CalendarDays className="h-3 w-3" />
              Membro desde {memberSince}
            </p>
          </div>

          {/* Conversion rate badge */}
          <div className="flex-shrink-0 text-right">
            <p className="text-xs font-semibold uppercase" style={{ color: 'var(--lux-t-400)', letterSpacing: '.06em' }}>Conversão</p>
            <p className="mt-0.5 text-4xl font-black" style={{ color: rateColor, lineHeight: 1 }}>
              {lifetimeConvRate}%
            </p>
            <p className="text-xs" style={{ color: 'var(--lux-t-400)' }}>todos os tempos</p>
          </div>
        </div>
      </div>

      {/* Period stats (current report period) */}
      {sellerMetrics && (
        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-400)', letterSpacing: '.08em' }}>
            Período atual
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Leads" value={sellerMetrics.leads} color="#60a5fa" />
            <StatCard label="Visitas" value={sellerMetrics.visits} color="var(--lux-amber)" />
            <StatCard label="Negociações" value={sellerMetrics.negotiations} color="#a78bfa" />
            <StatCard label="Conversão" value={`${sellerMetrics.conversionRate}%`} color={rateColor} />
          </div>
        </div>
      )}

      {/* Lifetime stats */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-400)', letterSpacing: '.08em' }}>
          Histórico completo
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Leads */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" style={{ color: '#60a5fa' }} />
              <span className="text-xs font-semibold uppercase" style={{ color: 'var(--lux-t-500)', letterSpacing: '.06em' }}>Leads</span>
            </div>
            <p className="mt-2 text-3xl font-black" style={{ color: '#60a5fa', lineHeight: 1 }}>{totalLeads}</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>{convertedLeads} convertidos</p>
          </div>

          {/* Visitas */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" style={{ color: 'var(--lux-green)' }} />
              <span className="text-xs font-semibold uppercase" style={{ color: 'var(--lux-t-500)', letterSpacing: '.06em' }}>Visitas</span>
            </div>
            <p className="mt-2 text-3xl font-black" style={{ color: 'var(--lux-green)', lineHeight: 1 }}>{totalVisits}</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>{doneVisits} realizadas</p>
          </div>

          {/* Negociações */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}>
            <div className="flex items-center gap-2">
              <Handshake className="h-4 w-4" style={{ color: '#a78bfa' }} />
              <span className="text-xs font-semibold uppercase" style={{ color: 'var(--lux-t-500)', letterSpacing: '.06em' }}>Negociações</span>
            </div>
            <p className="mt-2 text-3xl font-black" style={{ color: '#a78bfa', lineHeight: 1 }}>{totalNegs}</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--lux-t-400)' }}>{closedNegs} fechadas</p>
          </div>
        </div>
      </div>

      {/* Performance summary */}
      {(totalLeads > 0 || totalVisits > 0) && (
        <div
          className="rounded-xl border p-4"
          style={{
            background: 'linear-gradient(90deg, rgba(212,175,55,.06), rgba(0,0,0,0)), var(--lux-card)',
            borderColor: 'var(--lux-gold-line)',
          }}
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" style={{ color: 'var(--lux-gold-soft)' }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--lux-gold-soft)', letterSpacing: '.06em' }}>
              Resumo de Desempenho
            </span>
          </div>
          <p className="mt-2 text-sm" style={{ color: 'var(--lux-t-600)' }}>
            {profile.full_name.split(' ')[0]} converteu{' '}
            <span className="font-bold" style={{ color: 'var(--lux-t-900)' }}>{convertedLeads} de {totalLeads} leads</span>,
            realizou <span className="font-bold" style={{ color: 'var(--lux-t-900)' }}>{doneVisits} visitas</span> e
            fechou <span className="font-bold" style={{ color: 'var(--lux-t-900)' }}>{closedNegs} negociações</span> no histórico completo.
          </p>
        </div>
      )}
    </div>
  )
}
