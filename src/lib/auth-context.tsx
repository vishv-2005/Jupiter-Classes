'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import type { Language } from '@/lib/i18n'
import { normaliseIndianPhone } from '@/lib/business-rules'

export type UserRole = 'admin' | 'teacher' | 'parent_student'

export interface CurrentUser {
  id: string
  name: string
  role: UserRole
  phone: string
  email?: string
  teacherId?: string
  subjects?: string[]
  studentIds?: string[]
}

interface LoginResult {
  success: boolean
  error?: string
}

interface AuthContextType {
  user: CurrentUser | null
  language: Language
  setLanguage: (lang: Language) => void
  login: (identifier: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), [])
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [language, setLanguageState] = useState<Language>('en')
  const [isLoading, setIsLoading] = useState(true)

  const hydrateUser = useCallback(
    async (authUser: User | null) => {
      if (!authUser) {
        setUser(null)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, role, full_name, phone, email, is_active')
        .eq('id', authUser.id)
        .single()

      if (profileError || !profile || !profile.is_active) {
        await supabase.auth.signOut()
        setUser(null)
        return
      }

      let studentIds: string[] | undefined
      if (profile.role === 'parent_student') {
        const { data: students } = await supabase
          .from('students')
          .select('id')
          .eq('parent_profile_id', authUser.id)
          .eq('is_active', true)
        studentIds = students?.map((student) => student.id) ?? []
      }

      setUser({
        id: profile.id,
        name: profile.full_name,
        role: profile.role,
        phone: profile.phone ?? authUser.phone ?? '',
        email: profile.email ?? authUser.email ?? undefined,
        teacherId: profile.role === 'teacher' ? profile.id : undefined,
        studentIds,
      })
    },
    [supabase]
  )

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem('jc_language')
    if (storedLanguage === 'en' || storedLanguage === 'gu' || storedLanguage === 'hi') {
      document.documentElement.lang = storedLanguage
      window.setTimeout(() => setLanguageState(storedLanguage), 0)
    }

    let active = true
    supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return
      await hydrateUser(data.user)
      if (active) setIsLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        void hydrateUser(session?.user ?? null)
      }, 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [hydrateUser, supabase])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    window.localStorage.setItem('jc_language', lang)
    document.documentElement.lang = lang
  }, [])

  const login = useCallback(
    async (identifier: string, password: string): Promise<LoginResult> => {
      const cleanIdentifier = identifier.trim()
      if (!cleanIdentifier || password.length < 8) {
        return { success: false, error: 'Enter your registered email or mobile number and password.' }
      }

      let credentials: { email: string; password: string } | { phone: string; password: string }
      try {
        credentials = cleanIdentifier.includes('@')
          ? { email: cleanIdentifier.toLowerCase(), password }
          : { phone: normaliseIndianPhone(cleanIdentifier), password }
      } catch {
        return { success: false, error: 'Enter a valid 10-digit Indian mobile number.' }
      }

      const { data, error } = await supabase.auth.signInWithPassword(credentials)
      if (error || !data.user) {
        return { success: false, error: 'Invalid credentials or inactive account.' }
      }

      await hydrateUser(data.user)
      return { success: true }
    },
    [hydrateUser, supabase]
  )

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
  }, [supabase])

  const value = useMemo(
    () => ({ user, language, setLanguage, login, logout, isLoading }),
    [user, language, setLanguage, login, logout, isLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
