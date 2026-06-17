import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { getNotificationSettings } from '@/queries/notification-settings'
import { NotificationSettingsForm } from '@/components/settings/notification-settings-form'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Notificações | Configurações' }

export default async function NotificationSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Notificações da Empresa" />
  }

  const settings = await getNotificationSettings(user.id)

  return <NotificationSettingsForm settings={settings} />
}
