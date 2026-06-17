'use client'

import { useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { updateCompanyInfo } from '@/actions/settings'
import {
  UpdateCompanyInfoSchema,
  type UpdateCompanyInfoInput,
} from '@/lib/validations/settings'
import type { Company } from '@/types'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BR_STATES = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO',
  'MA','MT','MS','MG','PA','PB','PR','PE','PI',
  'RJ','RN','RS','RO','RR','SC','SP','SE','TO',
]

const BR_TIMEZONES = [
  { value: 'America/Sao_Paulo',   label: 'Brasília (UTC-3)' },
  { value: 'America/Manaus',      label: 'Manaus (UTC-4)' },
  { value: 'America/Belem',       label: 'Belém (UTC-3)' },
  { value: 'America/Fortaleza',   label: 'Fortaleza (UTC-3)' },
  { value: 'America/Recife',      label: 'Recife (UTC-3)' },
  { value: 'America/Cuiaba',      label: 'Cuiabá (UTC-4)' },
  { value: 'America/Porto_Velho', label: 'Porto Velho (UTC-4)' },
  { value: 'America/Boa_Vista',   label: 'Boa Vista (UTC-4)' },
  { value: 'America/Noronha',     label: 'Fernando de Noronha (UTC-2)' },
  { value: 'America/Rio_Branco',  label: 'Rio Branco (UTC-5)' },
]

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CompanyFormProps {
  company: Company
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CompanyForm({ company }: CompanyFormProps) {
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<UpdateCompanyInfoInput>({
    resolver: zodResolver(UpdateCompanyInfoSchema),
    defaultValues: {
      name:     company.name,
      cnpj:     company.cnpj ?? '',
      phone:    company.phone ?? '',
      email:    company.email ?? '',
      address:  company.address ?? '',
      city:     company.city ?? '',
      state:    company.state ?? '',
      timezone: company.timezone,
    },
  })

  const timezone = watch('timezone')
  const state    = watch('state')

  function onSubmit(data: UpdateCompanyInfoInput) {
    startTransition(async () => {
      const result = await updateCompanyInfo(data)
      if (result.success) {
        toast.success('Dados da empresa atualizados.')
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informações da Empresa</CardTitle>
        <CardDescription>
          Dados de identificação e contato da revenda.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Identity */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome da Empresa *</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="Revenda Exemplo Ltda"
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cnpj">CNPJ</Label>
              <Input
                id="cnpj"
                {...register('cnpj')}
                placeholder="00000000000000"
                maxLength={14}
              />
              {errors.cnpj && (
                <p className="text-xs text-destructive">{errors.cnpj.message}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Contact */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                {...register('phone')}
                placeholder="(11) 3000-0000"
              />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="contato@empresa.com.br"
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Address */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                {...register('address')}
                placeholder="Av. Exemplo, 1000 - Bairro"
              />
              {errors.address && (
                <p className="text-xs text-destructive">{errors.address.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  {...register('city')}
                  placeholder="São Paulo"
                />
                {errors.city && (
                  <p className="text-xs text-destructive">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Select
                  value={state ?? ''}
                  onValueChange={(v) => setValue('state', v, { shouldDirty: true })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {BR_STATES.map((uf) => (
                      <SelectItem key={uf} value={uf}>
                        {uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.state && (
                  <p className="text-xs text-destructive">{errors.state.message}</p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Timezone */}
          <div className="space-y-1.5">
            <Label>Fuso Horário</Label>
            <Select
              value={timezone}
              onValueChange={(v) => setValue('timezone', v, { shouldDirty: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o fuso" />
              </SelectTrigger>
              <SelectContent>
                {BR_TIMEZONES.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.timezone && (
              <p className="text-xs text-destructive">{errors.timezone.message}</p>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <Button type="submit" disabled={isPending || !isDirty}>
              {isPending ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
