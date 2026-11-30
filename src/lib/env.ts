const publicSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const publicSupabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export function getPublicSupabaseConfig() {
  if (!publicSupabaseUrl || !publicSupabaseKey) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    )
  }

  return { url: publicSupabaseUrl, key: publicSupabaseKey }
}

export function hasPublicSupabaseConfig() {
  return Boolean(publicSupabaseUrl && publicSupabaseKey)
}
