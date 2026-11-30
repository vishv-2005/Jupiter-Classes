import Link from 'next/link'
import { createStudent, importStudentWorkbook, setStudentActive } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'

export default async function StudentsPage() {
  const { supabase, profile } = await requireCurrentProfile()
  const [{ data: students, error }, { data: parents }] = await Promise.all([
    supabase.from('students').select('*').order('full_name'),
    profile.role === 'admin'
      ? supabase.from('profiles').select('id, full_name, phone').eq('role', 'parent_student').eq('is_active', true).order('full_name')
      : Promise.resolve({ data: [] }),
  ])
  if (error) throw new Error(error.message)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

  return (
    <div className="space-y-6">
      <PageTitle title={profile.role === 'parent_student' ? 'My children' : 'Students'} description="View student profiles and enrollment details." />

      {profile.role === 'admin' ? (
        <Panel title="Enroll student">
          {parents?.length ? (
            <form action={createStudent} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Enrollment number"><input className={inputClass} name="enrollmentNumber" required maxLength={30} /></Field>
              <Field label="Full name"><input className={inputClass} name="fullName" required maxLength={100} /></Field>
              <Field label="Parent account">
                <select className={inputClass} name="parentProfileId" required>
                  <option value="">Select parent</option>
                  {parents.map((parent) => <option key={parent.id} value={parent.id}>{parent.full_name} · {parent.phone}</option>)}
                </select>
              </Field>
              <Field label="Standard">
                <select className={inputClass} name="standard">{['5','6','7','8','9','10'].map((value) => <option key={value}>{value}</option>)}</select>
              </Field>
              <Field label="Board"><select className={inputClass} name="board"><option>GSEB</option><option>English Medium</option></select></Field>
              <Field label="School"><input className={inputClass} name="schoolName" maxLength={150} /></Field>
              <Field label="Admission date"><input className={inputClass} name="admissionDate" type="date" defaultValue={today} required /></Field>
              <div className="flex items-end"><button className={buttonClass} type="submit">Enroll student</button></div>
            </form>
          ) : <Empty>Create a parent account in <Link className="portal-text-link" href="/teachers">Accounts and faculty</Link> before enrolling a student.</Empty>}
        </Panel>
      ) : null}
      {profile.role === 'admin' ? (
        <Panel title="Bulk import students">
          <form action={importStudentWorkbook} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field label="Excel workbook (.xlsx, maximum 2 MB)"><input className={inputClass} name="workbook" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required /></Field>
            <button className={buttonClass} type="submit">Validate and import</button>
            <Link className={secondaryButtonClass} href="/api/import-template">Download template</Link>
          </form>
          <p className="mt-3 text-sm text-slate-500">The portal checks every row and parent account before adding any students.</p>
        </Panel>
      ) : null}

      <Panel title={`Student records (${students?.length ?? 0})`}>
        {!students?.length ? <Empty>{profile.role === 'parent_student' ? 'No students are linked to this account.' : 'No student records are available.'}</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500"><tr><th className="p-3">Enrollment</th><th className="p-3">Student</th><th className="p-3">Class</th><th className="p-3">School</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="p-3 font-mono text-xs">{student.enrollment_number ?? '—'}</td>
                    <td className="p-3 font-semibold">{student.full_name}</td>
                    <td className="p-3">Std {student.standard} · {student.board}</td>
                    <td className="p-3">{student.school_name ?? '—'}</td>
                    <td className="p-3"><StatusBadge tone={student.is_active ? 'good' : 'neutral'}>{student.is_active ? 'Active' : 'Archived'}</StatusBadge></td>
                    <td className="p-3"><div className="flex gap-2"><Link className={secondaryButtonClass} href={`/students/${student.id}`}>View</Link>{profile.role === 'admin' ? <form action={setStudentActive}><input type="hidden" name="id" value={student.id} /><input type="hidden" name="isActive" value={String(!student.is_active)} /><button className={secondaryButtonClass} type="submit">{student.is_active ? 'Archive' : 'Restore'}</button></form> : null}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}
