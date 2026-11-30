import Link from 'next/link'
import { secondaryButtonClass } from '@/components/ui/production'

export default function NotFound() {
  return (
    <main className="portal-wait flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold text-slate-950">Page not found</h1>
      <p className="text-slate-600">The requested record or page does not exist.</p>
      <Link href="/" className={secondaryButtonClass}>Return to dashboard</Link>
    </main>
  )
}
