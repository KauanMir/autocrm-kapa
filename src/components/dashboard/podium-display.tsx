'use client'

import { Trophy } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import type { SellerRankingRow } from '@/types/dashboard'

interface PodiumDisplayProps {
  sellers: SellerRankingRow[]
}

const RING_COLORS = [
  'var(--lux-gold)',    // 1st
  '#A8A9AD',           // 2nd — silver
  '#CD7F32',           // 3rd — bronze
]

const POSITION_LABELS = ['1º', '2º', '3º']

// Visual order: left=2nd, center=1st, right=3rd
const DISPLAY_ORDER = [1, 0, 2]
const PLINTH_HEIGHTS = [96, 148, 68]
const AVATAR_SIZES   = [58, 74, 58]
const ANIM_DELAYS    = ['0.12s', '0s', '0.24s']

export function PodiumDisplay({ sellers }: PodiumDisplayProps) {
  if (sellers.length === 0) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 320,
        background: 'linear-gradient(180deg, var(--lux-surface) 0%, var(--lux-ink-800) 100%)',
        border: '1px solid var(--lux-line)',
        borderRadius: 16,
        color: 'var(--lux-t-500)',
        fontSize: 14,
        fontFamily: 'var(--font-archivo, Archivo, system-ui)',
      }}>
        Nenhum vendedor no ranking ainda.
      </div>
    )
  }

  return (
    <div style={{
      background: 'linear-gradient(180deg, var(--lux-surface) 0%, var(--lux-ink-800) 100%)',
      border: '1px solid var(--lux-line)',
      borderRadius: 16,
      padding: '24px 24px 0',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Ambient spotlight glow */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(212,175,55,.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28, position: 'relative' }}>
        <Trophy style={{ width: 15, height: 15, color: 'var(--lux-gold)' }} />
        <span style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.10em',
          textTransform: 'uppercase',
          color: 'var(--lux-t-400)',
          fontFamily: 'var(--font-archivo, Archivo, system-ui)',
        }}>
          Ranking do Mês
        </span>
      </div>

      {/* Podium columns */}
      <div style={{
        display: 'flex',
        gap: 12,
        alignItems: 'flex-end',
        justifyContent: 'center',
        position: 'relative',
      }}>
        {DISPLAY_ORDER.map((rankIdx, visualIdx) => {
          const seller = sellers[rankIdx]
          if (!seller) return null

          const ringColor    = RING_COLORS[rankIdx] ?? 'var(--lux-t-500)'
          const plinthH      = PLINTH_HEIGHTS[visualIdx]
          const avatarSize   = AVATAR_SIZES[visualIdx]
          const delay        = ANIM_DELAYS[visualIdx]
          const isFirst      = rankIdx === 0
          const colWidth     = isFirst ? 210 : 160

          return (
            <div key={seller.id} style={{
              width: colWidth,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: `kapa-rise-up 0.7s ${delay} both cubic-bezier(.2,.7,.2,1)`,
            }}>
              {/* Crown for 1st */}
              {isFirst && (
                <div style={{
                  fontSize: 20,
                  animation: 'kapa-float-y 3s ease-in-out infinite',
                  marginBottom: 4,
                  filter: 'drop-shadow(0 0 8px rgba(212,175,55,.55))',
                }}>
                  👑
                </div>
              )}

              {/* Avatar */}
              <div style={{
                width:         avatarSize,
                height:        avatarSize,
                borderRadius:  '50%',
                border:        `2.5px solid ${ringColor}`,
                boxShadow:     isFirst
                  ? `0 0 28px rgba(212,175,55,.40), 0 0 56px rgba(212,175,55,.18)`
                  : `0 0 10px rgba(0,0,0,.5)`,
                background:    `linear-gradient(135deg, var(--lux-surface-2), var(--lux-surface-3))`,
                display:       'flex',
                alignItems:    'center',
                justifyContent:'center',
                fontFamily:    'var(--font-archivo, Archivo, system-ui)',
                fontWeight:     800,
                fontSize:       isFirst ? 24 : 18,
                color:          ringColor,
                flexShrink:     0,
                marginBottom:   10,
              }}>
                {getInitials(seller.fullName)}
              </div>

              {/* Position label */}
              <div style={{
                fontSize:       10,
                fontWeight:     700,
                letterSpacing: '0.08em',
                color:          ringColor,
                marginBottom:   2,
                fontFamily:    'var(--font-archivo, Archivo, system-ui)',
                textTransform: 'uppercase',
              }}>
                {POSITION_LABELS[rankIdx]}
              </div>

              {/* Name */}
              <div style={{
                fontSize:     isFirst ? 14 : 12,
                fontWeight:   700,
                color:        'var(--lux-txt-hi)',
                textAlign:    'center',
                marginBottom:  8,
                fontFamily:   'var(--font-archivo, Archivo, system-ui)',
                maxWidth:     '100%',
                overflow:     'hidden',
                textOverflow: 'ellipsis',
                whiteSpace:   'nowrap',
                padding:      '0 4px',
              }}>
                {seller.fullName}
              </div>

              {/* Mini stats */}
              <div style={{
                display:        'flex',
                gap:             isFirst ? 14 : 10,
                marginBottom:    14,
                justifyContent: 'center',
              }}>
                <MiniStat label="Leads"   value={seller.leadsCount}        />
                <MiniStat label="Visitas" value={seller.visitsDone}         />
                {isFirst && <MiniStat label="Neg." value={seller.openNegotiations} />}
              </div>

              {/* Plinth */}
              <div style={{
                width:        '100%',
                height:        plinthH,
                background:    isFirst
                  ? 'linear-gradient(180deg, rgba(212,175,55,.22) 0%, rgba(212,175,55,.06) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,.055) 0%, rgba(255,255,255,.015) 100%)',
                border:       `1px solid ${isFirst ? 'rgba(212,175,55,.28)' : 'var(--lux-line)'}`,
                borderBottom: 'none',
                borderRadius: '8px 8px 0 0',
                display:      'flex',
                alignItems:   'flex-start',
                justifyContent:'center',
                paddingTop:    12,
                flexShrink:    0,
              }}>
                <span style={{
                  fontSize:   38,
                  fontWeight:  900,
                  fontFamily: 'var(--font-archivo, Archivo, system-ui)',
                  color:       isFirst
                    ? 'rgba(212,175,55,.22)'
                    : 'rgba(255,255,255,.05)',
                  lineHeight: 1,
                  userSelect: 'none',
                }}>
                  {rankIdx + 1}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontSize:           14,
        fontWeight:         700,
        color:             'var(--lux-txt-hi)',
        fontFamily:        'var(--font-archivo, Archivo, system-ui)',
        fontVariantNumeric:'tabular-nums',
        lineHeight:         1,
      }}>
        {value}
      </div>
      <div style={{
        fontSize:   10,
        color:     'var(--lux-t-500)',
        marginTop:  2,
        fontFamily:'var(--font-archivo, Archivo, system-ui)',
      }}>
        {label}
      </div>
    </div>
  )
}
