import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireCurrentProfile } from '@/lib/auth-server'
import { calculateAttendanceRate, calculateScoreAverage } from '@/lib/business-rules'
import { Empty, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'

export default async function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, profile } = await requireCurrentProfile()
  const isTeacher = profile.role === 'teacher'
  const { data: student, error } = await supabase.from('students').select('id, full_name, enrollment_number, standard, board').eq('id', id).maybeSingle()
  if (error || !student) notFound()

  const [attendanceResult, marksResult, feeResult] = await Promise.all([
    supabase.from('attendance').select('id, date, status').eq('student_id', id).order('date', { ascending: false }).limit(20),
    supabase.from('test_marks').select('test_id, marks_obtained, is_absent').eq('student_id', id).order('created_at', { ascending: false }).limit(20),
    isTeacher ? supabase.rpc('teacher_pending_fees').eq('student_id', id).order('due_date') :
      supabase.from('fee_records').select('id, period_label, paid_amount, balance, due_date').eq('student_id', id).order('due_date', { ascending: false }),
  ])
  const queryError = attendanceResult.error ?? marksResult.error ?? feeResult.error
  if (queryError) throw new Error(queryError.message)
  const attendance = attendanceResult.data ?? []
  const marks = marksResult.data ?? []
  const fees = feeResult.data ?? []
  const tests = marks.length ? await supabase.from('tests').select('id, title, total_marks').in('id', marks.map((mark) => mark.test_id)) : null
  if (tests?.error) throw new Error(tests.error.message)
  const testById = new Map(tests?.data?.map((test) => [test.id, test]))
  const attendanceRate = calculateAttendanceRate(attendance.map((row) => row.status))
  const average = calculateScoreAverage(marks, new Map(tests?.data?.map((test) => [test.id, Number(test.total_marks)])))
  const percent = (value: number | null) => value === null ? 'No records' : value + '%'
  const balance = fees.reduce((sum, row) => sum + Number(row.balance), 0)

  return (
    <div className="space-y-6">
      <PageTitle title={student.full_name} description={[student.enrollment_number, 'Std ' + student.standard, student.board].filter(Boolean).join(' • ')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Panel title="Recent attendance"><p className="text-xs text-slate-600">Last 20 records</p><p className="text-2xl font-bold">{percent(attendanceRate)}</p></Panel>
        <Panel title="Recent average marks"><p className="text-xs text-slate-600">Last 20 published results</p><p className="text-2xl font-bold">{percent(average)}</p></Panel>
        {(!isTeacher || fees.length > 0) && <Panel title="Outstanding balance"><p className="text-2xl font-bold">₹{balance.toLocaleString('en-IN')}</p></Panel>}
      </div>
      <Panel title="Published marks">
        {!marks.length ? <Empty>No marks have been published.</Empty> : <ul className="divide-y">
          {marks.map((mark) => {
            const test = testById.get(mark.test_id)
            return <li key={mark.test_id} className="flex flex-wrap justify-between gap-2 py-2"><span>{test?.title ?? 'Assessment'}</span><strong>{mark.is_absent ? 'Absent' : mark.marks_obtained === null ? 'No mark recorded' : test ? mark.marks_obtained + ' / ' + test.total_marks : mark.marks_obtained}</strong></li>
          })}
        </ul>}
      </Panel>
      <Panel title="Recent attendance">
        {!attendance.length ? <Empty>No attendance records.</Empty> : <ul className="divide-y">
          {attendance.map((row) => <li key={row.id} className="flex justify-between py-2"><span>{row.date}</span><StatusBadge tone={row.status === 'absent' ? 'bad' : row.status === 'late' ? 'warn' : 'good'}>{row.status}</StatusBadge></li>)}
        </ul>}
      </Panel>
      {(!isTeacher || fees.length > 0) && <Panel title={isTeacher ? 'Pending balances' : 'Fee records'}>
        {!fees.length ? <Empty>No fee records are available.</Empty> : <ul className="divide-y">
          {fees.map((row) => <li key={row.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><span>{row.period_label} · Due {row.due_date}</span><strong>Balance ₹{Number(row.balance).toLocaleString('en-IN')}</strong></li>)}
        </ul>}
        <Link href="/fees" className={secondaryButtonClass + ' mt-4'}>{isTeacher ? 'View pending fees' : 'View payment history and receipts'}</Link>
      </Panel>}
    </div>
  )
}
