import Link from 'next/link'
import {
  UserPlus,
  CalendarPlus,
  KanbanSquare,
  CheckSquare,
  BarChart3,
  Trophy,
} from 'lucide-react'

interface Action {
  label:       string
  description: string
  href:        string
  icon:        React.ComponentType<{ style?: React.CSSProperties }>
  accent:      string
  bgRgba:      string
  borderRgba:  string
}

const ACTIONS: Action[] = [
  {
    label:      'Novo Cliente',
    description:'Cadastrar lead',
    href:       '/leads/new',
    icon:        UserPlus,
    accent:     'var(--lux-gold)',
    bgRgba:     'rgba(212,175,55,.13)',
    borderRgba: 'rgba(212,175,55,.28)',
  },
  {
    label:      'Agendar Visita',
    description:'Criar agendamento',
    href:       '/visits',
    icon:        CalendarPlus,
    accent:     'var(--lux-ferrari-soft)',
    bgRgba:     'rgba(226,55,68,.13)',
    borderRgba: 'rgba(226,55,68,.28)',
  },
  {
    label:      'Pipeline',
    description:'Ver kanban',
    href:       '/pipeline',
    icon:        KanbanSquare,
    accent:     'var(--lux-amber)',
    bgRgba:     'rgba(255,163,31,.13)',
    borderRgba: 'rgba(255,163,31,.28)',
  },
  {
    label:      'Tarefas',
    description:'Minhas tarefas',
    href:       '/tasks',
    icon:        CheckSquare,
    accent:     'var(--lux-success)',
    bgRgba:     'rgba(29,185,84,.13)',
    borderRgba: 'rgba(29,185,84,.28)',
  },
  {
    label:      'Relatórios',
    description:'Ver resultados',
    href:       '/reports',
    icon:        BarChart3,
    accent:     'var(--lux-gold-soft)',
    bgRgba:     'rgba(232,206,114,.13)',
    borderRgba: 'rgba(232,206,114,.28)',
  },
  {
    label:      'Ranking',
    description:'Posição atual',
    href:       '/reports/sellers',
    icon:        Trophy,
    accent:     'var(--lux-gold)',
    bgRgba:     'rgba(212,175,55,.13)',
    borderRgba: 'rgba(212,175,55,.28)',
  },
]

export function QuickActions() {
  return (
    <div>
      <p style={{
        fontSize:      11,
        fontWeight:     700,
        letterSpacing: '0.10em',
        textTransform: 'uppercase',
        color:         'var(--lux-t-400)',
        fontFamily:    'var(--font-archivo, Archivo, system-ui)',
        marginBottom:   16,
      }}>
        Ações Rápidas
      </p>

      <div style={{
        display:             'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))',
        gap:                  12,
      }}>
        {ACTIONS.map((action) => {
          const Icon = action.icon
          return (
            <Link key={action.href} href={action.href} style={{ textDecoration: 'none' }}>
              <div style={{
                background:   'linear-gradient(180deg, var(--lux-surface) 0%, var(--lux-card) 100%)',
                border:       '1px solid var(--lux-line)',
                borderRadius:  12,
                padding:      '16px 14px',
                display:      'flex',
                flexDirection:'column',
                gap:           10,
                cursor:       'pointer',
                transition:   'border-color 0.15s, transform 0.12s',
                height:       '100%',
              }}>
                <div style={{
                  width:          36,
                  height:         36,
                  borderRadius:    8,
                  background:      action.bgRgba,
                  border:         `1px solid ${action.borderRgba}`,
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:      0,
                }}>
                  <Icon style={{ width: 18, height: 18, color: action.accent }} />
                </div>
                <div>
                  <p style={{
                    fontSize:   13,
                    fontWeight:  700,
                    color:     'var(--lux-txt-hi)',
                    fontFamily:'var(--font-archivo, Archivo, system-ui)',
                    marginBottom: 2,
                  }}>
                    {action.label}
                  </p>
                  <p style={{
                    fontSize:   11,
                    color:     'var(--lux-t-500)',
                    fontFamily:'var(--font-archivo, Archivo, system-ui)',
                  }}>
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
