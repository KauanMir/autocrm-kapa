'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { CalendarDays } from 'lucide-react'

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
import { presetToDateRange } from '@/lib/report-dates'
import type { DateRangePreset } from '@/types/reports'

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: 'this_month', label: 'Este mês' },
  { value: 'last_month', label: 'Mês passado' },
]

interface Seller {
  id: string
  full_name: string
}

interface ReportFiltersProps {
  sellers?: Seller[]
  currentDateFrom: string
  currentDateTo: string
  currentSellerId?: string
}

export function ReportFilters({
  sellers,
  currentDateFrom,
  currentDateTo,
  currentSellerId,
}: ReportFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === '') {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  function applyPreset(preset: DateRangePreset) {
    const { date_from, date_to } = presetToDateRange(preset)
    updateParams({ date_from, date_to })
  }

  return (
    <div
      className="flex flex-wrap items-end gap-3 rounded-xl border p-4"
      style={{ background: 'var(--lux-card)', borderColor: 'var(--lux-border)', boxShadow: 'var(--lux-shadow-sm)' }}
    >
      <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--lux-t-400)' }}>
        <CalendarDays className="size-4" />
        Período:
      </div>

      {/* Quick presets */}
      <div className="flex flex-wrap gap-1">
        {PRESETS.map((p) => {
          const { date_from, date_to } = presetToDateRange(p.value)
          const isActive = date_from === currentDateFrom && date_to === currentDateTo
          return (
            <Button
              key={p.value}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => applyPreset(p.value)}
            >
              {p.label}
            </Button>
          )
        })}
      </div>

      {/* Custom date range */}
      <div className="flex items-end gap-2">
        <div className="space-y-1">
          <Label className="text-xs">De</Label>
          <Input
            type="date"
            value={currentDateFrom}
            onChange={(e) => updateParams({ date_from: e.target.value })}
            className="h-7 w-36 text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Até</Label>
          <Input
            type="date"
            value={currentDateTo}
            onChange={(e) => updateParams({ date_to: e.target.value })}
            className="h-7 w-36 text-xs"
          />
        </div>
      </div>

      {/* Seller select */}
      {sellers && sellers.length > 0 && (
        <div className="space-y-1">
          <Label className="text-xs">Vendedor</Label>
          <Select
            value={currentSellerId ?? '__all__'}
            onValueChange={(v) =>
              updateParams({ seller_id: v === '__all__' ? undefined : v })
            }
          >
            <SelectTrigger className="h-7 w-44 text-xs">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos</SelectItem>
              {sellers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}
