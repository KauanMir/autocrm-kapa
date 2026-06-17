import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { KanbanSquare } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getPipelineBoardData } from '@/queries/pipeline'
import { getCompanySellers } from '@/queries/leads'
import { PipelineBoard } from '@/components/pipeline/pipeline-board'
import { EmptyState } from '@/components/shared/empty-state'
import { PlatformAdminScreen } from '@/components/shared/platform-admin-screen'
import { ROUTES } from '@/constants/routes'
import type { LeadOrigin } from '@/types/leads'

export const metadata: Metadata = { title: 'Pipeline' }

// ---------------------------------------------------------------------------
// Search params type
// ---------------------------------------------------------------------------

interface PipelineSearchParams {
  q?: string
  assigned_to?: string
  origin?: string
  urgency?: string
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function PipelinePage({
  searchParams,
}: {
  searchParams: Promise<PipelineSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const role = (user.app_metadata?.role as string) ?? 'seller'
  if (role === 'super_admin') {
    return <PlatformAdminScreen moduleName="Pipeline" />
  }

  const companyId = user.app_metadata?.company_id as string | undefined
  if (!companyId) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Pipeline</h1>
        <EmptyState
          title="Empresa não configurada"
          description="Seu usuário não está associado a uma empresa."
        />
      </div>
    )
  }

  const [boardData, sellers] = await Promise.all([
    getPipelineBoardData({
      companyId,
      q: params.q,
      assignedTo: params.assigned_to,
      origin: params.origin as LeadOrigin | undefined,
      urgency: params.urgency,
    }),
    getCompanySellers(companyId),
  ])

  // No pipeline stages configured yet
  if (boardData.stages.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Pipeline</h1>
        <EmptyState
          icon={<KanbanSquare className="h-6 w-6" />}
          title="Nenhuma etapa configurada"
          description="Configure as etapas do pipeline nas configurações da empresa."
          action={{ label: 'Ir para configurações', href: ROUTES.SETTINGS_PIPELINE }}
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Pipeline</h1>
          <p className="text-sm" style={{ color: 'var(--lux-t-400)' }}>
            {boardData.stages.length} etapa{boardData.stages.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Board — Client Component handles DnD + Quick View + Filters */}
      <PipelineBoard
        stages={boardData.stages}
        initialLeadsByStage={boardData.leadsByStage}
        metrics={boardData.metrics}
        sellers={sellers}
      />
    </div>
  )
}
