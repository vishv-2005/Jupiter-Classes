import { assignBatchTeacher, createBatch, enrollStudent, unassignBatchTeacher } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, StatusBadge } from '@/components/ui/production'

export default async function BatchesPage() {
  const { supabase, profile } = await requireCurrentProfile()
  const [{ data: batches, error }, { data: teachers }, { data: students }, { data: enrollments }, { data: assignments }] = await Promise.all([
    supabase.from('batches').select('*').order('standard').order('name'),
    supabase.from('profiles').select('id, full_name').eq('role', 'teacher').eq('is_active', true).order('full_name'),
    profile.role === 'admin' ? supabase.from('students').select('id, full_name, enrollment_number').eq('is_active', true).order('full_name') : Promise.resolve({ data: [] }),
    supabase.from('batch_students').select('batch_id, student_id').eq('is_active', true),
    profile.role === 'admin' ? supabase.from('batch_teachers').select('id, batch_id, teacher_profile_id') : { data: [] },
  ])
  if (error) throw new Error(error.message)
  const faculty = new Map(teachers?.map((teacher) => [teacher.id, teacher.full_name]))
  const batchNames = new Map(batches?.map((batch) => [batch.id, batch.name]))

  return (
    <div className="space-y-6">
      <PageTitle title="Batches" description="View class batches, schedules, and enrollment." />
      {profile.role === 'admin' ? (
        <Panel title="Create batch">
          <form action={createBatch} className="grid gap-4 md:grid-cols-3">
            <Field label="Batch name"><input className={inputClass} name="name" required maxLength={120} /></Field>
            <Field label="Standard"><select className={inputClass} name="standard">{['5','6','7','8','9','10'].map((v) => <option key={v}>{v}</option>)}</select></Field>
            <Field label="Board"><select className={inputClass} name="board"><option>GSEB</option><option>English Medium</option></select></Field>
            <Field label="Lead teacher"><select className={inputClass} name="teacherId"><option value="">Unassigned</option>{teachers?.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}</select></Field>
            <Field label="Schedule summary"><input className={inputClass} name="scheduleInfo" maxLength={200} placeholder="Mon–Sat, 07:00–08:30" /></Field>
            <Field label="Capacity"><input className={inputClass} name="maxStudents" type="number" min="1" max="200" defaultValue="40" required /></Field>
            <button className={buttonClass} type="submit">Create batch</button>
          </form>
        </Panel>
      ) : null}
      {profile.role === 'admin' && batches?.length && teachers?.length ? (
        <Panel title="Teacher assignments">
          <form action={assignBatchTeacher} className="grid gap-4 md:grid-cols-3">
            <Field label="Batch"><select className={inputClass} name="batchId" required>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
            <Field label="Teacher"><select className={inputClass} name="teacherId" required>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}</select></Field>
            <div className="flex items-end"><button className={buttonClass}>Assign teacher</button></div>
          </form>
          <ul className="mt-4 divide-y">
            {assignments?.map((assignment) => <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span><strong>{faculty.get(assignment.teacher_profile_id) ?? 'Inactive teacher'}</strong> · {batchNames.get(assignment.batch_id) ?? 'Batch'}</span>
              <form action={unassignBatchTeacher}><input type="hidden" name="id" value={assignment.id} /><button className="portal-text-link" aria-label={`Remove assignment for ${faculty.get(assignment.teacher_profile_id) ?? 'inactive teacher'}`}>Remove</button></form>
            </li>)}
          </ul>
        </Panel>
      ) : null}
      {profile.role === 'admin' && batches?.length && students?.length ? (
        <Panel title="Enroll student in batch">
          <form action={enrollStudent} className="grid gap-4 md:grid-cols-3">
            <Field label="Batch"><select className={inputClass} name="batchId" required>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
            <Field label="Student"><select className={inputClass} name="studentId" required>{students.map((student) => <option key={student.id} value={student.id}>{student.full_name} · {student.enrollment_number}</option>)}</select></Field>
            <div className="flex items-end"><button className={buttonClass} type="submit">Enroll</button></div>
          </form>
        </Panel>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {!batches?.length ? <Empty>No batches are available for this account.</Empty> : batches.map((batch) => {
          const count = enrollments?.filter((row) => row.batch_id === batch.id).length ?? 0
          return <Panel key={batch.id} title={batch.name}><div className="space-y-3 text-sm"><div className="flex justify-between"><span>Class</span><strong>Std {batch.standard} · {batch.board}</strong></div><div className="flex justify-between"><span>Schedule</span><span>{batch.schedule_info ?? 'Not set'}</span></div><div className="flex justify-between"><span>Enrollment</span><span>{count} / {batch.max_students ?? '—'}</span></div><StatusBadge tone={batch.is_active ? 'good' : 'neutral'}>{batch.is_active ? 'Active' : 'Inactive'}</StatusBadge></div></Panel>
        })}
      </div>
    </div>
  )
}
