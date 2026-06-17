'use client'

import { useState, useTransition } from 'react'
import { MoreHorizontal, Plus, Trophy, TrendingDown, Zap, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CreateStageDialog } from './create-stage-dialog'
import { EditStageDialog } from './edit-stage-dialog'
import { setDefaultEntry, setWonStage, setLostStage, deleteStage } from '@/actions/pipeline-settings'
import type { StageWithLeadCount } from '@/queries/pipeline-settings'

interface PipelineTableProps {
  stages: StageWithLeadCount[]
}

export function PipelineTable({ stages }: PipelineTableProps) {
  const [editTarget, setEditTarget] = useState<StageWithLeadCount | null>(null)
  const [isPending, startTransition] = useTransition()

  const nextPosition = stages.length > 0 ? Math.max(...stages.map((s) => s.position)) + 1 : 0

  function handle(action: () => Promise<{ success: boolean; error?: string }>, successMsg: string) {
    startTransition(async () => {
      const result = await action()
      if (result.success) {
        toast.success(successMsg)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Etapas do Pipeline</CardTitle>
            <CardDescription>
              Configure as etapas do funil de vendas da sua empresa.
            </CardDescription>
          </div>
          <CreateStageDialog nextPosition={nextPosition}>
            <Button size="sm" className="gap-2">
              <Plus className="size-4" />
              Nova etapa
            </Button>
          </CreateStageDialog>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">Cor</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead className="w-20">Posição</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead className="w-20 text-right">Leads</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    Nenhuma etapa configurada.
                  </TableCell>
                </TableRow>
              )}
              {stages.map((stage) => (
                <TableRow key={stage.id}>
                  <TableCell>
                    <div
                      className="size-5 rounded-full border"
                      style={{ backgroundColor: stage.color ?? 'transparent' }}
                    />
                  </TableCell>

                  <TableCell>
                    <div>
                      <p className="font-medium">{stage.name}</p>
                      {stage.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{stage.description}</p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm tabular-nums">{stage.position}</span>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {stage.is_default_entry && (
                        <Badge variant="secondary" className="gap-1 text-xs">
                          <Zap className="size-3" />
                          Padrão
                        </Badge>
                      )}
                      {stage.is_won && (
                        <Badge variant="success" className="gap-1 text-xs">
                          <Trophy className="size-3" />
                          Ganho
                        </Badge>
                      )}
                      {stage.is_lost && (
                        <Badge variant="destructive" className="gap-1 text-xs">
                          <TrendingDown className="size-3" />
                          Perda
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <span className="text-sm tabular-nums text-muted-foreground">
                      {stage.lead_count}
                    </span>
                  </TableCell>

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={isPending}>
                          <MoreHorizontal className="size-4" />
                          <span className="sr-only">Ações</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditTarget(stage)}>
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {!stage.is_default_entry && (
                          <DropdownMenuItem
                            onClick={() =>
                              handle(() => setDefaultEntry(stage.id), 'Etapa padrão definida.')
                            }
                          >
                            Definir como Padrão
                          </DropdownMenuItem>
                        )}
                        {!stage.is_won && (
                          <DropdownMenuItem
                            onClick={() =>
                              handle(() => setWonStage(stage.id), 'Etapa de ganho definida.')
                            }
                          >
                            Definir como Ganho
                          </DropdownMenuItem>
                        )}
                        {!stage.is_lost && (
                          <DropdownMenuItem
                            onClick={() =>
                              handle(() => setLostStage(stage.id), 'Etapa de perda definida.')
                            }
                          >
                            Definir como Perda
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() =>
                            handle(
                              () => deleteStage(stage.id),
                              'Etapa excluída.'
                            )
                          }
                        >
                          <Trash2 className="mr-2 size-3.5" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editTarget && (
        <EditStageDialog
          stage={editTarget}
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
        />
      )}
    </>
  )
}
