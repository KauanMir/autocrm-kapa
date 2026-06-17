import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { List } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { getVisitsForCalendar } from '@/queries/visits'
import { Button } from '@/components/ui/button'
import { VisitCalendar } from '@/components/visits/visit-calendar'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = { title: 'Calendário de Visitas' }

interface CalendarSearchParams {
  m?: string // YYYY-MM
}

export default async function VisitsCalendarPage({
  searchParams,
}: {
  searchParams: Promise<CalendarSearchParams>
}) {
  const params = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect(ROUTES.LOGIN)

  const companyId = user.app_metadata?.company_id as string | undefined

  // Parse month param — default to current month
  const now = new Date()
  let year = now.getFullYear()
  let month = now.getMonth() + 1

  if (params.m && /^\d{4}-\d{2}$/.test(params.m)) {
    const [y, m] = params.m.split('-').map(Number)
    if (y >= 2020 && y <= 2100 && m >= 1 && m <= 12) {
      year = y
      month = m
    }
  }

  const visits = companyId
    ? await getVisitsForCalendar(companyId, year, month).catch(() => [])
    : []

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Calendário de Visitas</h1>
        <Button variant="outline" size="sm" asChild>
          <Link href="/visits">
            <List className="mr-2 h-4 w-4" />
            Lista
          </Link>
        </Button>
      </div>

      <VisitCalendar visits={visits} year={year} month={month} />
    </div>
  )
}
