'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { updateNotificationSettings } from '@/actions/notification-settings'
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings } from '@/types'

// ---------------------------------------------------------------------------
// Row definitions
// ---------------------------------------------------------------------------

interface NotifRow {
  key: keyof NotificationSettings
  label: string
  description: string
}

const NOTIF_ROWS: NotifRow[] = [
  {
    key: 'in_app',
    label: 'Notificações no sistema',
    description: 'Receber alertas dentro do AutoCRM.',
  },
  {
    key: 'new_lead',
    label: 'Novo lead',
    description: 'Quando um novo lead é criado na empresa.',
  },
  {
    key: 'lead_assigned',
    label: 'Lead atribuído a mim',
    description: 'Quando um lead é atribuído a você.',
  },
  {
    key: 'task_overdue',
    label: 'Tarefa atrasada',
    description: 'Quando uma tarefa passa da data de vencimento.',
  },
  {
    key: 'visit_today',
    label: 'Visita do dia',
    description: 'Lembrete de visitas agendadas para hoje.',
  },
  {
    key: 'approval_needed',
    label: 'Aprovação necessária',
    description: 'Quando uma negociação requer aprovação do administrador.',
  },
  {
    key: 'sale_closed',
    label: 'Venda concluída',
    description: 'Quando uma venda é fechada na empresa.',
  },
]

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface NotificationSettingsFormProps {
  settings: NotificationSettings
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NotificationSettingsForm({ settings: initialSettings }: NotificationSettingsFormProps) {
  const [isPending, startTransition] = useTransition()

  const [values, setValues] = useState<NotificationSettings>({
    ...DEFAULT_NOTIFICATION_SETTINGS,
    ...initialSettings,
  })

  function toggle(key: keyof NotificationSettings) {
    setValues((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleSave() {
    startTransition(async () => {
      const result = await updateNotificationSettings(values)
      if (result.success) {
        toast.success('Preferências de notificação atualizadas.')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações</CardTitle>
        <CardDescription>
          Escolha quais eventos geram notificações para você no sistema.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="divide-y">
          {NOTIF_ROWS.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="space-y-0.5">
                <Label htmlFor={`notif-${row.key}`} className="cursor-pointer text-sm font-medium">
                  {row.label}
                </Label>
                <p className="text-xs text-muted-foreground">{row.description}</p>
              </div>
              <Switch
                id={`notif-${row.key}`}
                checked={values[row.key]}
                onCheckedChange={() => toggle(row.key)}
                disabled={isPending}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Salvando...' : 'Salvar preferências'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
