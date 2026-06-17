import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'

import { createClient } from '@/lib/supabase/server'
import { getCompanySellers } from '@/queries/leads'
import { LeadForm } from '@/components/leads/lead-form'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Novo Lead' }

export default async function NewLeadPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined
  if (!companyId) redirect(ROUTES.LEADS)

  const sellers = await getCompanySellers(companyId)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Breadcrumb */}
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

      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--lux-txt-hi)' }}
        >
          Novo Lead
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--lux-t-500)' }}>
          Preencha os dados do potencial cliente.
        </p>
      </div>

      <LeadForm mode="create" sellers={sellers} />
    </div>
  )
}
