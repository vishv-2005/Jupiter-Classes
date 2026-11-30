import Link from 'next/link'
import { saveAttendance } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'
import type { AttendanceStatus } from '@/types/database'

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ batch?: string; date?: string }> }) {
  const query = await searchParams
  const { supabase, profile } = await requireCurrentProfile()
  const { data: batches, error: batchError } = await supabase.from('batches').select('id, name').eq('is_active', true).order('name')
  if (batchError) throw new Error(batchError.message)
  const batchId = batches?.some((batch) => batch.id === query.batch) ? query.batch! : batches?.[0]?.id
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(query.date ?? '') ? query.date! : today
  if (!batchId) return <div className="space-y-6"><PageTitle title="Attendance" description="Daily attendance register." /><Empty>No batches are available for this account.</Empty></div>

  const { data: enrollments, error: enrollmentError } = await supabase.from('batch_students').select('student_id').eq('batch_id', batchId).eq('is_active', true)
  if (enrollmentError) throw new Error(enrollmentError.message)
  const studentIds = enrollments?.map((row) => row.student_id) ?? []
  const [{ data: students }, { data: records }] = studentIds.length ? await Promise.all([
    supabase.from('students').select('id, full_name, enrollment_number').in('id', studentIds).order('full_name'),
    supabase.from('attendance').select('student_id, status, remarks').eq('batch_id', batchId).eq('date', selectedDate),
  ]) : [{ data: [] }, { data: [] }]
  const recordMap = new Map(records?.map((record) => [record.student_id, record]))
  const readOnly = profile.role === 'parent_student'

  return (
    <div className="space-y-6">
      <PageTitle title="Attendance" description="Choose a batch and date to open the attendance register." />
      <Panel title="Register filters">
        <form method="get" className="grid gap-4 sm:grid-cols-3">
          <Field label="Batch"><select className={inputClass} name="batch" defaultValue={batchId}>{batches?.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
          <Field label="Date"><input className={inputClass} name="date" type="date" defaultValue={selectedDate} max={today} /></Field>
          <div className="flex items-end"><button className={secondaryButtonClass} type="submit">Open register</button></div>
        </form>
      </Panel>
      <Panel title={batches?.find((batch) => batch.id === batchId)?.name ?? 'Batch'}>
        {!students?.length ? <Empty>This batch has no active enrollments.</Empty> : readOnly ? (
          <div className="space-y-3">{students.map((student) => { const status = recordMap.get(student.id)?.status; return <div key={student.id} className="flex items-center justify-between border-b py-3"><span>{student.full_name}</span><StatusBadge tone={status === 'absent' ? 'bad' : status === 'late' ? 'warn' : status ? 'good' : 'neutral'}>{status ?? 'Not marked'}</StatusBadge></div> })}</div>
        ) : (
          <form action={saveAttendance}>
            <input type="hidden" name="batchId" value={batchId} /><input type="hidden" name="date" value={selectedDate} />
            <div className="space-y-3">{students.map((student) => <div key={student.id} className="grid items-center gap-3 border-b py-3 sm:grid-cols-[1fr_14rem]"><div><strong>{student.full_name}</strong><div className="font-mono text-xs text-slate-500">{student.enrollment_number}</div></div><select className={inputClass} name={`status:${student.id}`} defaultValue={(recordMap.get(student.id)?.status ?? 'present') as AttendanceStatus}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="excused">Excused leave</option></select></div>)}</div>
            <button className={`${buttonClass} mt-4`} type="submit">Save attendance</button>
          </form>
        )}
      </Panel>
      <Link className={secondaryButtonClass} href={`/attendance?batch=${batchId}&date=${today}`}>Return to today</Link>
    </div>
  )
}
