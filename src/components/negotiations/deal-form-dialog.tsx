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
import { createNegotiation, updateNegotiation, searchLeadsForDealFormAction } from '@/actions/negotiations'
import { useDebounce } from '@/hooks/use-debounce'
import type { SellerOption } from '@/types/leads'
import type { NegotiationWithRelations } from '@/types/negotiations'
import type { PaymentMethod } from '@/types'

interface DealFormDialogProps {
  sellers: SellerOption[]
  currentUserId: string
  isAdmin: boolean
  defaultLeadId?: string
  defaultLeadName?: string
  deal?: NegotiationWithRelations
  trigger?: React.ReactNode
}

export function DealFormDialog({
  sellers,
  currentUserId,
  isAdmin,
  defaultLeadId,
  defaultLeadName,
  deal,
  trigger,
}: DealFormDialogProps) {
  const isEdit = !!deal
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Form fields
  const [sellerId, setSellerId] = useState(deal?.seller_id ?? (isAdmin ? '' : currentUserId))
  const [vehicle, setVehicle] = useState(deal?.vehicle ?? '')
  const [vehicleYear, setVehicleYear] = useState(deal?.vehicle_year ? String(deal.vehicle_year) : '')
  const [vehicleColor, setVehicleColor] = useState(deal?.vehicle_color ?? '')
  const [vehiclePlate, setVehiclePlate] = useState(deal?.vehicle_plate ?? '')
  const [listPrice, setListPrice] = useState(deal?.list_price ? String(deal.list_price) : '')
  const [proposedPrice, setProposedPrice] = useState(deal?.proposed_price ? String(deal.proposed_price) : '')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(deal?.payment_method ?? 'a_vista')
  const [downPayment, setDownPayment] = useState(deal?.down_payment ? String(deal.down_payment) : '')
  const [installments, setInstallments] = useState(deal?.installments ? String(deal.installments) : '')
  const [tradeInVehicle, setTradeInVehicle] = useState(deal?.trade_in_vehicle ?? '')
  const [tradeInValue, setTradeInValue] = useState(deal?.trade_in_value ? String(deal.trade_in_value) : '')
  const [extras, setExtras] = useState(deal?.extras_included ?? '')

  // Lead search
  const [leadSearch, setLeadSearch] = useState(defaultLeadName ?? deal?.lead?.name ?? '')
  const [selectedLead, setSelectedLead] = useState<{ id: string; name: string } | null>(
    defaultLeadId
      ? { id: defaultLeadId, name: defaultLeadName ?? '' }
      : deal?.lead
        ? { id: deal.lead.id, name: deal.lead.name }
        : null
  )
  const [leadResults, setLeadResults] = useState<Array<{ id: string; name: string; phone: string }>>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const debouncedSearch = useDebounce(leadSearch, 300)

  useEffect(() => {
    if (!debouncedSearch || debouncedSearch.length < 2 || selectedLead || defaultLeadId) {
      setLeadResults([])
      return
    }
    searchLeadsForDealFormAction(debouncedSearch).then((results) => {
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
      setVehicle('')
      setVehicleYear('')
      setVehicleColor('')
      setVehiclePlate('')
      setListPrice('')
      setProposedPrice('')
      setPaymentMethod('a_vista')
      setDownPayment('')
      setInstallments('')
      setTradeInVehicle('')
      setTradeInValue('')
      setExtras('')
      setSellerId(isAdmin ? '' : currentUserId)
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
    if (!isEdit && !leadId) {
      toast.error('Selecione um lead.')
      return
    }
    if (!sellerId) {
      toast.error('Selecione um vendedor.')
      return
    }
    if (!vehicle.trim()) {
      toast.error('Informe o veículo.')
      return
    }
    const price = parseFloat(proposedPrice.replace(',', '.'))
    if (isNaN(price) || price <= 0) {
      toast.error('Informe um valor proposto válido.')
      return
    }

    const payload = {
      lead_id: leadId ?? '',
      seller_id: sellerId,
      vehicle: vehicle.trim(),
      vehicle_year: vehicleYear ? parseInt(vehicleYear) : null,
      vehicle_color: vehicleColor.trim() || null,
      vehicle_plate: vehiclePlate.trim().toUpperCase() || null,
      list_price: listPrice ? parseFloat(listPrice.replace(',', '.')) : null,
      proposed_price: price,
      payment_method: paymentMethod,
      down_payment: downPayment ? parseFloat(downPayment.replace(',', '.')) : null,
      installments: installments ? parseInt(installments) : null,
      trade_in_vehicle: tradeInVehicle.trim() || null,
      trade_in_value: tradeInValue ? parseFloat(tradeInValue.replace(',', '.')) : null,
      extras_included: extras.trim() || null,
    }

    startTransition(async () => {
      const result = isEdit
        ? await updateNegotiation(deal!.id, payload)
        : await createNegotiation(payload)

      if (result.success) {
        toast.success(isEdit ? 'Negociação atualizada.' : 'Negociação criada.')
        resetForm()
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  const showFinancing = paymentMethod === 'financiamento' || paymentMethod === 'consorcio' || paymentMethod === 'leasing'

  return (
    <>
      <span onClick={() => setOpen(true)}>
        {trigger ?? (
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Nova Negociação
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Editar Negociação' : 'Nova Negociação'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Lead */}
            {!defaultLeadId && !isEdit && (
              <div className="space-y-1.5">
                <Label>Lead *</Label>
                <div className="relative" ref={dropdownRef}>
                  {selectedLead ? (
                    <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                      <span className="flex-1">{selectedLead.name}</span>
                      <button
                        type="button"
                        onClick={() => { setSelectedLead(null); setLeadSearch('') }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Buscar lead..."
                        value={leadSearch}
                        onChange={(e) => { setLeadSearch(e.target.value); setShowDropdown(false) }}
                        onFocus={() => leadResults.length > 0 && setShowDropdown(true)}
                        className="pl-9"
                        disabled={isPending}
                        autoFocus
                      />
                    </>
                  )}
                  {showDropdown && (
                    <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
                      {leadResults.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                          onClick={() => { setSelectedLead({ id: r.id, name: r.name }); setLeadSearch(r.name); setShowDropdown(false) }}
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
            {isAdmin && (
              <div className="space-y-1.5">
                <Label>Vendedor *</Label>
                <Select value={sellerId} onValueChange={setSellerId} disabled={isPending}>
                  <SelectTrigger><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                  <SelectContent>
                    {sellers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Vehicle */}
            <div className="space-y-1.5">
              <Label htmlFor="deal-vehicle">Veículo *</Label>
              <Input id="deal-vehicle" placeholder="Toyota Corolla XEI 2023" value={vehicle} onChange={(e) => setVehicle(e.target.value)} disabled={isPending} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="deal-year">Ano</Label>
                <Input id="deal-year" type="number" min="1990" max="2100" placeholder="2023" value={vehicleYear} onChange={(e) => setVehicleYear(e.target.value)} disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deal-color">Cor</Label>
                <Input id="deal-color" placeholder="Prata" value={vehicleColor} onChange={(e) => setVehicleColor(e.target.value)} disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deal-plate">Placa</Label>
                <Input id="deal-plate" placeholder="ABC1D23" value={vehiclePlate} onChange={(e) => setVehiclePlate(e.target.value)} disabled={isPending} />
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="deal-list">Preço tabela (R$)</Label>
                <Input id="deal-list" type="number" step="0.01" min="0" placeholder="0,00" value={listPrice} onChange={(e) => setListPrice(e.target.value)} disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deal-price">Valor proposto (R$) *</Label>
                <Input id="deal-price" type="number" step="0.01" min="0.01" placeholder="0,00" value={proposedPrice} onChange={(e) => setProposedPrice(e.target.value)} disabled={isPending} />
              </div>
            </div>

            {/* Payment */}
            <div className="space-y-1.5">
              <Label>Forma de pagamento *</Label>
              <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)} disabled={isPending}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="a_vista">À Vista</SelectItem>
                  <SelectItem value="financiamento">Financiamento</SelectItem>
                  <SelectItem value="consorcio">Consórcio</SelectItem>
                  <SelectItem value="leasing">Leasing</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {showFinancing && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="deal-down">Entrada (R$)</Label>
                  <Input id="deal-down" type="number" step="0.01" min="0" placeholder="0,00" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} disabled={isPending} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="deal-inst">Parcelas</Label>
                  <Input id="deal-inst" type="number" min="1" max="120" placeholder="48" value={installments} onChange={(e) => setInstallments(e.target.value)} disabled={isPending} />
                </div>
              </div>
            )}

            {/* Trade-in */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="deal-tradein">Veículo na troca</Label>
                <Input id="deal-tradein" placeholder="Modelo, ano..." value={tradeInVehicle} onChange={(e) => setTradeInVehicle(e.target.value)} disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deal-tradein-val">Valor troca (R$)</Label>
                <Input id="deal-tradein-val" type="number" step="0.01" min="0" placeholder="0,00" value={tradeInValue} onChange={(e) => setTradeInValue(e.target.value)} disabled={isPending} />
              </div>
            </div>

            {/* Extras */}
            <div className="space-y-1.5">
              <Label htmlFor="deal-extras">Extras incluídos</Label>
              <Textarea id="deal-extras" placeholder="Película, alarme, tapete personalizado..." rows={2} value={extras} onChange={(e) => setExtras(e.target.value)} disabled={isPending} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>Cancelar</Button>
              <Button type="submit" disabled={isPending || !vehicle.trim() || !proposedPrice || (!selectedLead && !defaultLeadId && !isEdit) || !sellerId}>
                {isPending ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Criar negociação'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
