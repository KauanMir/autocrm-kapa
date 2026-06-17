'use client'

import Link from 'next/link'

export interface FunnelStep {
  label: string
  value: number
  color: string
  href: string
}

interface ConversionFunnelProps {
  steps: FunnelStep[]
}

export function ConversionFunnel({ steps }: ConversionFunnelProps) {
  const max = Math.max(...steps.map((s) => s.value), 1)

  return (
    <div style={{
      background: 'linear-gradient(180deg, var(--lux-surface) 0%, var(--lux-ink-800) 100%)',
      border:      '1px solid var(--lux-line)',
      borderRadius: 16,
      padding:     '24px',
    }}>
      <p style={{
        fontSize:      11,
        fontWeight:     700,
        letterSpacing: '0.10em',
        textTransform: 'uppercase',
        color:         'var(--lux-t-400)',
        fontFamily:    'var(--font-archivo, Archivo, system-ui)',
        marginBottom:   20,
      }}>
        Funil de Conversão
      </p>

      <div style={{ display: 'flex', alignItems: 'stretch', gap: 12 }}>
        {steps.map((step, i) => {
          const pct = Math.max((step.value / max) * 100, 6)
          const isLast = i === steps.length - 1

          return (
            <div key={step.label} style={{
              flex:          1,
              display:       'flex',
              flexDirection: 'column',
              alignItems:    'center',
              gap:            8,
            }}>
              <Link href={step.href} style={{ width: '100%', textDecoration: 'none' }}>
                <div style={{
                  height:         56,
                  position:      'relative',
                  display:       'flex',
                  alignItems:    'center',
                  justifyContent:'center',
                  borderRadius:   8,
                  overflow:      'hidden',
                  background:    `rgba(0,0,0,.25)`,
                  border:        `1px solid var(--lux-border)`,
                }}>
                  {/* Fill bar */}
                  <div style={{
                    position:        'absolute',
                    left:             0,
                    top:              0,
                    bottom:           0,
                    width:           `${pct}%`,
                    background:      `linear-gradient(90deg, ${step.color}33 0%, ${step.color}18 100%)`,
                    borderRight:     `1px solid ${step.color}55`,
                    transition:      'width 0.6s ease-out',
                  }} />
                  {/* Value */}
                  <span style={{
                    position:           'relative',
                    fontSize:            22,
                    fontWeight:          800,
                    color:               step.color,
                    fontFamily:         'var(--font-archivo, Archivo, system-ui)',
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {step.value.toLocaleString('pt-BR')}
                  </span>
                </div>
              </Link>

              <span style={{
                fontSize:      11,
                fontWeight:     600,
                color:         'var(--lux-t-500)',
                fontFamily:    'var(--font-archivo, Archivo, system-ui)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                textAlign:     'center',
              }}>
                {step.label}
              </span>

              {!isLast && (
                <span style={{
                  color:      'var(--lux-t-400)',
                  fontSize:    16,
                  marginTop:  -4,
                  alignSelf:  'flex-start',
                  transform:  'translateX(100%) translateY(-48px)',
                  position:   'relative',
                  left:       '50%',
                }}>
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Arrow row between steps */}
      <div style={{ display: 'flex', marginTop: 4, paddingTop: 4 }}>
        {steps.map((_, i) => {
          const isLast = i === steps.length - 1
          return (
            <div key={i} style={{
              flex:           1,
              display:        'flex',
              justifyContent: 'flex-end',
              alignItems:     'center',
              paddingRight:    isLast ? 0 : 4,
            }}>
              {!isLast && (
                <span style={{ color: 'var(--lux-t-400)', fontSize: 14 }}>→</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
