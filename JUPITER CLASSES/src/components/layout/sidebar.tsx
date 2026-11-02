'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  LayoutDashboard,
  Users,
  Layers,
  GraduationCap,
  CalendarCheck2,
  FileSpreadsheet,
  IndianRupee,
  BellRing,
  CalendarDays,
  LineChart,
  Settings,
  LogOut,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { user, language, logout } = useAuth();
  const t = translations[language];

  if (!user) return null;

  const adminNavItems = [
    { href: '/', label: t.dashboard, icon: LayoutDashboard },
    { href: '/students', label: t.students, icon: Users },
    { href: '/batches', label: t.batches, icon: Layers },
    { href: '/teachers', label: t.teachers, icon: GraduationCap },
    { href: '/attendance', label: t.attendance, icon: CalendarCheck2 },
    { href: '/tests', label: t.tests, icon: FileSpreadsheet },
    { href: '/fees', label: t.fees, icon: IndianRupee },
    { href: '/analytics', label: t.analytics, icon: LineChart },
    { href: '/notices', label: t.notices, icon: BellRing },
    { href: '/timetable', label: t.timetable, icon: CalendarDays },
    { href: '/settings', label: t.settings, icon: Settings },
  ];

  const parentNavItems = [
    { href: '/', label: t.dashboard, icon: LayoutDashboard },
    { href: '/students', label: (t as any).myChildren || 'My Children', icon: Users },
    { href: '/attendance', label: t.attendance, icon: CalendarCheck2 },
    { href: '/tests', label: t.tests, icon: FileSpreadsheet },
    { href: '/fees', label: t.fees, icon: IndianRupee },
    { href: '/notices', label: t.notices, icon: BellRing },
    { href: '/timetable', label: t.timetable, icon: CalendarDays },
  ];

  const navItems = user.role === 'parent_student' ? parentNavItems : adminNavItems;

  return (
    <aside className="hidden md:flex flex-col w-64 bg-indigo-950 text-slate-100 border-r border-indigo-900/60 min-h-screen">
      {/* Brand Header with Logo */}
      <div className="p-5 border-b border-indigo-900/50 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl overflow-hidden bg-white shadow-lg border border-orange-400/30 flex-shrink-0">
          <img
            src="/logo.jpg"
            alt="Jupiter Classes"
            className="w-full h-full object-contain p-0.5"
          />
        </div>
        <div>
          <h1 className="font-bold text-sm leading-tight tracking-wide text-white">
            Jupiter Classes
          </h1>
          <p className="text-[10px] text-orange-400 font-semibold tracking-widest uppercase">
            Learn | Grow | Succeed
          </p>
        </div>
      </div>

      {/* User Info Card */}
      <div className="px-4 py-3 bg-indigo-900/30 m-3 rounded-lg border border-indigo-800/40">
        <div className="text-[10px] text-orange-400 uppercase tracking-wider font-bold">
          {user.role === 'parent_student' ? t.parentStudent : 'Faculty & Admin'}
        </div>
        <div className="text-sm font-semibold text-white truncate mt-0.5">{user.name}</div>
        <div className="text-xs text-indigo-300/80 truncate mt-0.5">
          {user.subjects ? `${user.subjects.join(', ')}` : `Ph: ${user.phone}`}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-orange-500/20 text-orange-400 shadow-sm border border-orange-500/20'
                  : 'text-indigo-200/70 hover:bg-indigo-900/40 hover:text-white'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-orange-400' : 'text-indigo-400/60'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-indigo-900/50">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-300/70 hover:bg-red-900/20 hover:text-red-300 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logout}</span>
        </button>
      </div>
    </aside>
  );
}
