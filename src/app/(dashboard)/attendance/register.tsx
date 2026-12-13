'use client'

import { Check, Clock, Search, X } from 'lucide-react'
import { useActionState, useState } from 'react'
import { buttonClass, inputClass } from '@/components/ui/production'
import type { AttendanceStatus } from '@/types/database'
import { saveAttendance } from '../actions'

const tiles = [
  { value: 'present', label: 'Present', Icon: Check },
  { value: 'absent', label: 'Absent', Icon: X },
  { value: 'late', label: 'Late', Icon: Clock },
] as const

type StudentRow = {
  id: string
  full_name: string
  enrollment_number: string | null
  savedStatus: AttendanceStatus | null
}

type SaveResult = { kind: 'idle' | 'saved' | 'error'; statuses: Record<string, AttendanceStatus> }

async function saveRegister(previous: SaveResult, formData: FormData): Promise<SaveResult> {
  try {
    await saveAttendance(formData)
    return {
      kind: 'saved',
      statuses: Object.fromEntries(Array.from(formData.entries()).filter(([name]) => name.startsWith('status:')).map(([name, status]) => [name.slice(7), status as AttendanceStatus])),
    }
  } catch {
    return { kind: 'error', statuses: previous.statuses }
  }
}

export function AttendanceRegister({ students, batchId, date }: { students: StudentRow[]; batchId: string; date: string }) {
  const [query, setQuery] = useState('')
  const [changes, setChanges] = useState<Record<string, AttendanceStatus>>({})
  const [result, formAction, pending] = useActionState(saveRegister, { kind: 'idle', statuses: {} })
  const terms = query.trim().toLowerCase().split(/\s+/)
  const rows = students.map((student) => {
    const saved = result.statuses[student.id] ?? student.savedStatus
    return {
      ...student,
      saved,
      status: changes[student.id] ?? saved ?? 'present',
      visible: terms.every((term) => `${student.full_name} ${student.enrollment_number ?? ''}`.toLowerCase().includes(term)),
    }
  })
  const counts = { present: 0, absent: 0, late: 0, excused: 0 }
  for (const row of rows) counts[row.status]++
  const matching = rows.filter((row) => row.visible).length
  const hasUnsaved = rows.some((row) => row.saved !== row.status)
  const message = result.kind === 'error' ? 'Attendance could not be saved. Try again.'
    : hasUnsaved ? 'Unsaved attendance'
    : 'Attendance saved'

  return (
    <form action={formAction}>
      <input type="hidden" name="batchId" value={batchId} />
      <input type="hidden" name="date" value={date} />
      <fieldset disabled={pending} className="min-w-0">
        <legend className="sr-only">Student attendance register</legend>
        <div className="portal-attendance-tools">
          <label className="portal-student-search">
            <span className="sr-only">Find a student in this register</span>
            <Search size={18} aria-hidden="true" />
            <input type="search" className={inputClass} placeholder="Find a student in this register" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
          <div className="portal-attendance-counts" aria-label="Register totals">
            {tiles.map(({ value, label }) => <span key={value} data-status={value}>{counts[value]} {label.toLowerCase()}</span>)}
            {counts.excused > 0 && <span>{counts.excused} excused</span>}
          </div>
        </div>
        {matching === 0 && <p className="portal-empty my-3">No students match your search.</p>}
        <ul className="divide-y">
          {rows.map((student) => (
            <li key={student.id} hidden={!student.visible} className="portal-attendance-row">
              <div className="min-w-0">
                <strong className="block break-words" id={`student-${student.id}`}>{student.full_name}</strong>
                {student.enrollment_number && <span className="portal-student-meta">{student.enrollment_number}</span>}
                {student.status === 'excused' && <span className="portal-student-meta">Saved as excused leave</span>}
              </div>
              <fieldset aria-labelledby={`student-${student.id}`} className="portal-attendance-tiles">
                {student.status === 'excused' && <input type="hidden" name={`status:${student.id}`} value="excused" />}
                {tiles.map(({ value, label, Icon }) => (
                  <label className="portal-attendance-choice" data-status={value} key={value}>
                    <input
                      className="sr-only"
                      type="radio"
                      name={`status:${student.id}`}
                      value={value}
                      checked={student.status === value}
                      onChange={() => setChanges((previous) => ({ ...previous, [student.id]: value }))}
                    />
                    <span><Icon size={16} aria-hidden="true" />{label}</span>
                  </label>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="portal-attendance-save">
        <div>
          <p className="text-sm font-semibold" role="status">{pending ? 'Saving attendance…' : message}</p>
          <p className="portal-student-meta">{matching === rows.length ? `${rows.length} students in this register` : `Showing ${matching} of ${rows.length} students. Save applies to the whole register.`}</p>
        </div>
        <button className={buttonClass} type="submit" disabled={pending || !hasUnsaved}>{pending ? 'Saving…' : 'Save attendance'}</button>
      </div>
    </form>
  )
}
