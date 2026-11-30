import Link from 'next/link'
import { createTest, saveTestMarks } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'

export default async function TestsPage({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  const query = await searchParams
  const { supabase, profile } = await requireCurrentProfile()
  const [{ data: batches }, { data: tests, error }] = await Promise.all([
    supabase.from('batches').select('id, name').eq('is_active', true).order('name'),
    supabase.from('tests').select('*').order('test_date', { ascending: false }),
  ])
  if (error) throw new Error(error.message)
  const activeTest = tests?.find((test) => test.id === query.test)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

  let students: Array<{ id: string; full_name: string; enrollment_number: string | null }> = []
  let marks: Array<{ student_id: string; marks_obtained: number | null; is_absent: boolean }> = []
  if (activeTest) {
    const { data: enrollments } = await supabase.from('batch_students').select('student_id').eq('batch_id', activeTest.batch_id).eq('is_active', true)
    const ids = enrollments?.map((row) => row.student_id) ?? []
    if (ids.length) {
      const [studentResult, markResult] = await Promise.all([
        supabase.from('students').select('id, full_name, enrollment_number').in('id', ids).order('full_name'),
        supabase.from('test_marks').select('student_id, marks_obtained, is_absent').eq('test_id', activeTest.id),
      ])
      students = studentResult.data ?? []
      marks = markResult.data ?? []
    }
  }
  const markMap = new Map(marks.map((mark) => [mark.student_id, mark]))

  return (
    <div className="space-y-6">
      <PageTitle title="Tests and marks" description={profile.role === 'parent_student' ? 'View results published for your children.' : 'Schedule tests and publish results for your batches.'} />
      {profile.role !== 'parent_student' && batches?.length ? (
        <Panel title="Schedule test">
          <form action={createTest} className="grid gap-4 md:grid-cols-4">
            <Field label="Batch"><select className={inputClass} name="batchId" required>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
            <Field label="Title"><input className={inputClass} name="title" required maxLength={150} /></Field>
            <Field label="Date"><input className={inputClass} name="testDate" type="date" defaultValue={today} required /></Field>
            <Field label="Maximum marks"><input className={inputClass} name="totalMarks" type="number" min="1" max="10000" step="0.01" defaultValue="50" required /></Field>
            <button className={buttonClass} type="submit">Create test</button>
          </form>
        </Panel>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
        <Panel title="Tests">
          {!tests?.length ? <Empty>No tests are visible.</Empty> : <div className="space-y-2">{tests.map((test) => <Link key={test.id} href={`/tests?test=${test.id}`} className={`block rounded-lg border p-3 text-sm transition hover:border-orange-400 ${activeTest?.id === test.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/20' : 'border-slate-200 dark:border-slate-800'}`}><strong>{test.title}</strong><div className="mt-1 text-xs text-slate-500">{test.test_date} · {Number(test.total_marks)} marks</div></Link>)}</div>}
        </Panel>
        <Panel title={activeTest?.title ?? 'Select a test'}>
          {!activeTest ? <Empty>Select a test to view its score sheet.</Empty> : !students.length ? <Empty>No active students are enrolled in this test’s batch.</Empty> : profile.role === 'parent_student' ? (
            <div className="space-y-3">{students.map((student) => { const mark = markMap.get(student.id); return <div key={student.id} className="flex justify-between border-b py-3"><span>{student.full_name}</span><StatusBadge tone={mark?.is_absent ? 'warn' : mark ? 'good' : 'neutral'}>{mark?.is_absent ? 'Absent' : mark ? `${mark.marks_obtained} / ${Number(activeTest.total_marks)}` : 'Not published'}</StatusBadge></div> })}</div>
          ) : (
            <form action={saveTestMarks}>
              <input type="hidden" name="testId" value={activeTest.id} />
              <p className="mb-3 text-xs text-slate-500">Enter a number from 0 to {Number(activeTest.total_marks)}, or A for absent.</p>
              <div className="space-y-3">{students.map((student) => { const mark = markMap.get(student.id); return <div key={student.id} className="grid items-center gap-3 border-b py-3 sm:grid-cols-[1fr_10rem]"><div><strong>{student.full_name}</strong><div className="font-mono text-xs text-slate-500">{student.enrollment_number}</div></div><input className={inputClass} name={`mark:${student.id}`} defaultValue={mark?.is_absent ? 'A' : mark?.marks_obtained ?? ''} required /></div> })}</div>
              <button className={`${buttonClass} mt-4`} type="submit">Publish marks</button>
            </form>
          )}
        </Panel>
      </div>
      {activeTest ? <Link href="/tests" className={secondaryButtonClass}>Close score sheet</Link> : null}
    </div>
  )
}
