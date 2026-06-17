import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/queries/account'
import { AccountForm } from '@/components/settings/account-form'
import { ChangePasswordForm } from '@/components/settings/change-password-form'
import { EmptyState } from '@/components/shared/empty-state'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Conta | Configurações' }

export default async function AccountSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const profile = await getProfile(user.id)

  if (!profile) {
    return (
      <EmptyState
        title="Perfil não encontrado"
        description="Não foi possível carregar os dados do seu perfil."
      />
    )
  }

  return (
    <div className="space-y-6">
      <AccountForm profile={profile} />
      <ChangePasswordForm />
    </div>
  )
}
