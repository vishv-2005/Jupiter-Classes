import Link from 'next/link'
import { requireCurrentProfile } from '@/lib/auth-server'
import { Empty, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'
import { calculateAttendanceRate, calculateRiskReasons, calculateScoreAverage } from '@/lib/business-rules'

export default async function AnalyticsPage() {
  const { supabase, profile } = await requireCurrentProfile()
  const isParent = profile.role === 'parent_student'
  // Server-rendered analytics intentionally uses the request-time clock.
  // eslint-disable-next-line react-hooks/purity
  const cutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const results = await Promise.all([
    supabase.from('students').select('id, full_name, enrollment_number').eq('is_active', true).order('full_name'),
    supabase.from('attendance').select('student_id, status').gte('date', cutoff),
    supabase.from('test_marks').select('student_id, test_id, marks_obtained, is_absent'),
    supabase.from('tests').select('id, total_marks'),
    profile.role === 'admin' ? supabase.from('fee_records').select('student_id, balance, due_date').gt('balance', 0) :
      profile.role === 'teacher' ? supabase.rpc('teacher_pending_fees') : { data: [], error: null },
  ])
  const error = results.find((result) => result.error)?.error
  if (error) throw new Error(error.message)
  const [{ data: students }, { data: attendance }, { data: marks }, { data: tests }, { data: fees }] = results
  const testMap = new Map(tests?.map((test) => [test.id, Number(test.total_marks)]))
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const progress = (students ?? []).map((student) => {
    const studentAttendance = attendance?.filter((row) => row.student_id === student.id) ?? []
    const attendanceRate = calculateAttendanceRate(studentAttendance.map((row) => row.status))
    const scoredMarks = (marks ?? []).filter((row) => row.student_id === student.id)
    const scoreAverage = calculateScoreAverage(scoredMarks, testMap)
    const overdue = (fees ?? []).filter((row) => row.student_id === student.id && row.due_date < today).reduce((sum, row) => sum + Number(row.balance), 0)
    const reasons = calculateRiskReasons({ attendanceRate, scoreAverage, overdueBalance: overdue })
    return { ...student, attendanceRate, scoreAverage, overdue, reasons }
  })
  const risks = progress.filter((student) => student.reasons.length).sort((a, b) => b.reasons.length - a.reasons.length)

  if (isParent) return (
    <div className="space-y-6">
      <PageTitle title="Child progress" description="Attendance over the last 60 days and averages from published marks." />
      {!progress.length ? <Empty>No children are linked to this account.</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {progress.map((student) => <Panel key={student.id} title={student.full_name}>
            <dl className="mb-4 grid grid-cols-2 gap-4 text-sm">
              <div><dt>Attendance</dt><dd className="text-xl font-semibold">{student.attendanceRate === null ? 'No records' : `${student.attendanceRate}%`}</dd></div>
              <div><dt>Average marks</dt><dd className="text-xl font-semibold">{student.scoreAverage === null ? 'No results' : `${student.scoreAverage}%`}</dd></div>
            </dl>
            <Link href={`/students/${student.id}`} className={secondaryButtonClass}>View student record</Link>
          </Panel>)}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <PageTitle title="Performance and risk" description="Review attendance, test results, and overdue fees for students who may need support." />
      <div className="grid gap-4 sm:grid-cols-3"><Panel title="Visible students"><p className="text-2xl font-bold">{students?.length ?? 0}</p></Panel><Panel title="Students requiring review"><p className="text-2xl font-bold">{risks.length}</p></Panel><Panel title="Review thresholds"><p className="text-sm">Attendance &lt;75% · Average &lt;40% · overdue balance</p></Panel></div>
      <Panel title="Early-warning queue">
        {!risks.length ? <Empty>No students need follow-up at this time.</Empty> : <div className="space-y-3">{risks.map((student) => <article key={student.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">{student.full_name}</h2><p className="font-mono text-xs text-slate-500">{student.enrollment_number}</p><div className="mt-2 flex flex-wrap gap-2">{student.reasons.map((reason) => <StatusBadge key={reason} tone={student.reasons.length > 1 ? 'bad' : 'warn'}>{reason}</StatusBadge>)}</div></div><Link href={`/students/${student.id}`} className={secondaryButtonClass}>Review record</Link></article>)}</div>}
      </Panel>
        <Panel title="Student progress">
          {!progress.length ? <Empty>No students are available.</Empty> : <ul className="divide-y">{progress.map((student) => (
            <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={student.id}>
              <Link className="portal-text-link" href={`/students/${student.id}`}>{student.full_name}</Link>
              <div className="flex flex-wrap gap-2">
                <StatusBadge>{student.attendanceRate === null ? 'No attendance records' : `${student.attendanceRate}% attendance`}</StatusBadge>
                <StatusBadge>{student.scoreAverage === null ? 'No published marks' : `${student.scoreAverage}% average`}</StatusBadge>
              </div>
            </li>
          ))}</ul>}
        </Panel>
    </div>
  )
}
