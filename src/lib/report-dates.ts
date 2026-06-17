import type { ReportFilters, DateRangePreset } from '@/types/reports'

// ---------------------------------------------------------------------------
// Convert 'YYYY-MM-DD' strings to ISO timestamp boundaries
// ---------------------------------------------------------------------------

export function filtersToTimestamps(filters: ReportFilters) {
  const start = new Date(filters.date_from + 'T00:00:00')
  const end = new Date(filters.date_to + 'T23:59:59.999')
  return { start: start.toISOString(), end: end.toISOString() }
}

// ---------------------------------------------------------------------------
// Preset → { date_from, date_to } in 'YYYY-MM-DD'
// ---------------------------------------------------------------------------

function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function presetToDateRange(preset: DateRangePreset): {
  date_from: string
  date_to: string
} {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  switch (preset) {
    case 'today':
      return { date_from: toDateStr(today), date_to: toDateStr(today) }

    case 'yesterday': {
      const y = new Date(today)
      y.setDate(today.getDate() - 1)
      return { date_from: toDateStr(y), date_to: toDateStr(y) }
    }

    case '7d': {
      const d = new Date(today)
      d.setDate(today.getDate() - 6)
      return { date_from: toDateStr(d), date_to: toDateStr(today) }
    }

    case '30d': {
      const d = new Date(today)
      d.setDate(today.getDate() - 29)
      return { date_from: toDateStr(d), date_to: toDateStr(today) }
    }

    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1)
      return { date_from: toDateStr(start), date_to: toDateStr(today) }
    }

    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const end = new Date(now.getFullYear(), now.getMonth(), 0)
      return { date_from: toDateStr(start), date_to: toDateStr(end) }
    }

    default:
      return { date_from: toDateStr(today), date_to: toDateStr(today) }
  }
}

// ---------------------------------------------------------------------------
// Default filters: last 30 days
// ---------------------------------------------------------------------------

export function defaultFilters(): ReportFilters {
  return presetToDateRange('30d')
}

// ---------------------------------------------------------------------------
// Generate an array of 'YYYY-MM-DD' strings between two dates (inclusive)
// ---------------------------------------------------------------------------

export function dateRange(from: string, to: string): string[] {
  const dates: string[] = []
  const cursor = new Date(from + 'T12:00:00')
  const end = new Date(to + 'T12:00:00')

  while (cursor <= end) {
    dates.push(cursor.toISOString().split('T')[0])
    cursor.setDate(cursor.getDate() + 1)
  }

  return dates
}

// ---------------------------------------------------------------------------
// Group an array of ISO timestamps by day → map { 'YYYY-MM-DD': count }
// ---------------------------------------------------------------------------

export function groupByDay(timestamps: string[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const ts of timestamps) {
    const day = ts.split('T')[0]
    map[day] = (map[day] ?? 0) + 1
  }
  return map
}

// ---------------------------------------------------------------------------
// Format a day string for chart display
// ---------------------------------------------------------------------------

export function formatChartDay(day: string): string {
  const [, month, date] = day.split('-')
  return `${date}/${month}`
}

// ---------------------------------------------------------------------------
// Compute percentage safely (0 when denominator is 0)
// ---------------------------------------------------------------------------

export function pct(numerator: number, denominator: number): number {
  if (denominator === 0) return 0
  return Math.round((numerator / denominator) * 100)
}
