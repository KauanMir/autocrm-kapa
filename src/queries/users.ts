import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types'

export async function getCompanyUsers(companyId: string): Promise<Profile[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('company_id', companyId)
    .order('full_name', { ascending: true })

  if (error || !data) return []
  return data as unknown as Profile[]
}
