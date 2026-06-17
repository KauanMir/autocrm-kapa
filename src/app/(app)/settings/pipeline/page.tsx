import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getStagesWithLeadCount } from '@/queries/pipeline-settings'
import { PipelineTable } from '@/components/settings/pipeline-table'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Pipeline | Configurações' }

export default async function PipelineSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Pipeline da Empresa" />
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

  const stages = await getStagesWithLeadCount(companyId)

  return <PipelineTable stages={stages} />
}
