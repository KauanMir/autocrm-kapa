'use client'

import { useState, useTransition, useMemo, useRef, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { Suspense } from 'react'
import { toast } from 'sonner'

import { PipelineColumn } from './pipeline-column'
import { PipelineCard } from './pipeline-card'
import { LeadQuickView } from './lead-quick-view'
import { PipelineFilters } from './pipeline-filters'
import { PipelineMetrics } from './pipeline-metrics'
import { moveLeadToStage } from '@/actions/pipeline'
import type { PipelineStage, PipelineMetric } from '@/types/pipeline'
import type { LeadWithRelations, SellerOption } from '@/types/leads'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface PipelineBoardProps {
  stages: PipelineStage[]
  initialLeadsByStage: Record<string, LeadWithRelations[]>
  metrics: PipelineMetric[]
  sellers: SellerOption[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PipelineBoard({
  stages,
  initialLeadsByStage,
  metrics,
  sellers,
}: PipelineBoardProps) {
  const [leadsByStage, setLeadsByStage] =
    useState<Record<string, LeadWithRelations[]>>(initialLeadsByStage)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedLead, setSelectedLead] = useState<LeadWithRelations | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)
  const [, startTransition] = useTransition()

  // Track whether a drag just ended (to prevent click from opening quick view)
  const justDraggedRef = useRef(false)

  // DnD sensors with activation constraints
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor),
  )

  // Find the currently dragged lead for the overlay
  const activeLead = useMemo(() => {
    if (!activeId) return null
    for (const leads of Object.values(leadsByStage)) {
      const found = leads.find((l) => l.id === activeId)
      if (found) return found
    }
    return null
  }, [activeId, leadsByStage])

  // Compute total leads from current state
  const totalLeads = useMemo(
    () => Object.values(leadsByStage).reduce((acc, leads) => acc + leads.length, 0),
    [leadsByStage]
  )

  // Live metrics computed from current client state
  const liveMetrics = useMemo(
    () =>
      metrics.map((m) => ({
        ...m,
        count: leadsByStage[m.stageId]?.length ?? 0,
      })),
    [metrics, leadsByStage]
  )

  // ---------------------------------------------------------------------------
  // DnD handlers
  // ---------------------------------------------------------------------------

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveId(null)

      if (!over || active.id === over.id) return

      const leadId = active.id as string
      const newStageId = over.id as string

      // Find lead and its current stage
      let previousStageId: string | null = null
      let leadSnapshot: LeadWithRelations | null = null

      for (const [stageId, leads] of Object.entries(leadsByStage)) {
        const found = leads.find((l) => l.id === leadId)
        if (found) {
          previousStageId = stageId
          leadSnapshot = found
          break
        }
      }

      if (!leadSnapshot || previousStageId === newStageId) return

      const newStage = stages.find((s) => s.id === newStageId)
      if (!newStage) return

      // Set flag to prevent click from opening quick view after drag
      justDraggedRef.current = true
      setTimeout(() => {
        justDraggedRef.current = false
      }, 200)

      // Optimistic update
      setLeadsByStage((prev) => {
        const next: Record<string, LeadWithRelations[]> = {}
        for (const [stageId, leads] of Object.entries(prev)) {
          next[stageId] = leads.filter((l) => l.id !== leadId)
        }
        next[newStageId] = [
          { ...leadSnapshot!, current_stage_id: newStageId, stage: { id: newStageId, name: newStage.name, color: newStage.color } },
          ...(next[newStageId] ?? []),
        ]
        return next
      })

      // Server action
      startTransition(async () => {
        const result = await moveLeadToStage({
          leadId,
          newStageId,
          previousStageId,
        })

        if (!result.success) {
          // Revert optimistic update
          setLeadsByStage((prev) => {
            const next: Record<string, LeadWithRelations[]> = {}
            for (const [stageId, leads] of Object.entries(prev)) {
              next[stageId] = leads.filter((l) => l.id !== leadId)
            }
            next[previousStageId!] = [leadSnapshot!, ...(next[previousStageId!] ?? [])]
            return next
          })
          toast.error(result.error ?? 'Erro ao mover o lead.')
        } else {
          const destName = stages.find((s) => s.id === newStageId)?.name ?? ''
          toast.success(`Lead movido para "${destName}".`)
        }
      })
    },
    [leadsByStage, stages, startTransition]
  )

  // ---------------------------------------------------------------------------
  // Quick view handler
  // ---------------------------------------------------------------------------

  const handleSelectLead = useCallback((lead: LeadWithRelations) => {
    if (justDraggedRef.current) return
    setSelectedLead(lead)
    setQuickViewOpen(true)
  }, [])

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col gap-4">
      {/* Metrics */}
      <PipelineMetrics metrics={liveMetrics} totalLeads={totalLeads} />

      {/* Filters */}
      <Suspense fallback={<div className="h-9 animate-pulse rounded-md bg-muted" />}>
        <PipelineFilters sellers={sellers} />
      </Suspense>

      {/* Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-6">
          {stages.map((stage) => (
            <PipelineColumn
              key={stage.id}
              stage={stage}
              leads={leadsByStage[stage.id] ?? []}
              onSelectLead={handleSelectLead}
            />
          ))}
        </div>

        {/* Drag overlay — shows ghost card while dragging */}
        <DragOverlay dropAnimation={null}>
          {activeLead ? (
            <PipelineCard
              lead={activeLead}
              onSelect={() => {}}
              isOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Lead Quick View sheet */}
      <LeadQuickView
        lead={selectedLead}
        open={quickViewOpen}
        onOpenChange={(open) => {
          setQuickViewOpen(open)
          if (!open) setSelectedLead(null)
        }}
        sellers={sellers}
      />
    </div>
  )
}
