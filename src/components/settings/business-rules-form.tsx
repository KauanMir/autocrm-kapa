'use client'

import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, Info } from 'lucide-react'
import { toast } from 'sonner'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { updateBusinessRules } from '@/actions/settings'
import {
  UpdateBusinessRulesSchema,
  type UpdateBusinessRulesInput,
} from '@/lib/validations/settings'
import { cn } from '@/lib/utils'
import type { CompanySettings } from '@/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface BusinessRulesFormProps {
  settings: CompanySettings
}

// ---------------------------------------------------------------------------
// Rule fields metadata
// ---------------------------------------------------------------------------

interface RuleField {
  name: keyof UpdateBusinessRulesInput
  label: string
  unit: string
  description: string
  impact: string
}

const RULE_FIELDS: RuleField[] = [
  {
    name: 'max_discount_percent',
    label: 'Desconto máximo permitido',
    unit: '%',
    description: 'Percentual máximo que um vendedor pode oferecer sem aprovação.',
    impact: 'Negociações acima deste limite exigem aprovação do administrador.',
  },
  {
    name: 'require_approval_above',
    label: 'Aprovação obrigatória acima de',
    unit: '%',
    description: 'Desconto a partir do qual o sistema bloqueia e notifica o admin.',
    impact: 'Usado diretamente no trigger de negociações do banco de dados.',
  },
  {
    name: 'first_contact_hours',
    label: 'SLA de primeiro contato',
    unit: 'h',
    description: 'Janela de horas para o vendedor contatar um lead recém-atribuído.',
    impact: 'Tarefas de "Primeiro Contato" são criadas automaticamente com este prazo.',
  },
  {
    name: 'inactive_lead_alert_days',
    label: 'Alerta de lead inativo após',
    unit: 'dias',
    description: 'Dias sem atividade antes de o lead ser marcado como inativo.',
    impact: 'Alimenta notificações automáticas e filtros de leads inativos.',
  },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function BusinessRulesForm({ settings }: BusinessRulesFormProps) {
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateBusinessRulesInput>({
    resolver: zodResolver(UpdateBusinessRulesSchema),
    defaultValues: {
      max_discount_percent:    settings.max_discount_percent,
      require_approval_above:  settings.require_approval_above,
      first_contact_hours:     settings.first_contact_hours,
      inactive_lead_alert_days: settings.inactive_lead_alert_days,
    },
  })

  function onSubmit(data: UpdateBusinessRulesInput) {
    startTransition(async () => {
      const result = await updateBusinessRules(data)
      if (result.success) {
        toast.success('Regras de negócio atualizadas.')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Regras de Negócio</CardTitle>
            <CardDescription className="mt-1">
              Parâmetros que controlam o comportamento automático do CRM.
            </CardDescription>
          </div>
          <Badge variant="warning" className="shrink-0 gap-1">
            <AlertTriangle className="h-3 w-3" />
            Impacto operacional
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Warning banner */}
        <div className="flex gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900/50 dark:bg-yellow-950/30">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
              Atenção: estas configurações afetam regras ativas do CRM
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-400">
              Alterações entram em vigor imediatamente e impactam negociações, tarefas e
              notificações em andamento.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {RULE_FIELDS.map((field, i) => (
            <div key={field.name}>
              {i > 0 && <Separator className="mb-6" />}
              <RuleFieldInput field={field} register={register} error={errors[field.name]?.message} />
            </div>
          ))}

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isPending || !isDirty}
              variant={isDirty ? 'default' : 'outline'}
            >
              {isPending ? 'Salvando...' : 'Salvar regras'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Sub-component: individual rule field
// ---------------------------------------------------------------------------

function RuleFieldInput({
  field,
  register,
  error,
}: {
  field: RuleField
  register: ReturnType<typeof useForm<UpdateBusinessRulesInput>>['register']
  error?: string
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <div className="space-y-1">
        <Label htmlFor={field.name}>{field.label}</Label>
        <p className="text-xs text-muted-foreground">{field.description}</p>
        <div
          className={cn(
            'mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground/80'
          )}
        >
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{field.impact}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <Input
            id={field.name}
            type="number"
            step="1"
            className="w-24 text-right"
            {...register(field.name)}
          />
          <span className="w-8 text-sm text-muted-foreground">{field.unit}</span>
        </div>
        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}
      </div>
    </div>
  )
}
