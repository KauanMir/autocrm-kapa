'use client'

import { useDroppable } from '@dnd-kit/core'

import { cn } from '@/lib/utils'
import { PipelineCard } from './pipeline-card'
import type { PipelineStage } from '@/types/pipeline'
import type { LeadWithRelations } from '@/types/leads'

interface PipelineColumnProps {
  stage: PipelineStage
  leads: LeadWithRelations[]
  onSelectLead: (lead: LeadWithRelations) => void
}

export function PipelineColumn({ stage, leads, onSelectLead }: PipelineColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: stage.id })

  const accentColor = stage.color ?? '#94A3B8'

  return (
    <div className="flex w-72 flex-shrink-0 flex-col rounded-xl border bg-muted/40">
      {/* Column header */}
      <div
        className="flex items-center justify-between rounded-t-xl border-b px-3 py-2.5"
        style={{ borderTopColor: accentColor, borderTopWidth: 3 }}
      >
        <div className="flex items-center gap-2">
          <div
            className="h-2.5 w-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <h3 className="text-sm font-semibold truncate">{stage.name}</h3>
        </div>
        <span
          className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold"
          style={{
            backgroundColor: `${accentColor}20`,
            color: accentColor,
          }}
        >
          {leads.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex flex-1 flex-col gap-2 overflow-y-auto p-2 transition-colors',
          'min-h-[120px] max-h-[calc(100vh-320px)]',
          isOver && 'bg-primary/5 ring-2 ring-inset ring-primary/20'
        )}
      >
        {leads.map((lead) => (
          <PipelineCard
            key={lead.id}
            lead={lead}
            onSelect={onSelectLead}
          />
        ))}

        {leads.length === 0 && !isOver && (
          <div className="flex flex-1 items-center justify-center py-8 text-center">
            <p className="text-xs text-muted-foreground/60">
              Arraste um lead para cá
            </p>
          </div>
        )}

        {isOver && (
          <div className="rounded-lg border-2 border-dashed border-primary/40 bg-primary/5 py-8 text-center">
            <p className="text-xs text-primary/70">Soltar aqui</p>
          </div>
        )}
      </div>
    </div>
  )
}
