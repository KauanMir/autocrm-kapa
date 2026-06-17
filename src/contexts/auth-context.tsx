'use client'

import { createContext } from 'react'

import type { AppSession, Company } from '@/types'

export interface AuthContextValue {
  session: AppSession | null
  company: Company | null
  isLoading: boolean
  isAuthenticated: boolean
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  company: null,
  isLoading: true,
  isAuthenticated: false,
})
