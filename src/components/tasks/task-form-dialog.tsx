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
import { createTask, updateTask, searchLeadsForTaskFormAction } from '@/actions/tasks'
import { useDebounce } from '@/hooks/use-debounce'
import type { SellerOption } from '@/types/leads'
import type { TaskWithRelations } from '@/types/tasks'

interface TaskFormDialogProps {
  sellers: SellerOption[]
  defaultLeadId?: string
  defaultLeadName?: string
  task?: TaskWithRelations
  trigger?: React.ReactNode
}

export function TaskFormDialog({
  sellers,
  defaultLeadId,
  defaultLeadName,
  task,
  trigger,
}: TaskFormDialogProps) {
  const isEdit = !!task
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  // Form fields
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [assignedTo, setAssignedTo] = useState(task?.assigned_to ?? '')
  const [priority, setPriority] = useState<'alta' | 'media' | 'baixa'>(task?.priority ?? 'media')
  const [dueDate, setDueDate] = useState(task?.due_date ?? '')
  const [dueTime, setDueTime] = useState(task?.due_time ?? '')

  // Lead search
  const [leadSearch, setLeadSearch] = useState(defaultLeadName ?? task?.lead?.name ?? '')
  const [selectedLead, setSelectedLead] = useState<{ id: string; name: string } | null>(
    defaultLeadId
      ? { id: defaultLeadId, name: defaultLeadName ?? '' }
      : task?.lead
        ? { id: task.lead.id, name: task.lead.name }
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
    searchLeadsForTaskFormAction(debouncedSearch).then((results) => {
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
      setTitle('')
      setDescription('')
      setAssignedTo('')
      setPriority('media')
      setDueDate('')
      setDueTime('')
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

    if (!title.trim()) {
      toast.error('Título obrigatório.')
      return
    }
    if (!assignedTo) {
      toast.error('Selecione um responsável.')
      return
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      lead_id: selectedLead?.id ?? defaultLeadId ?? null,
      assigned_to: assignedTo,
      priority,
      due_date: dueDate || null,
      due_time: dueTime || null,
    }

    startTransition(async () => {
      const result = isEdit ? await updateTask(task!.id, payload) : await createTask(payload)

      if (result.success) {
        toast.success(isEdit ? 'Tarefa atualizada.' : 'Tarefa criada.')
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
            Nova Tarefa
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Editar Tarefa' : 'Nova Tarefa'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="task-title">Título *</Label>
              <Input
                id="task-title"
                placeholder="Descreva a tarefa..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isPending}
                autoFocus
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="task-desc">Descrição</Label>
              <Textarea
                id="task-desc"
                placeholder="Detalhes adicionais..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                disabled={isPending}
              />
            </div>

            {/* Lead search — hidden when lead is pre-set */}
            {!defaultLeadId && (
              <div className="space-y-1.5">
                <Label>Lead (opcional)</Label>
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

            {/* Responsible + Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Responsável *</Label>
                <Select value={assignedTo} onValueChange={setAssignedTo} disabled={isPending}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar..." />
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

              <div className="space-y-1.5">
                <Label>Prioridade *</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as 'alta' | 'media' | 'baixa')}
                  disabled={isPending}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="baixa">Baixa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Due Date + Due Time */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="task-due-date">Data limite</Label>
                <Input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isPending}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-due-time">Horário</Label>
                <Input
                  id="task-due-time"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  disabled={isPending || !dueDate}
                />
              </div>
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
              <Button type="submit" disabled={isPending || !title.trim() || !assignedTo}>
                {isPending ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Criar tarefa'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
