'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useDebounce } from '@/hooks/use-debounce'
import { getInitials } from '@/lib/utils'
import type { SellerOption } from '@/types/leads'

const ORIGIN_OPTIONS = [
  { value: 'visita_fisica', label: 'Visita Física' },
  { value: 'telefone', label: 'Telefone' },
  { value: 'indicacao', label: 'Indicação' },
  { value: 'portal', label: 'Portal' },
  { value: 'site', label: 'Site' },
  { value: 'outro', label: 'Outro' },
]

const URGENCY_OPTIONS = [
  { value: 'alta', label: '🔴 Alta' },
  { value: 'media', label: '🟡 Média' },
  { value: 'baixa', label: '🟢 Baixa' },
]

interface PipelineFiltersProps {
  sellers: SellerOption[]
}

export function PipelineFilters({ sellers }: PipelineFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const urlQ = searchParams.get('q') ?? ''
  const assignedTo = searchParams.get('assigned_to') ?? ''
  const origin = searchParams.get('origin') ?? ''
  const urgency = searchParams.get('urgency') ?? ''

  const [searchInput, setSearchInput] = useState(urlQ)
  const debouncedSearch = useDebounce(searchInput, 400)

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    if (debouncedSearch) {
      params.set('q', debouncedSearch)
    } else {
      params.delete('q')
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }, [debouncedSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== '__all__') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function clearAll() {
    setSearchInput('')
    router.push(pathname, { scroll: false })
  }

  const hasFilters = urlQ || assignedTo || origin || urgency

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[180px] flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar lead..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9"
        />
      </div>

      {sellers.length > 0 && (
        <Select
          value={assignedTo || '__all__'}
          onValueChange={(v) => updateFilter('assigned_to', v)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Responsável" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Todos</SelectItem>
            {sellers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                <div className="flex items-center gap-2">
                  <Avatar className="h-4 w-4">
                    <AvatarImage src={s.avatar_url ?? undefined} />
                    <AvatarFallback className="text-[8px]">
                      {getInitials(s.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  {s.full_name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select
        value={origin || '__all__'}
        onValueChange={(v) => updateFilter('origin', v)}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Origem" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas origens</SelectItem>
          {ORIGIN_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={urgency || '__all__'}
        onValueChange={(v) => updateFilter('urgency', v)}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Temperatura" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas</SelectItem>
          {URGENCY_OPTIONS.map((u) => (
            <SelectItem key={u.value} value={u.value}>
              {u.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5">
          <X className="h-3.5 w-3.5" />
          Limpar
        </Button>
      )}
    </div>
  )
}
