'use client'

import type { SellerRankingRow } from '@/types/dashboard'

interface CompTickerProps {
  sellers: SellerRankingRow[]
}

export function CompTicker({ sellers }: CompTickerProps) {
  const leader = sellers[0]
  const second = sellers[1]

  const messages = [
    leader
      ? `🏆 LÍDER ATUAL: ${leader.fullName}  ·  ${leader.leadsCount} leads  ·  ${leader.visitsDone} visitas  ·  ${leader.openNegotiations} negociações`
      : '🏆 Ranking sendo calculado...',
    '🔴 AO VIVO  ·  Competição em andamento  ·  Resultados atualizados agora',
    second
      ? `🥈 2º LUGAR: ${second.fullName}  ·  Gap de ${(leader?.leadsCount ?? 0) - second.leadsCount} leads para o topo`
      : '⚡ Dispute cada ponto  ·  A semana está aberta',
    '⚡ Cada ligação conta  ·  Cada visita é uma oportunidade de venda',
    leader
      ? `🎯 META: supere ${leader.fullName} esta semana`
      : '🎯 Defina sua meta e bora vender',
    '🏁 A disputa começa agora  ·  Quem vai liderar este mês?',
  ].filter(Boolean) as string[]

  const doubled = [...messages, ...messages]

  return (
    <div style={{
      height: 42,
      overflow: 'hidden',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      background: 'var(--lux-surface)',
      borderBottom: '1px solid var(--lux-line)',
      borderTop: '1px solid var(--lux-line)',
      flexShrink: 0,
    }}>
      {/* Left — LIVE badge */}
      <div style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 110,
        zIndex: 2,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 16,
        gap: 6,
        background: 'linear-gradient(90deg, var(--lux-surface) 75%, transparent 100%)',
      }}>
        <span className="lux-live-dot" />
        <span style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: 'var(--lux-ferrari-soft)',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-archivo, Archivo, system-ui)',
        }}>
          AO VIVO
        </span>
      </div>

      {/* Right fade */}
      <div style={{
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: 60,
        zIndex: 2,
        background: 'linear-gradient(270deg, var(--lux-surface) 60%, transparent 100%)',
      }} />

      {/* Scrolling messages */}
      <div style={{
        display: 'flex',
        animation: 'kapa-ticker-scroll 44s linear infinite',
        whiteSpace: 'nowrap',
        paddingLeft: 120,
      }}>
        {doubled.map((msg, i) => (
          <span key={i} style={{
            paddingRight: 72,
            fontSize: 12,
            color: i % 2 === 0 ? 'var(--lux-t-700)' : 'var(--lux-gold-soft)',
            fontFamily: 'var(--font-archivo, Archivo, system-ui)',
            fontWeight: i % 2 === 0 ? 500 : 600,
          }}>
            {msg}
            <span style={{ color: 'var(--lux-border)', marginLeft: 36 }}>◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}
