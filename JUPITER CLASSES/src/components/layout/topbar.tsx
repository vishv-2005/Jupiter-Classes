'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  Bell,
  Search,
  Globe,
  LogOut,
  User,
  ChevronDown,
  Calendar,
} from 'lucide-react';
import { Language } from '@/lib/i18n';

export function Topbar() {
  const { user, language, setLanguage, logout } = useAuth();
  const t = translations[language];
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  if (!user) return null;

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Brand + Date (mobile shows brand) */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Mobile brand mark */}
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white shadow-sm border border-slate-200 flex-shrink-0">
              <img src="/logo.jpg" alt="JC" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white">
              Jupiter Classes
            </span>
          </div>

          {/* Desktop date */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-orange-500" />
            <span className="font-medium">{today}</span>
            <span className="text-slate-300">•</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {t.academicYear}
            </span>
          </div>
        </div>

        {/* Right: Language + User + Logout */}
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
            {[
              { code: 'en' as Language, label: 'EN' },
              { code: 'gu' as Language, label: 'ગુ' },
              { code: 'hi' as Language, label: 'हि' },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`px-2 py-1 rounded-md text-xs font-bold transition-all ${
                  language === lang.code
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* User Badge + Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-900 text-white flex items-center justify-center font-bold text-xs">
                {user.name.charAt(0)}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                  {user.name.split(' ')[0]}
                </div>
                <div className="text-[10px] text-slate-500 leading-tight">
                  {user.role === 'parent_student' ? 'Parent' : 'Faculty'}
                </div>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Dropdown */}
            {isProfileOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProfileOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {user.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {user.phone} • {user.role === 'parent_student' ? 'Parent / Student' : 'Faculty & Admin'}
                    </div>
                  </div>

                  {/* Mobile Language Switcher */}
                  <div className="sm:hidden p-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1">
                      {[
                        { code: 'en' as Language, label: 'English' },
                        { code: 'gu' as Language, label: 'ગુજરાતી' },
                        { code: 'hi' as Language, label: 'हिन्दी' },
                      ].map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setLanguage(lang.code);
                            setIsProfileOpen(false);
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            language === lang.code
                              ? 'bg-orange-500 text-white'
                              : 'text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      logout();
                    }}
                    className="w-full px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
