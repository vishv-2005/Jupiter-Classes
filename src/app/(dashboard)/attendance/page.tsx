import Link from 'next/link'
import { AttendanceRegister } from './register'
import { requireCurrentProfile } from '@/lib/auth-server'
import { Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ batch?: string; date?: string }> }) {
  const query = await searchParams
  const { supabase, profile } = await requireCurrentProfile()
  const { data: batches, error: batchError } = await supabase.from('batches').select('id, name').eq('is_active', true).order('standard').order('name')
  if (batchError) throw new Error(batchError.message)
  const batchId = batches?.some((batch) => batch.id === query.batch) ? query.batch! : batches?.[0]?.id
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(query.date ?? '') ? query.date! : today
  if (!batchId) return <div className="space-y-6"><PageTitle title="Attendance" description="Daily attendance register." /><Empty>No batches are available for this account.</Empty></div>

  const { data: enrollments, error: enrollmentError } = await supabase.from('batch_students').select('student_id').eq('batch_id', batchId).eq('is_active', true)
  if (enrollmentError) throw new Error(enrollmentError.message)
  const studentIds = enrollments?.map((row) => row.student_id) ?? []
  const [studentsResult, recordsResult] = studentIds.length ? await Promise.all([
    supabase.from('students').select('id, full_name, enrollment_number').in('id', studentIds).order('full_name'),
    supabase.from('attendance').select('student_id, status, remarks').eq('batch_id', batchId).eq('date', selectedDate),
  ]) : [{ data: [], error: null }, { data: [], error: null }]
  const registerError = studentsResult.error ?? recordsResult.error
  if (registerError) throw new Error(registerError.message)
  const students = studentsResult.data
  const records = recordsResult.data
  const recordMap = new Map(records?.map((record) => [record.student_id, record]))
  const readOnly = profile.role === 'parent_student'

  return (
    <div className="space-y-6">
      <PageTitle title="Attendance" description={readOnly ? 'View attendance by batch and date.' : 'New entries start as Present. Mark any exceptions, then save the register.'} />
      <Panel title="Open a register">
        <nav className="portal-batch-links" aria-label="Attendance batches">
          {batches?.map((batch) => <Link key={batch.id} href={`/attendance?batch=${batch.id}&date=${selectedDate}`} prefetch={false} aria-current={batch.id === batchId ? 'page' : undefined}>{batch.name}</Link>)}
        </nav>
        <form method="get" className="portal-attendance-date">
          <input type="hidden" name="batch" value={batchId} />
          <Field label="Date"><input key={selectedDate} className={inputClass} name="date" type="date" defaultValue={selectedDate} max={today} required /></Field>
          <button className={secondaryButtonClass} type="submit">Open date</button>
          {selectedDate !== today && <Link className="portal-text-link text-sm" href={`/attendance?batch=${batchId}&date=${today}`}>Today</Link>}
        </form>
      </Panel>
      <Panel title={batches?.find((batch) => batch.id === batchId)?.name ?? 'Batch'}>
        {!students?.length ? <Empty>This batch has no active enrollments.</Empty> : readOnly ? (
          <div className="space-y-3">{students.map((student) => { const status = recordMap.get(student.id)?.status; return <div key={student.id} className="flex items-center justify-between border-b py-3"><span>{student.full_name}</span><StatusBadge tone={status === 'absent' ? 'bad' : status === 'late' ? 'warn' : status ? 'good' : 'neutral'}>{status ?? 'Not marked'}</StatusBadge></div> })}</div>
        ) : (
          <AttendanceRegister key={`${batchId}:${selectedDate}`} batchId={batchId} date={selectedDate} students={students.map((student) => ({ ...student, savedStatus: recordMap.get(student.id)?.status ?? null }))} />
        )}
      </Panel>
    </div>
  )
}
