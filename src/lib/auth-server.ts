import 'server-only'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { AppRole } from '@/types/database'

export async function requireCurrentProfile(allowedRoles?: AppRole[]) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile?.is_active) redirect('/login?error=inactive-account')
  if (allowedRoles && !allowedRoles.includes(profile.role)) redirect('/?error=forbidden')

  return { supabase, authUser: user, profile }
}

export function assertNoQueryError(error: { message: string } | null, context: string) {
  if (error) throw new Error(`${context}: ${error.message}`)
}
