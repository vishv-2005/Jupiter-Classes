import {
  Bell, CalendarCheck2, CalendarDays, ChartNoAxesCombined, ClipboardList,
  GraduationCap, IndianRupee, Layers, LayoutDashboard, Settings, Users,
} from 'lucide-react'
import { translations, type Language } from '@/lib/i18n'
import type { AppRole } from '@/types/database'

export function getPortalLinks(role: AppRole, language: Language) {
  const t = translations[language]
  return [
    { href: '/', label: t.dashboard, Icon: LayoutDashboard },
    { href: '/students', label: role === 'parent_student' ? t.myChildren : t.students, Icon: Users },
    { href: '/batches', label: t.batches, Icon: Layers },
    ...(role === 'admin' ? [{ href: '/teachers', label: t.teachers, Icon: GraduationCap }] : []),
    { href: '/attendance', label: t.attendance, Icon: CalendarCheck2 },
    { href: '/tests', label: t.tests, Icon: ClipboardList },
    { href: '/fees', label: role === 'teacher' ? t.pendingFees : t.fees, Icon: IndianRupee },
    { href: '/analytics', label: role === 'parent_student' ? t.childProgress : t.analytics, Icon: ChartNoAxesCombined },
    { href: '/notices', label: t.notices, Icon: Bell },
    { href: '/timetable', label: t.timetable, Icon: CalendarDays },
    ...(role === 'admin' ? [{ href: '/settings', label: t.settings, Icon: Settings }] : []),
  ]
}

export function isPortalLinkActive(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(href + '/'))
}
