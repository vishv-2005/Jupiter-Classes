'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  LayoutDashboard,
  CalendarCheck2,
  FileSpreadsheet,
  IndianRupee,
  Menu,
  X,
  Users,
  Layers,
  GraduationCap,
  BellRing,
  CalendarDays,
  LineChart,
  Settings,
  LogOut,
} from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  const { user, language, logout } = useAuth();
  const t = translations[language];
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  if (!user) return null;

  const mainTabs = [
    { href: '/', label: t.dashboard, icon: LayoutDashboard },
    { href: '/attendance', label: t.attendance, icon: CalendarCheck2 },
    { href: '/tests', label: t.tests, icon: FileSpreadsheet },
    { href: '/fees', label: t.fees, icon: IndianRupee },
  ];

  return (
    <>
      {/* Slide-up "More" Menu Modal */}
      {isMoreOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end md:hidden animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-t-2xl p-5 shadow-2xl border-t border-slate-200 dark:border-slate-800 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <span>More Options</span>
                <span className="text-xs bg-orange-100 dark:bg-orange-950/60 text-orange-600 px-2 py-0.5 rounded-full font-semibold">
                  Padra
                </span>
              </div>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Link
                href="/students"
                onClick={() => setIsMoreOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
              >
                <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-medium">
                  {user.role === 'parent_student' ? (t as any).myChildren || 'My Children' : t.students}
                </span>
              </Link>

              <Link
                href="/batches"
                onClick={() => setIsMoreOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
              >
                <Layers className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                <span className="text-xs font-medium">{t.batches}</span>
              </Link>

              {user.role !== 'parent_student' && (
                <Link
                  href="/teachers"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
                >
                  <GraduationCap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-medium">{t.teachers}</span>
                </Link>
              )}

              <Link
                href="/notices"
                onClick={() => setIsMoreOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
              >
                <BellRing className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-medium">{t.notices}</span>
              </Link>

              <Link
                href="/timetable"
                onClick={() => setIsMoreOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
              >
                <CalendarDays className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span className="text-xs font-medium">{t.timetable}</span>
              </Link>

              {user.role !== 'parent_student' && (
                <Link
                  href="/analytics"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
                >
                  <LineChart className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                  <span className="text-xs font-medium">{t.analytics}</span>
                </Link>
              )}

              {user.role !== 'parent_student' && (
                <Link
                  href="/settings"
                  onClick={() => setIsMoreOpen(false)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-center gap-1.5 transition-colors"
                >
                  <Settings className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                  <span className="text-xs font-medium">{t.settings}</span>
                </Link>
              )}
            </div>

            {/* Sign Out */}
            <button
              onClick={() => {
                setIsMoreOpen(false);
                logout();
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 font-semibold text-sm border border-red-200 dark:border-red-900/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 py-1 shadow-lg">
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl min-h-touch min-w-touch transition-all ${
                isActive
                  ? 'text-orange-600'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-orange-500' : ''}`} />
              <span className="text-[10px] font-semibold mt-0.5 leading-tight">
                {tab.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-orange-500 mt-0.5" />
              )}
            </Link>
          );
        })}

        {/* More button */}
        <button
          onClick={() => setIsMoreOpen(true)}
          className="flex flex-col items-center justify-center py-1.5 px-3 rounded-xl min-h-touch min-w-touch text-slate-400 hover:text-slate-700 transition-all"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5 leading-tight">More</span>
        </button>
      </nav>
    </>
  );
}
