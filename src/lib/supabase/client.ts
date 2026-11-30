import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { getPublicSupabaseConfig } from '@/lib/env'

export function createClient() {
  const { url, key } = getPublicSupabaseConfig()
  return createBrowserClient<Database>(url, key)
}
