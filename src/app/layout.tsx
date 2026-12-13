import type { Metadata, Viewport } from 'next'
import './globals.css'
import './portal.css'
import { ToastProvider } from '@/components/ui/toast'
import { AuthProvider } from '@/lib/auth-context'
import { hasPublicSupabaseConfig } from '@/lib/env'

export const metadata: Metadata = {
  title: {
    default: 'Jupiter Classes - Padra, Vadodara',
    template: '%s | Jupiter Classes',
  },
  description:
    'Jupiter Classes - Quality tuition for Standards 5 to 10 in Padra, Vadodara, Gujarat. GSEB & English Medium.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Jupiter Classes',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1B2A4A',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-dvh font-sans antialiased bg-slate-50 text-slate-900">
        {hasPublicSupabaseConfig() ? (
          <AuthProvider><ToastProvider>{children}</ToastProvider></AuthProvider>
        ) : children}
        <script src={process.env.NODE_ENV === 'development' ? '/register-sw.js?mode=development&v=4' : '/register-sw.js?v=4'} defer />
      </body>
    </html>
  )
}
