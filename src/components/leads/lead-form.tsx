'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useTransition, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { createLead, updateLead } from '@/actions/leads'
import {
  CreateLeadSchema,
  UpdateLeadSchema,
  type CreateLeadInput,
} from '@/lib/validations/leads'
import { getInitials } from '@/lib/utils'
import type { SellerOption } from '@/types/leads'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface LeadFormProps {
  mode: 'create' | 'edit'
  leadId?: string
  defaultValues?: Partial<CreateLeadInput>
  sellers: SellerOption[]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs" style={{ color: 'var(--lux-ferrari-soft)' }}>{message}</p>
}

function SectionCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        background: 'linear-gradient(180deg, var(--lux-card) 0%, var(--lux-card-2) 100%)',
        border: '1px solid var(--lux-line)',
        boxShadow: 'var(--lux-shadow-sm)',
      }}
      className="rounded-xl overflow-hidden"
    >
      <div
        className="px-5 py-3.5"
        style={{ borderBottom: '1px solid var(--lux-border-2)' }}
      >
        <h3 className="lux-subheading text-sm">{title}</h3>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LeadForm({ mode, leadId, defaultValues, sellers }: LeadFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  useEffect(() => {
    if (redirectTo) {
      console.log('[LeadForm] useEffect — router.push:', redirectTo)
      try {
        router.push(redirectTo)
      } catch (navErr) {
        console.error('[LeadForm] router.push threw synchronously:', navErr)
        toast.error('Erro ao navegar para o lead criado. Tente acessar manualmente em /leads.')
      }
    }
  }, [redirectTo, router])

  const schema = mode === 'create' ? CreateLeadSchema : UpdateLeadSchema

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateLeadInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      has_trade_in: false,
      ...defaultValues,
    },
  })

  const hasTradeIn = watch('has_trade_in')

  function onSubmit(data: CreateLeadInput) {
    console.log('[LeadForm] onSubmit — mode:', mode)
    startTransition(async () => {
      try {
        if (mode === 'create') {
          console.log('[LeadForm] calling createLead...')
          const result = await createLead(data)
          console.log('[LeadForm] createLead returned:', result.success, !result.success ? result.error : `id=${result.data.id}`)
          if (result.success) {
            toast.success('Lead criado com sucesso!')
            setRedirectTo(`/leads/${result.data.id}`)
          } else {
            toast.error(result.error)
          }
        } else if (mode === 'edit' && leadId) {
          console.log('[LeadForm] calling updateLead...')
          const result = await updateLead(leadId, data)
          console.log('[LeadForm] updateLead returned:', result.success)
          if (result.success) {
            toast.success('Lead atualizado com sucesso!')
            setRedirectTo(`/leads/${leadId}`)
          } else {
            toast.error(result.error)
          }
        }
      } catch (err) {
        console.error('[LeadForm] CAUGHT in startTransition:', err)
        toast.error('Ocorreu um erro inesperado.')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* ── Informações Básicas ─────────────────────────────────────── */}
      <SectionCard title="Informações Básicas">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="name"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Nome <span style={{ color: 'var(--lux-ferrari-soft)' }}>*</span>
            </Label>
            <Input
              id="name"
              placeholder="Nome completo do cliente"
              {...register('name')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="phone"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Telefone <span style={{ color: 'var(--lux-ferrari-soft)' }}>*</span>
            </Label>
            <Input
              id="phone"
              placeholder="(11) 99999-9999"
              {...register('phone')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
            <FieldError message={errors.phone?.message} />
          </div>
        </div>
      </SectionCard>

      {/* ── Contato ─────────────────────────────────────────────────── */}
      <SectionCard title="Contato">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="cliente@email.com"
              {...register('email')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
            <FieldError message={errors.email?.message} />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="phone_secondary"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Telefone 2
            </Label>
            <Input
              id="phone_secondary"
              placeholder="(11) 98888-8888"
              {...register('phone_secondary')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
          </div>
        </div>

        <div className="max-w-[200px] space-y-1.5">
          <Label
            htmlFor="cpf"
            className="text-xs font-medium"
            style={{ color: 'var(--lux-t-700)' }}
          >
            CPF
          </Label>
          <Input
            id="cpf"
            placeholder="000.000.000-00"
            {...register('cpf')}
            disabled={isPending}
            style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
          />
        </div>
      </SectionCard>

      {/* ── Interesse ───────────────────────────────────────────────── */}
      <SectionCard title="Interesse">
        <div className="space-y-1.5">
          <Label
            htmlFor="interest_vehicle"
            className="text-xs font-medium"
            style={{ color: 'var(--lux-t-700)' }}
          >
            Veículo desejado
          </Label>
          <Input
            id="interest_vehicle"
            placeholder="Ex: Honda Civic, Toyota Corolla..."
            {...register('interest_vehicle')}
            disabled={isPending}
            style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="interest_year_from"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Ano mínimo
            </Label>
            <Input
              id="interest_year_from"
              type="number"
              placeholder="2020"
              {...register('interest_year_from')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="interest_year_to"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Ano máximo
            </Label>
            <Input
              id="interest_year_to"
              type="number"
              placeholder="2025"
              {...register('interest_year_to')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="budget"
              className="text-xs font-medium"
              style={{ color: 'var(--lux-t-700)' }}
            >
              Orçamento (R$)
            </Label>
            <Input
              id="budget"
              type="number"
              placeholder="80000"
              {...register('budget')}
              disabled={isPending}
              style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
            />
            <FieldError message={errors.budget?.message} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium" style={{ color: 'var(--lux-t-700)' }}>
            Forma de pagamento
          </Label>
          <Controller
            name="payment_method"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value ?? '__none__'}
                onValueChange={(v) => field.onChange(v === '__none__' ? null : v)}
              >
                <SelectTrigger
                  className="max-w-[220px]"
                  style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                >
                  <SelectValue placeholder="Selecionar..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Não informado</SelectItem>
                  <SelectItem value="a_vista">À Vista</SelectItem>
                  <SelectItem value="financiamento">Financiamento</SelectItem>
                  <SelectItem value="consorcio">Consórcio</SelectItem>
                  <SelectItem value="leasing">Leasing</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <Separator style={{ backgroundColor: 'var(--lux-border-2)' }} />

        <div className="flex items-center gap-2.5">
          <Controller
            name="has_trade_in"
            control={control}
            render={({ field }) => (
              <input
                type="checkbox"
                id="has_trade_in"
                className="h-4 w-4 rounded border-input accent-primary"
                checked={field.value ?? false}
                onChange={(e) => field.onChange(e.target.checked)}
                disabled={isPending}
              />
            )}
          />
          <Label
            htmlFor="has_trade_in"
            className="cursor-pointer text-sm font-normal"
            style={{ color: 'var(--lux-t-700)' }}
          >
            Possui veículo para troca
          </Label>
        </div>

        {hasTradeIn && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="trade_in_vehicle"
                className="text-xs font-medium"
                style={{ color: 'var(--lux-t-700)' }}
              >
                Veículo para troca
              </Label>
              <Input
                id="trade_in_vehicle"
                placeholder="Ex: Fiat Argo 2022"
                {...register('trade_in_vehicle')}
                disabled={isPending}
                style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="trade_in_estimated_value"
                className="text-xs font-medium"
                style={{ color: 'var(--lux-t-700)' }}
              >
                Valor estimado (R$)
              </Label>
              <Input
                id="trade_in_estimated_value"
                type="number"
                placeholder="45000"
                {...register('trade_in_estimated_value')}
                disabled={isPending}
                style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
              />
            </div>
          </div>
        )}
      </SectionCard>

      {/* ── Qualificação ────────────────────────────────────────────── */}
      <SectionCard title="Qualificação">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium" style={{ color: 'var(--lux-t-700)' }}>
              Urgência
            </Label>
            <Controller
              name="urgency"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ?? '__none__'}
                  onValueChange={(v) => field.onChange(v === '__none__' ? null : v)}
                >
                  <SelectTrigger
                    style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                  >
                    <SelectValue placeholder="Selecionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Não informado</SelectItem>
                    <SelectItem value="baixa">Baixa — sem pressa</SelectItem>
                    <SelectItem value="media">Média — nos próximos meses</SelectItem>
                    <SelectItem value="alta">Alta — quer comprar logo</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium" style={{ color: 'var(--lux-t-700)' }}>
              Origem do lead
            </Label>
            <Controller
              name="origin"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ?? '__none__'}
                  onValueChange={(v) => field.onChange(v === '__none__' ? null : v)}
                >
                  <SelectTrigger
                    style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                  >
                    <SelectValue placeholder="Selecionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Não informado</SelectItem>
                    <SelectItem value="visita_fisica">Visita Física</SelectItem>
                    <SelectItem value="telefone">Telefone</SelectItem>
                    <SelectItem value="indicacao">Indicação</SelectItem>
                    <SelectItem value="portal">Portal (OLX, Webmotors...)</SelectItem>
                    <SelectItem value="site">Site Próprio</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="origin_detail"
            className="text-xs font-medium"
            style={{ color: 'var(--lux-t-700)' }}
          >
            Detalhe da origem
          </Label>
          <Input
            id="origin_detail"
            placeholder="Ex: indicado por João Silva, anúncio #123..."
            {...register('origin_detail')}
            disabled={isPending}
            style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
          />
        </div>
      </SectionCard>

      {/* ── Atribuição ──────────────────────────────────────────────── */}
      {sellers.length > 0 && (
        <SectionCard title="Responsável">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium" style={{ color: 'var(--lux-t-700)' }}>
              Atribuir lead a
            </Label>
            <Controller
              name="assigned_to"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ?? '__none__'}
                  onValueChange={(v) => field.onChange(v === '__none__' ? null : v)}
                >
                  <SelectTrigger
                    style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                  >
                    <SelectValue placeholder="Selecionar vendedor ou SDR..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Sem responsável</SelectItem>
                    {sellers.map((seller) => (
                      <SelectItem key={seller.id} value={seller.id}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-5 w-5">
                            <AvatarImage src={seller.avatar_url ?? undefined} />
                            <AvatarFallback className="text-[10px]">
                              {getInitials(seller.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          {seller.full_name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </SectionCard>
      )}

      {/* ── Observações ─────────────────────────────────────────────── */}
      <SectionCard title="Observações Iniciais">
        <div className="space-y-1.5">
          <Label
            htmlFor="notes"
            className="text-xs font-medium"
            style={{ color: 'var(--lux-t-700)' }}
          >
            Observações
          </Label>
          <Textarea
            id="notes"
            placeholder="Informações adicionais sobre o lead, contexto da abordagem..."
            {...register('notes')}
            disabled={isPending}
            rows={4}
            style={{ borderColor: 'var(--lux-line)', backgroundColor: 'rgba(255,255,255,0.03)' }}
          />
        </div>
      </SectionCard>

      {/* ── Actions ─────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-end gap-3 border-t pt-4"
        style={{ borderColor: 'var(--lux-border-2)' }}
      >
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isPending}
          style={{ color: 'var(--lux-t-500)' }}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isPending}
          style={{
            background: 'linear-gradient(135deg, #D4AF37 0%, #A9831F 100%)',
            color: '#060606',
            borderColor: 'transparent',
          }}
          className="font-semibold hover:opacity-90 transition-opacity"
        >
          {isPending
            ? 'Salvando...'
            : mode === 'create'
              ? 'Criar Lead'
              : 'Salvar Alterações'}
        </Button>
      </div>
    </form>
  )
}
