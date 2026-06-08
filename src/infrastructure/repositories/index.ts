import { mockApi } from './mock-api'
import { supabaseApi } from './supabase-repository'

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

export const api = useMock ? mockApi : supabaseApi
export type { MenuUpdateResult } from './mock-api'
