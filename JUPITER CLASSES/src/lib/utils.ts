import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':')
  const h = parseInt(hours, 10)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const displayH = h % 12 || 12
  return `${displayH}:${minutes} ${ampm}`
}

export function getStandardLabel(standard: number): string {
  return `Std ${standard}`
}

export const STANDARDS = [5, 6, 7, 8, 9, 10] as const

export const SUBJECTS = [
  'Mathematics',
  'Science',
  'English',
  'Gujarati',
  'Hindi',
  'Social Science',
  'Sanskrit',
  'Computer',
] as const

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export const STANDARD_COLORS: Record<number, string> = {
  5: 'bg-purple-100 text-purple-700',
  6: 'bg-blue-100 text-blue-700',
  7: 'bg-cyan-100 text-cyan-700',
  8: 'bg-green-100 text-green-700',
  9: 'bg-amber-100 text-amber-700',
  10: 'bg-red-100 text-red-700',
}
