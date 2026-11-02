import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

function Loading({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center p-8', className)}>
      <Loader2 className="h-8 w-8 animate-spin text-jupiter-accent" />
    </div>
  )
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-gray-200',
        className
      )}
    />
  )
}

export { Loading, Skeleton }
