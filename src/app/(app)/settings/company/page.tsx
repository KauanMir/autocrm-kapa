import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getCompany, getBusinessRules } from '@/queries/settings'
import { CompanyForm } from '@/components/settings/company-form'
import { BusinessRulesForm } from '@/components/settings/business-rules-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Empresa | Configurações' }

export default async function CompanySettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Configurações da Empresa" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined

  if (!companyId) {
    return (
      <EmptyState
        title="Empresa não configurada"
        description="Seu usuário não está associado a uma empresa. Contacte o administrador."
      />
    )
  }

  const [company, businessRules] = await Promise.all([
    getCompany(companyId),
    getBusinessRules(companyId),
  ])

  if (!company) {
    return (
      <EmptyState
        title="Empresa não encontrada"
        description="Não foi possível carregar os dados da empresa."
      />
    )
  }

  return (
    <div className="space-y-6">
      <CompanyForm company={company} />
      <BusinessRulesForm settings={businessRules} />
    </div>
  )
}
