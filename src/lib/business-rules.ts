export function normaliseIndianPhone(value: string) {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 10) return `+91${digits}`
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
  throw new Error('Enter a valid 10-digit Indian mobile number')
}

export function calculateAttendanceRate(statuses: string[]) {
  if (!statuses.length) return null
  const attended = statuses.filter((status) => status === 'present' || status === 'late').length
  return Math.round((attended / statuses.length) * 100)
}

export function calculateScoreAverage(marks: { test_id: string; marks_obtained: number | null; is_absent: boolean }[], totals: ReadonlyMap<string, number>) {
  const percentages = marks.flatMap((mark) => {
    const total = totals.get(mark.test_id)
    return !mark.is_absent && mark.marks_obtained !== null && total && total > 0
      ? [Number(mark.marks_obtained) / total * 100]
      : []
  })
  return percentages.length ? Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length) : null
}

export function calculateRiskReasons(input: {
  attendanceRate: number | null
  scoreAverage: number | null
  overdueBalance: number
}) {
  const reasons: string[] = []
  if (input.attendanceRate !== null && input.attendanceRate < 75) reasons.push(`Attendance ${input.attendanceRate}%`)
  if (input.scoreAverage !== null && input.scoreAverage < 40) reasons.push(`Average score ${input.scoreAverage}%`)
  if (input.overdueBalance > 0) reasons.push(`₹${input.overdueBalance.toLocaleString('en-IN')} overdue`)
  return reasons
}
