import { createClient } from '@/lib/supabase/server'
import type { Company, CompanySettings } from '@/types'

// ---------------------------------------------------------------------------
// getCompany — full company record for the current tenant
// ---------------------------------------------------------------------------

export async function getCompany(companyId: string): Promise<Company | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', companyId)
    .is('deleted_at', null)
    .single()

  if (error || !data) return null
  return data as unknown as Company
}

// ---------------------------------------------------------------------------
// getBusinessRules — extracts the settings JSONB from the company row
// Returns defaults if the settings object is empty or partially missing
// ---------------------------------------------------------------------------

const SETTINGS_DEFAULTS: CompanySettings = {
  max_discount_percent: 5,
  require_approval_above: 5,
  first_contact_hours: 2,
  inactive_lead_alert_days: 7,
  notifications: {
    new_lead_assigned: true,
    task_overdue: true,
    visit_today: true,
    approval_needed: true,
    sale_closed: true,
  },
}

export async function getBusinessRules(companyId: string): Promise<CompanySettings> {
  const company = await getCompany(companyId)
  if (!company?.settings) return SETTINGS_DEFAULTS

  // Merge fetched settings with defaults to fill any missing keys
  return {
    ...SETTINGS_DEFAULTS,
    ...company.settings,
    notifications: {
      ...SETTINGS_DEFAULTS.notifications,
      ...(company.settings.notifications ?? {}),
    },
  }
}
