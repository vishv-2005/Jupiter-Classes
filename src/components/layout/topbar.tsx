'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CalendarDays, ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { translations, type Language } from '@/lib/i18n'

const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'hi', label: 'हिन्दी' },
]

export function Topbar() {
  const { user, language, setLanguage, logout } = useAuth()
  const profile = useRef<HTMLDetailsElement>(null)
  if (!user) return null

  const role = user.role === 'parent_student' ? translations[language].parentStudent : user.role === 'admin' ? 'Administrator' : 'Faculty'
  const today = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date())

  return (
    <header className="portal-topbar">
      <Link href="/" className="portal-brand portal-mobile-brand">
        <Image src="/logo.jpg" alt="" width={36} height={36} />
        <strong>Jupiter Classes</strong>
      </Link>
      <div className="portal-date"><CalendarDays size={17} aria-hidden="true" />{today}</div>
      <details ref={profile} className="portal-profile" onKeyDown={(event) => {
        if (event.key === 'Escape' && profile.current?.open) {
          profile.current.open = false
          profile.current.querySelector('summary')?.focus()
        }
      }}>
        <summary aria-label="Account and language">
          <span className="portal-avatar" aria-hidden="true">{user.name.charAt(0)}</span>
          <span className="portal-profile-name"><strong>{user.name}</strong><small>{role}</small></span>
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <div className="portal-profile-menu">
          <label className="portal-field">Language
            <select className="portal-input mt-1" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              {languages.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}
            </select>
          </label>
          <button type="button" className="portal-nav-link mt-2 w-full" onClick={() => {
            if (profile.current) profile.current.open = false
            void logout()
          }}>
            <LogOut size={18} aria-hidden="true" />{translations[language].logout}
          </button>
        </div>
      </details>
    </header>
  )
}
