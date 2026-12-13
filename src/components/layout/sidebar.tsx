'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { translations } from '@/lib/i18n'
import { getPortalLinks, isPortalLinkActive } from './portal-links'

export function Sidebar() {
  const pathname = usePathname()
  const { user, language, logout } = useAuth()
  if (!user) return null

  return (
    <aside className="portal-sidebar">
      <Link href="/" className="portal-brand">
        <Image src="/logo.jpg" alt="" width={42} height={42} />
        <span><strong>Jupiter Classes</strong><small>Institute portal</small></span>
      </Link>
      <nav aria-label="Institute portal" className="portal-navigation">
        {getPortalLinks(user.role, language).map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={isPortalLinkActive(pathname, href) ? 'page' : undefined} className="portal-nav-link">
            <Icon size={18} aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="portal-sidebar-footer">
        <button type="button" onClick={() => void logout()} className="portal-nav-link">
          <LogOut size={18} aria-hidden="true" />{translations[language].logout}
        </button>
      </div>
    </aside>
  )
}
