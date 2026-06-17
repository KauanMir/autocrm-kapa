import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// ---------------------------------------------------------------------------
// cn() — merge Tailwind classes with conflict resolution
// ---------------------------------------------------------------------------

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---------------------------------------------------------------------------
// Supabase error code → user-friendly Portuguese message
// ---------------------------------------------------------------------------

export function mapSupabaseError(code?: string): string {
  const map: Record<string, string> = {
    '23505': 'Este registro já existe.',
    '23503': 'Referência inválida.',
    '42501': 'Você não tem permissão para esta ação.',
    PGRST116: 'Nenhum resultado encontrado.',
    PGRST301: 'Você não tem permissão para esta ação.',
  }
  return map[code ?? ''] ?? 'Ocorreu um erro inesperado. Tente novamente.'
}

// ---------------------------------------------------------------------------
// Format currency (BRL)
// ---------------------------------------------------------------------------

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// ---------------------------------------------------------------------------
// Format date (DD/MM/YYYY)
// ---------------------------------------------------------------------------

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(dateStr))
}

// ---------------------------------------------------------------------------
// Format date + time (DD/MM/YYYY HH:mm)
// ---------------------------------------------------------------------------

export function formatDateTime(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr))
}

// ---------------------------------------------------------------------------
// Relative time label ("há 2 dias", "Hoje")
// ---------------------------------------------------------------------------

export function relativeTime(dateStr: string): string {
  const now = new Date()
  const date = new Date(dateStr)
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMinutes = Math.floor(diffMs / (1000 * 60))

  if (diffMinutes < 1) return 'Agora mesmo'
  if (diffMinutes < 60) return `há ${diffMinutes} min`
  if (diffHours < 24) return `há ${diffHours}h`
  if (diffDays === 1) return 'Ontem'
  if (diffDays < 7) return `há ${diffDays} dias`
  return formatDate(dateStr)
}

// ---------------------------------------------------------------------------
// Generate initials from full name (for Avatar)
// ---------------------------------------------------------------------------

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

// ---------------------------------------------------------------------------
// Task due-date helpers
// ---------------------------------------------------------------------------

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0]
}

export function formatTaskDueDate(
  dueDate: string | null,
  dueTime: string | null
): string {
  if (!dueDate) return 'Sem prazo'

  const today = getTodayDateString()
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  let dateLabel: string
  if (dueDate === today) {
    dateLabel = 'Hoje'
  } else if (dueDate === tomorrow) {
    dateLabel = 'Amanhã'
  } else {
    const [year, month, day] = dueDate.split('-')
    dateLabel = `${day}/${month}/${year}`
  }

  if (!dueTime) return dateLabel
  const [h, m] = dueTime.split(':')
  return `${dateLabel} às ${h}:${m}`
}

export function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate) return false
  if (status === 'concluida' || status === 'cancelada') return false
  return dueDate < getTodayDateString()
}

export function isDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false
  return dueDate === getTodayDateString()
}

// ---------------------------------------------------------------------------
// Visit datetime helpers
// ---------------------------------------------------------------------------

export function getVisitDateParts(scheduledAt: string): { date: string; time: string } {
  const d = new Date(scheduledAt)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return { date: `${year}-${month}-${day}`, time: `${hours}:${minutes}` }
}

export function isVisitToday(scheduledAt: string): boolean {
  const d = new Date(scheduledAt)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

export function isVisitPast(scheduledAt: string): boolean {
  return new Date(scheduledAt) < new Date()
}

// ---------------------------------------------------------------------------
// Slugify a string
// ---------------------------------------------------------------------------

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// ---------------------------------------------------------------------------
// Escape LIKE wildcards — prevents % and _ from acting as wildcards in ilike
// ---------------------------------------------------------------------------

export function escapeLikeWildcards(value: string): string {
  return value.replace(/%/g, '\\%').replace(/_/g, '\\_')
}
