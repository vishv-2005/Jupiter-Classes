import { describe, expect, it } from 'vitest'
import { calculateAttendanceRate, calculateRiskReasons, calculateScoreAverage, normaliseIndianPhone } from './business-rules'

describe('normaliseIndianPhone', () => {
  it('normalises local and country-code forms', () => {
    expect(normaliseIndianPhone('98765 43210')).toBe('+919876543210')
    expect(normaliseIndianPhone('+91-98765-43210')).toBe('+919876543210')
  })
  it('rejects invalid numbers', () => {
    expect(() => normaliseIndianPhone('123')).toThrow(/valid 10-digit/)
  })
})

describe('calculateAttendanceRate', () => {
  it('treats present and late as attended and handles empty histories', () => {
    expect(calculateAttendanceRate([])).toBeNull()
    expect(calculateAttendanceRate(['present', 'late', 'absent', 'excused'])).toBe(50)
  })
})

describe('calculateRiskReasons', () => {
  it('uses strict institute thresholds and real overdue balances', () => {
    expect(calculateRiskReasons({ attendanceRate: 74, scoreAverage: 39, overdueBalance: 2200 })).toEqual([
      'Attendance 74%', 'Average score 39%', '₹2,200 overdue',
    ])
    expect(calculateRiskReasons({ attendanceRate: 75, scoreAverage: 40, overdueBalance: 0 })).toEqual([])
  })
})

describe('calculateScoreAverage', () => {
  it('compares different test totals and skips absent or unavailable results', () => {
    const totals = new Map([['english', 50], ['maths', 100], ['science', 30]])
    expect(calculateScoreAverage([
      { test_id: 'english', marks_obtained: 40, is_absent: false },
      { test_id: 'maths', marks_obtained: 90, is_absent: false },
      { test_id: 'science', marks_obtained: null, is_absent: true },
      { test_id: 'unavailable', marks_obtained: 10, is_absent: false },
    ], totals)).toBe(85)
    expect(calculateScoreAverage([], totals)).toBeNull()
  })
})
