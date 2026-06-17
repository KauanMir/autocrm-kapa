import { MessageSquare } from 'lucide-react'
import { ProposalCard } from './proposal-card'
import type { ProposalWithRelations } from '@/types/negotiations'

interface ProposalHistoryProps {
  proposals: ProposalWithRelations[]
}

export function ProposalHistory({ proposals }: ProposalHistoryProps) {
  if (proposals.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
        <MessageSquare className="h-8 w-8" />
        <p className="text-sm">Nenhuma proposta registrada ainda.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} />
      ))}
    </div>
  )
}
