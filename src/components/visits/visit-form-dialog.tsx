'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createVisit, updateVisit, searchLeadsForVisitFormAction } from '@/actions/visits'
import { useDebounce } from '@/hooks/use-debounce'
import { getVisitDateParts } from '@/lib/utils'
import type { SellerOption } from '@/types/leads'
import type { VisitWithRelations } from '@/types/visits'

const DURATION_OPTIONS = [
  { value: 30, label: '30 minutos' },
  { value: 45, label: '45 minutos' },
  { value: 60, label: '1 hora' },
  { value: 90, label: '1h30' },
  { value: 120, label: '2 horas' },
  { value: 180, label: '3 horas' },
]

interface VisitFormDialogProps {
  sellers: SellerOption[]
  defaultLeadId?: string
  defaultLeadName?: string
  visit?: VisitWithRelations
  trigger?: React.ReactNode
}

export function VisitFormDialog({
  sellers,
  defaultLeadId,
  defaultLeadName,
  visit,
  trigger,
}: VisitFormDialogProps) {
  const isEdit = !!visit
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Parse existing scheduled_at
  const existingParts = visit?.scheduled_at ? getVisitDateParts(visit.scheduled_at) : null

  // Form fields
  const [sellerId, setSellerId] = useState(visit?.seller_id ?? '')
  const [visitDate, setVisitDate] = useState(existingParts?.date ?? '')
  const [visitTime, setVisitTime] = useState(existingParts?.time ?? '09:00')
  const [duration, setDuration] = useState(visit?.duration_minutes ?? 60)
  const [location, setLocation] = useState(visit?.location ?? '')
  const [notes, setNotes] = useState(visit?.notes ?? '')
  const [vehicles, setVehicles] = useState(visit?.vehicles_to_show?.join(', ') ?? '')

  // Lead search
  const [leadSearch, setLeadSearch] = useState(defaultLeadName ?? visit?.lead?.name ?? '')
  const [selectedLead, setSelectedLead] = useState<{ id: string; name: string } | null>(
    defaultLeadId
      ? { id: defaultLeadId, name: defaultLeadName ?? '' }
      : visit?.lead
        ? { id: visit.lead.id, name: visit.lead.name }
        : null
  )
  const [leadResults, setLeadResults] = useState<Array<{ id: string; name: string; phone: string }>>(
    []
  )
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const debouncedSearch = useDebounce(leadSearch, 300)

  useEffect(() => {
    if (!debouncedSearch || debouncedSearch.length < 2 || selectedLead || defaultLeadId) {
      setLeadResults([])
      return
    }
    searchLeadsForVisitFormAction(debouncedSearch).then((results) => {
      setLeadResults(results)
      setShowDropdown(results.length > 0)
    })
  }, [debouncedSearch, selectedLead, defaultLeadId])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function resetForm() {
    if (!isEdit) {
      setSellerId('')
      setVisitDate('')
      setVisitTime('09:00')
      setDuration(60)
      setLocation('')
      setNotes('')
      setVehicles('')
      if (!defaultLeadId) {
        setLeadSearch('')
        setSelectedLead(null)
        setLeadResults([])
      }
    }
  }

  function handleClose(v: boolean) {
    setOpen(v)
    if (!v) resetForm()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const leadId = selectedLead?.id ?? defaultLeadId
    if (!leadId) {
      toast.error('Selecione um lead.')
      return
    }
    if (!sellerId) {
      toast.error('Selecione um vendedor.')
      return
    }
    if (!visitDate || !visitTime) {
      toast.error('Informe a data e o horário.')
      return
    }

    const scheduled_at = new Date(`${visitDate}T${visitTime}:00`).toISOString()

    const vehiclesArray = vehicles
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)

    const payload = {
      lead_id: leadId,
      seller_id: sellerId,
      scheduled_at,
      duration_minutes: duration,
      location: location.trim() || null,
      notes: notes.trim() || null,
      vehicles_to_show: vehiclesArray.length > 0 ? vehiclesArray : null,
    }

    startTransition(async () => {
      const result = isEdit ? await updateVisit(visit!.id, payload) : await createVisit(payload)

      if (result.success) {
        toast.success(isEdit ? 'Visita atualizada.' : 'Visita agendada.')
        resetForm()
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>
        {trigger ?? (
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Agendar Visita
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Editar Visita' : 'Agendar Visita'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Lead */}
            {!defaultLeadId && (
              <div className="space-y-1.5">
                <Label>Lead *</Label>
                <div className="relative" ref={dropdownRef}>
                  {selectedLead ? (
                    <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                      <span className="flex-1">{selectedLead.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLead(null)
                          setLeadSearch('')
                        }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Buscar lead pelo nome ou telefone..."
                        value={leadSearch}
                        onChange={(e) => {
                          setLeadSearch(e.target.value)
                          setShowDropdown(false)
                        }}
                        onFocus={() => leadResults.length > 0 && setShowDropdown(true)}
                        className="pl-9"
                        disabled={isPending}
                        autoFocus
                      />
                    </>
                  )}

                  {showDropdown && leadResults.length > 0 && (
                    <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
                      {leadResults.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                          onClick={() => {
                            setSelectedLead({ id: r.id, name: r.name })
                            setLeadSearch(r.name)
                            setShowDropdown(false)
                          }}
                        >
                          <span className="font-medium">{r.name}</span>
                          <span className="text-xs text-muted-foreground">{r.phone}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Seller */}
            <div className="space-y-1.5">
              <Label>Vendedor *</Label>
              <Select value={sellerId} onValueChange={setSellerId} disabled={isPending}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar vendedor..." />
                </SelectTrigger>
                <SelectContent>
                  {sellers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date + Time */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="visit-date">Data *</Label>
                <Input
                  id="visit-date"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="visit-time">Horário *</Label>
                <Input
                  id="visit-time"
                  type="time"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <Label>Duração estimada</Label>
              <Select
                value={String(duration)}
                onValueChange={(v) => setDuration(Number(v))}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATION_OPTIONS.map((d) => (
                    <SelectItem key={d.value} value={String(d.value)}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <Label htmlFor="visit-location">Local</Label>
              <Input
                id="visit-location"
                placeholder="Loja principal, filial..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={isPending}
              />
            </div>

            {/* Vehicles */}
            <div className="space-y-1.5">
              <Label htmlFor="visit-vehicles">Veículos para mostrar</Label>
              <Input
                id="visit-vehicles"
                placeholder="Corolla 2023, HRV 2022 (separar por vírgula)"
                value={vehicles}
                onChange={(e) => setVehicles(e.target.value)}
                disabled={isPending}
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="visit-notes">Observações</Label>
              <Textarea
                id="visit-notes"
                placeholder="Informações adicionais sobre a visita..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                disabled={isPending}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={
                  isPending ||
                  (!selectedLead && !defaultLeadId) ||
                  !sellerId ||
                  !visitDate ||
                  !visitTime
                }
              >
                {isPending
                  ? 'Salvando...'
                  : isEdit
                    ? 'Salvar alterações'
                    : 'Agendar visita'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
