'use client'

import { useAuth } from './use-auth'

export function useCompany() {
  const { company, session } = useAuth()

  return {
    company,
    companyId: session?.companyId ?? null,
    companyName: company?.name ?? null,
    companyLogoUrl: company?.logo_url ?? null,
    settings: company?.settings ?? null,
    maxDiscountPercent: company?.settings?.max_discount_percent ?? 5,
  }
}
