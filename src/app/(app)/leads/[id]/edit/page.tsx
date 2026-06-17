import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronLeft } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getLead, getCompanySellers } from '@/queries/leads'
import { LeadForm } from '@/components/leads/lead-form'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import type { CreateLeadInput } from '@/lib/validations/leads'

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
  return { title: lead ? `Editar ${lead.name}` : 'Editar Lead' }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function EditLeadPage({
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
  if (!companyId) redirect(ROUTES.LEADS)

  const [lead, sellers] = await Promise.all([
    getLead(id),
    getCompanySellers(companyId),
  ])

  if (!lead) notFound()

  const defaultValues: Partial<CreateLeadInput> = {
    name: lead.name,
    phone: lead.phone,
    phone_secondary: lead.phone_secondary ?? undefined,
    email: lead.email ?? undefined,
    cpf: lead.cpf ?? undefined,
    interest_vehicle: lead.interest_vehicle ?? undefined,
    interest_year_from: lead.interest_year_from ?? undefined,
    interest_year_to: lead.interest_year_to ?? undefined,
    payment_method: lead.payment_method ?? undefined,
    has_trade_in: lead.has_trade_in ?? false,
    trade_in_vehicle: lead.trade_in_vehicle ?? undefined,
    trade_in_estimated_value: lead.trade_in_estimated_value ?? undefined,
    budget: lead.budget ?? undefined,
    urgency: lead.urgency ?? undefined,
    origin: lead.origin ?? undefined,
    origin_detail: lead.origin_detail ?? undefined,
    notes: lead.notes ?? undefined,
    assigned_to: lead.assigned_to ?? undefined,
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-2 gap-0.5"
          style={{ color: 'var(--lux-t-500)' }}
        >
          <Link href="/leads">Leads</Link>
        </Button>
        <span style={{ color: 'var(--lux-t-400)' }}>/</span>
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-1 gap-1"
          style={{ color: 'var(--lux-t-500)' }}
        >
          <Link href={`/leads/${id}`}>
            <ChevronLeft className="h-4 w-4" />
            {lead.name}
          </Link>
        </Button>
      </div>

      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--lux-txt-hi)' }}
        >
          Editar Lead
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--lux-t-500)' }}>
          Atualize os dados de{' '}
          <strong style={{ color: 'var(--lux-t-700)' }}>{lead.name}</strong>.
        </p>
      </div>

      <LeadForm
        mode="edit"
        leadId={id}
        defaultValues={defaultValues}
        sellers={sellers}
      />
    </div>
  )
}
