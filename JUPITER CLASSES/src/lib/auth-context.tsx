'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language } from '@/lib/i18n';

export type UserRole = 'teacher_admin' | 'parent_student';

export interface CurrentUser {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email?: string;
  teacherId?: string;
  subjects?: string[];
  studentIds?: string[];
}

interface AuthContextType {
  user: CurrentUser | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  login: (phone: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  isLoading: boolean;
}

// ── REGISTERED USERS (will be replaced by Supabase Auth in production) ──
// The 4 permanent faculty-admins of Jupiter Classes, Padra
const REGISTERED_USERS: Array<CurrentUser & { password: string }> = [
  {
    id: 'usr-t1',
    name: 'Hitesh Patel',
    role: 'teacher_admin',
    phone: '9825012341',
    email: 'hitesh.patel@jupiterclasses.com',
    teacherId: 't-1',
    subjects: ['Mathematics'],
    password: 'jupiter@123',
  },
  {
    id: 'usr-t2',
    name: 'Neha Shah',
    role: 'teacher_admin',
    phone: '9825012342',
    email: 'neha.shah@jupiterclasses.com',
    teacherId: 't-2',
    subjects: ['Science', 'Biology'],
    password: 'jupiter@123',
  },
  {
    id: 'usr-t3',
    name: 'Rajesh Joshi',
    role: 'teacher_admin',
    phone: '9825012343',
    email: 'rajesh.joshi@jupiterclasses.com',
    teacherId: 't-3',
    subjects: ['English', 'Social Science'],
    password: 'jupiter@123',
  },
  {
    id: 'usr-t4',
    name: 'Bhavna Desai',
    role: 'teacher_admin',
    phone: '9825012344',
    email: 'bhavna.desai@jupiterclasses.com',
    teacherId: 't-4',
    subjects: ['Physics', 'Chemistry'],
    password: 'jupiter@123',
  },
  // Demo parent login
  {
    id: 'usr-parent-1',
    name: 'Rameshbhai Patel',
    role: 'parent_student',
    phone: '9825100001',
    studentIds: ['s-01', 's-37'],
    password: 'parent@123',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);

  // On mount: restore session from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('jc_user');
      const savedLang = localStorage.getItem('jc_language') as Language;
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      if (savedLang && ['en', 'gu', 'hi'].includes(savedLang)) {
        setLanguageState(savedLang);
      }
    } catch (e) {
      // Corrupted localStorage — clear it
      localStorage.removeItem('jc_user');
    }
    setIsLoading(false);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('jc_language', lang);
  };

  const login = (phone: string, password: string): { success: boolean; error?: string } => {
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanPhone.length !== 10) {
      return { success: false, error: 'Please enter a valid 10-digit mobile number' };
    }
    if (!password || password.length < 4) {
      return { success: false, error: 'Please enter your password' };
    }

    const found = REGISTERED_USERS.find(
      (u) => u.phone === cleanPhone && u.password === password
    );

    if (!found) {
      return { success: false, error: 'Invalid phone number or password. Please try again.' };
    }

    // Strip password before storing in state/localStorage
    const { password: _pw, ...safeUser } = found;
    setUser(safeUser);
    localStorage.setItem('jc_user', JSON.stringify(safeUser));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jc_user');
  };

  return (
    <AuthContext.Provider
      value={{ user, language, setLanguage, login, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
