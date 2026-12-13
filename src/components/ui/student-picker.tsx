'use client'

import { Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { inputClass, secondaryButtonClass } from './production'

type StudentOption = {
  id: string
  full_name: string
  enrollment_number: string | null
  standard: string
}

export function StudentPicker({ students }: { students: StudentOption[] }) {
  const inputId = useId()
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const restoreFocus = useRef(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<StudentOption | null>(null)
  const terms = query.trim().toLowerCase().split(/\s+/)
  const searching = query.trim().length >= 2
  const matches = searching ? students.filter((student) => {
    const searchable = `${student.full_name} ${student.enrollment_number ?? ''}`.toLowerCase()
    return terms.every((term) => searchable.includes(term))
  }) : []

  useEffect(() => {
    const form = root.current?.closest('form')
    function reset() {
      setQuery('')
      setSelected(null)
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [])

  useEffect(() => {
    if (!selected && restoreFocus.current) {
      input.current?.focus()
      restoreFocus.current = false
    }
  }, [selected])

  function choose(student: StudentOption) {
    const start = root.current
    const sibling = start?.nextElementSibling
    const next = sibling?.matches('button') ? sibling as HTMLButtonElement : sibling?.querySelector<HTMLElement>('input, select, button')
    setSelected(student)
    next?.focus()
  }

  return (
    <div ref={root} className="portal-student-picker">
      {selected ? (
        <>
          <span className="portal-field">Student</span>
          <div className="portal-student-selected">
            <span className="min-w-0">
              <strong className="block break-words">{selected.full_name}</strong>
              <span className="portal-student-meta">Std {selected.standard}{selected.enrollment_number ? ` · ${selected.enrollment_number}` : ''}</span>
            </span>
            <button type="button" className={secondaryButtonClass} onClick={() => {
              restoreFocus.current = true
              setSelected(null)
              setQuery('')
            }}><X size={16} aria-hidden="true" /> Change<span className="sr-only"> student</span></button>
          </div>
          <input type="hidden" name="studentId" value={selected.id} />
        </>
      ) : (
        <>
          <label htmlFor={inputId} className="portal-field">Student</label>
          <div className="portal-student-search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              id={inputId}
              className={inputClass}
              type="search"
              placeholder="Search by name or enrollment ID"
              autoComplete="off"
              value={query}
              required
              onChange={(event) => {
                setQuery(event.currentTarget.value)
                event.currentTarget.setCustomValidity(event.currentTarget.value ? 'Choose a student from the search results.' : '')
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                if (matches.length === 1) choose(matches[0])
              }}
            />
          </div>
          {searching && (
            <>
              <p className="portal-student-meta" role="status">
                {matches.length === 0 ? 'No students found.' : matches.length > 8 ? `Showing 8 of ${matches.length} matches. Type more to narrow the results.` : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
              </p>
              {matches.length > 0 && (
                <ul className="portal-student-matches" aria-label="Matching students">
                  {matches.slice(0, 8).map((student) => (
                    <li key={student.id}>
                      <button type="button" onClick={() => choose(student)}>
                        <strong>{student.full_name}</strong>
                        <span className="portal-student-meta">Std {student.standard}{student.enrollment_number ? ` · ${student.enrollment_number}` : ''}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
