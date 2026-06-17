'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'

const SEARCH_TARGETS = [
  { label: 'Leads', href: '/leads', key: 'q' },
  { label: 'Negociações', href: '/negotiations', key: 'q' },
  { label: 'Visitas', href: '/visits', key: 'q' },
  { label: 'Tarefas', href: '/tasks', key: 'q' },
  { label: 'Vendas', href: '/sales', key: 'q' },
]

export function SearchBar() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 10)
    } else {
      setQuery('')
      setSelected(0)
    }
  }, [open])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, SEARCH_TARGETS.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter')     { e.preventDefault(); go(selected) }
  }

  function go(idx: number) {
    const t = SEARCH_TARGETS[idx]
    if (!t) return
    const url = query.trim() ? `${t.href}?${t.key}=${encodeURIComponent(query.trim())}` : t.href
    router.push(url)
    setOpen(false)
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors"
        style={{
          background: 'rgba(255,255,255,.04)',
          borderColor: 'var(--lux-border)',
          color: 'var(--lux-t-400)',
        }}
        aria-label="Buscar (Ctrl+K)"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Buscar</span>
        <span
          className="hidden rounded px-1 text-[10px] font-bold sm:inline"
          style={{ background: 'rgba(255,255,255,.06)', color: 'var(--lux-t-400)' }}
        >
          ⌘K
        </span>
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
          style={{ background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === overlayRef.current) setOpen(false) }}
        >
          <div
            className="w-full max-w-lg rounded-2xl border shadow-2xl"
            style={{ background: 'var(--lux-surface)', borderColor: 'var(--lux-border)' }}
          >
            {/* Input row */}
            <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--lux-border)' }}>
              <Search className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--lux-t-400)' }} />
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setSelected(0) }}
                onKeyDown={handleKeyDown}
                placeholder="Buscar em todo o sistema..."
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: 'var(--lux-t-900)' }}
              />
              {query && (
                <button onClick={() => setQuery('')} style={{ color: 'var(--lux-t-400)' }}>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Target list */}
            <div className="py-1">
              <p className="px-4 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--lux-t-400)' }}>
                {query ? `Buscar "${query}" em:` : 'Ir para:'}
              </p>
              {SEARCH_TARGETS.map((t, i) => (
                <button
                  key={t.href}
                  onClick={() => go(i)}
                  onMouseEnter={() => setSelected(i)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors"
                  style={{
                    background: selected === i ? 'rgba(212,175,55,.10)' : 'transparent',
                    color: selected === i ? 'var(--lux-t-900)' : 'var(--lux-t-600)',
                  }}
                >
                  <Search className="h-3.5 w-3.5 flex-shrink-0" style={{ color: selected === i ? 'var(--lux-gold-soft)' : 'var(--lux-t-400)' }} />
                  <span>
                    {query ? (
                      <>
                        <span style={{ color: 'var(--lux-t-400)' }}>{t.label} — </span>
                        <span className="font-semibold">{query}</span>
                      </>
                    ) : (
                      t.label
                    )}
                  </span>
                  {selected === i && (
                    <span className="ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold" style={{ background: 'rgba(212,175,55,.14)', color: 'var(--lux-gold-soft)' }}>
                      Enter
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="border-t px-4 py-2 text-[11px]" style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-t-400)' }}>
              ↑↓ navegar · Enter buscar · Esc fechar
            </div>
          </div>
        </div>
      )}
    </>
  )
}
