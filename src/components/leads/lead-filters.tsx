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
import { useDebounce } from '@/hooks/use-debounce'

const STATUS_OPTIONS = [
  { value: 'novo', label: 'Novo' },
  { value: 'qualificado', label: 'Qualificado' },
  { value: 'em_negociacao', label: 'Em Negociação' },
  { value: 'convertido', label: 'Convertido' },
  { value: 'perdido', label: 'Perdido' },
]

const ORIGIN_OPTIONS = [
  { value: 'visita_fisica', label: 'Visita Física' },
  { value: 'telefone', label: 'Telefone' },
  { value: 'indicacao', label: 'Indicação' },
  { value: 'portal', label: 'Portal' },
  { value: 'site', label: 'Site' },
  { value: 'outro', label: 'Outro' },
]

export function LeadFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const urlQ = searchParams.get('q') ?? ''
  const status = searchParams.get('status') ?? ''
  const origin = searchParams.get('origin') ?? ''

  const [searchInput, setSearchInput] = useState(urlQ)
  const debouncedSearch = useDebounce(searchInput, 400)

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    if (debouncedSearch) {
      params.set('q', debouncedSearch)
    } else {
      params.delete('q')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }, [debouncedSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== '__all__') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function clearAll() {
    setSearchInput('')
    router.push(pathname, { scroll: false })
  }

  const hasActiveFilters = urlQ || status || origin

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative min-w-[220px] flex-1">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--lux-t-400)' }}
        />
        <Input
          placeholder="Buscar por nome, telefone ou e-mail..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9 bg-transparent"
          style={{
            borderColor: 'var(--lux-line)',
            color: 'var(--lux-t-900)',
          }}
        />
      </div>

      {/* Status filter */}
      <Select
        value={status || '__all__'}
        onValueChange={(v) => updateFilter('status', v)}
      >
        <SelectTrigger
          className="w-[160px] bg-transparent"
          style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos os status</SelectItem>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Origin filter */}
      <Select
        value={origin || '__all__'}
        onValueChange={(v) => updateFilter('origin', v)}
      >
        <SelectTrigger
          className="w-[160px] bg-transparent"
          style={{ borderColor: 'var(--lux-line)', color: 'var(--lux-t-700)' }}
        >
          <SelectValue placeholder="Origem" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas as origens</SelectItem>
          {ORIGIN_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAll}
          className="gap-1.5"
          style={{ color: 'var(--lux-t-500)' }}
        >
          <X className="h-3.5 w-3.5" />
          Limpar
        </Button>
      )}
    </div>
  )
}
