'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Phone, Flame, Clock, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LeadOriginBadge } from '@/components/leads/lead-origin-badge'
import { cn, getInitials, relativeTime } from '@/lib/utils'
import type { LeadWithRelations } from '@/types/leads'

// ---------------------------------------------------------------------------
// Urgency / Temperature indicator
// ---------------------------------------------------------------------------

const URGENCY_CONFIG = {
  alta: { label: 'Alta', dotClass: 'bg-red-500', textClass: 'text-red-600' },
  media: { label: 'Média', dotClass: 'bg-amber-500', textClass: 'text-amber-600' },
  baixa: { label: 'Baixa', dotClass: 'bg-green-500', textClass: 'text-green-600' },
}

// ---------------------------------------------------------------------------
// PipelineCard
// ---------------------------------------------------------------------------

interface PipelineCardProps {
  lead: LeadWithRelations
  onSelect: (lead: LeadWithRelations) => void
  isOverlay?: boolean
}

export function PipelineCard({ lead, onSelect, isOverlay = false }: PipelineCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { lead },
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  const urgencyConfig = lead.urgency ? URGENCY_CONFIG[lead.urgency] : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg border bg-card p-3 text-sm shadow-sm transition-all select-none',
        isDragging && !isOverlay && 'opacity-40 ring-2 ring-primary/50',
        isOverlay && 'rotate-2 shadow-xl opacity-95',
        !isDragging && !isOverlay && 'hover:shadow-md hover:border-primary/30'
      )}
    >
      {/* Drag handle — invisible full overlay when not dragging */}
      <div
        {...listeners}
        {...attributes}
        className="absolute inset-0 z-10 cursor-grab rounded-lg active:cursor-grabbing"
        aria-label="Arrastar card"
      />

      {/* Clickable content layer — above drag handle via z-index trick */}
      <div
        className="relative z-20 pointer-events-none"
        onClick={(e) => {
          e.stopPropagation()
          onSelect(lead)
        }}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-1.5 pointer-events-auto">
          <p className="font-medium leading-tight truncate flex-1">{lead.name}</p>
          {urgencyConfig && (
            <div className={cn('flex items-center gap-1 flex-shrink-0', urgencyConfig.textClass)}>
              <Flame className="h-3.5 w-3.5" />
              <span className="text-xs font-medium hidden sm:inline">{urgencyConfig.label}</span>
            </div>
          )}
        </div>

        {/* Phone */}
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground pointer-events-auto">
          <Phone className="h-3 w-3 flex-shrink-0" />
          <span>{lead.phone}</span>
        </div>

        {/* Origin + Responsible */}
        <div className="mt-2 flex items-center justify-between gap-2">
          {lead.origin && (
            <div className="pointer-events-auto">
              <LeadOriginBadge origin={lead.origin} />
            </div>
          )}

          {lead.assigned_profile ? (
            <div className="flex items-center gap-1.5 ml-auto flex-shrink-0 pointer-events-auto">
              <Avatar className="h-5 w-5">
                <AvatarImage src={lead.assigned_profile.avatar_url ?? undefined} />
                <AvatarFallback className="text-[9px]">
                  {getInitials(lead.assigned_profile.full_name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate max-w-[80px]">
                {lead.assigned_profile.full_name.split(' ')[0]}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 ml-auto text-xs text-muted-foreground/60 pointer-events-auto">
              <User className="h-3.5 w-3.5" />
            </div>
          )}
        </div>

        {/* Last activity */}
        {lead.last_activity_at && (
          <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground/70 pointer-events-auto">
            <Clock className="h-3 w-3" />
            <span>{relativeTime(lead.last_activity_at)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
