'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { BottomNav } from '@/components/layout/bottom-nav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  // Show loading spinner while checking auth or redirecting to /login
  if (isLoading || !user) {
    return (
      <div className="portal-wait min-h-dvh flex items-center justify-center" role="status">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-slate-200 flex items-center justify-center p-2">
            <Image src="/logo.jpg" alt="Jupiter Classes" width={48} height={48} className="h-12 w-12 object-contain" priority />
          </div>
          <div className="portal-spinner" aria-hidden="true" />
          <p className="text-sm font-medium">Opening Jupiter Classes…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-shell">
      <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3" href="#portal-content">Skip to content</a>
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="portal-workspace">
        <Topbar />
        <main id="portal-content" tabIndex={-1} className="portal-content">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
