'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { translations } from '@/lib/i18n'
import { getPortalLinks, isPortalLinkActive } from './portal-links'

export function BottomNav() {
  const pathname = usePathname()
  const { user, language, logout } = useAuth()
  const menu = useRef<HTMLDialogElement>(null)
  if (!user) return null

  const links = getPortalLinks(user.role, language)
  const primaryPaths = user.role === 'teacher' ? ['/', '/tests', '/timetable', '/fees'] : ['/', '/tests', '/fees', '/analytics']

  return (
    <>
      <dialog ref={menu} className="portal-mobile-menu" aria-labelledby="mobile-menu-title">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="mobile-menu-title" className="portal-section-title">Portal menu</h2>
          <form method="dialog"><button className="portal-icon-button" aria-label="Close menu"><X size={21} aria-hidden="true" /></button></form>
        </div>
        <nav aria-label="All portal pages" className="grid gap-1">
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={isPortalLinkActive(pathname, href) ? 'page' : undefined} onClick={() => menu.current?.close()} className="portal-nav-link">
              <Icon size={18} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div className="mt-3 border-t border-slate-200 pt-2">
          <button type="button" className="portal-nav-link w-full" onClick={() => {
            menu.current?.close()
            void logout()
          }}>
            <LogOut size={18} aria-hidden="true" />{translations[language].logout}
          </button>
        </div>
      </dialog>
      <nav className="portal-bottom-nav" aria-label="Quick navigation">
        {primaryPaths.map((path) => links.find(({ href }) => href === path)!).map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={isPortalLinkActive(pathname, href) ? 'page' : undefined} className="portal-tab">
            <Icon size={19} aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
        <button type="button" className="portal-tab" onClick={() => menu.current?.showModal()}>
          <Menu size={19} aria-hidden="true" /><span>More</span>
        </button>
      </nav>
    </>
  )
}
