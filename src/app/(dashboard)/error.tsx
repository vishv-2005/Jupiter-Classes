'use client'

import { useEffect } from 'react'
import { buttonClass } from '@/components/ui/production'

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="portal-panel mx-auto max-w-xl text-center">
      <h1 className="text-lg font-bold text-red-900">The page could not be loaded</h1>
      <p className="mt-2 text-sm text-red-700">No changes were applied. Try again, and contact an administrator if the problem continues.</p>
      <button type="button" onClick={reset} className={`${buttonClass} mt-4`}>Try again</button>
    </div>
  )
}
