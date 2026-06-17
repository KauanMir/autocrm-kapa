'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { MoveLeadSchema } from '@/lib/validations/pipeline'
import { mapSupabaseError } from '@/lib/utils'
import { ROUTES } from '@/constants/routes'
import type { ActionResult } from '@/types'
import { getLeadActivitiesForQuickView } from '@/queries/pipeline'
import type { LeadActivity } from '@/types/leads'

// ---------------------------------------------------------------------------
// moveLeadToStage — core pipeline action
// ---------------------------------------------------------------------------

export async function moveLeadToStage(
  rawData: z.infer<typeof MoveLeadSchema>
): Promise<ActionResult> {
  const validated = MoveLeadSchema.safeParse(rawData)
  if (!validated.success) {
    return { success: false, error: 'Dados inválidos.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Sessão expirada.' }

  const companyId = user.app_metadata?.company_id as string
  const userId = user.id
  const { leadId, newStageId, previousStageId } = validated.data

  // Fetch the target stage to check business rules
  const { data: newStage } = await supabase
    .from('pipeline_stages')
    .select('id, name, is_won, is_lost, requires_negotiation')
    .eq('id', newStageId)
    .single()

  if (!newStage) {
    return { success: false, error: 'Etapa de destino não encontrada.' }
  }

  // Fetch previous stage name for audit
  let previousStageName: string | null = null
  if (previousStageId) {
    const { data: prevStage } = await supabase
      .from('pipeline_stages')
      .select('name')
      .eq('id', previousStageId)
      .single()
    previousStageName = prevStage?.name ?? null
  }

  // Determine status update based on stage flags
  const statusUpdate: Record<string, string | null> = {}
  if (newStage.is_won) {
    statusUpdate.status = 'convertido'
    statusUpdate.converted_at = new Date().toISOString()
  } else if (newStage.is_lost) {
    statusUpdate.status = 'perdido'
    statusUpdate.lost_at = new Date().toISOString()
  }

  // Update the lead's stage
  const { error: updateError } = await supabase
    .from('leads')
    .update({
      current_stage_id: newStageId,
      last_activity_at: new Date().toISOString(),
      last_activity_type: 'stage_changed',
      ...statusUpdate,
    })
    .eq('id', leadId)
    .eq('company_id', companyId)
    .is('deleted_at', null)

  if (updateError) {
    return { success: false, error: mapSupabaseError(updateError.code) }
  }

  // Log stage change to lead_activities (timeline)
  await supabase.from('lead_activities').insert({
    lead_id: leadId,
    company_id: companyId,
    user_id: userId,
    type: 'stage_changed',
    title: 'Etapa alterada no pipeline',
    metadata: {
      from_stage_id: previousStageId,
      from_stage_name: previousStageName,
      to_stage_id: newStageId,
      to_stage_name: newStage.name,
    },
  })

  revalidatePath(ROUTES.PIPELINE)
  revalidatePath(`/leads/${leadId}`)
  return { success: true, data: undefined }
}

// ---------------------------------------------------------------------------
// fetchActivitiesForQuickView — server action wrapper for client-side fetching
// ---------------------------------------------------------------------------

export async function fetchActivitiesForQuickView(
  leadId: string
): Promise<LeadActivity[]> {
  const activities = await getLeadActivitiesForQuickView(leadId)
  return activities as unknown as LeadActivity[]
}
