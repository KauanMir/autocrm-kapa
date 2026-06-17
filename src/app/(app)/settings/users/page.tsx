import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getCompanyUsers } from '@/queries/users'
import { getCompany } from '@/queries/settings'
import { UsersTable } from '@/components/settings/users-table'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Usuários | Configurações' }

export default async function UsersSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Usuários da Empresa" />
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

  const [users, company] = await Promise.all([
    getCompanyUsers(companyId),
    getCompany(companyId),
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
    <UsersTable
      users={users}
      currentUserId={user.id}
      maxUsers={company.max_users}
    />
  )
}
