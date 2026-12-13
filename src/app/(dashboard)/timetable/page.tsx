import { createTimetableSlot, updateBatchSchedule, updateTimetableSlot } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'
import type { Database } from '@/types/database'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
type Slot = Database['public']['Tables']['timetable_slots']['Row']

function SlotFields({ slot }: { slot?: Slot }) {
  return (
    <>
      <Field label="Day"><select className={inputClass} name="weekday" defaultValue={slot?.weekday ?? 1}>{days.map((day, index) => <option key={day} value={index + 1}>{day}</option>)}</select></Field>
      <Field label="Starts"><input className={inputClass} name="startTime" type="time" defaultValue={slot?.start_time.slice(0, 5)} required /></Field>
      <Field label="Ends"><input className={inputClass} name="endTime" type="time" defaultValue={slot?.end_time.slice(0, 5)} required /></Field>
      <Field label="Room"><input className={inputClass} name="room" defaultValue={slot?.room ?? ''} maxLength={80} /></Field>
    </>
  )
}

export default async function TimetablePage() {
  const { supabase, profile } = await requireCurrentProfile()
  const canEdit = profile.role !== 'parent_student'
  const [slotResult, batchResult, names, faculty] = await Promise.all([
    supabase.from('timetable_slots').select('*').eq('is_active', true).order('weekday').order('start_time'),
    supabase.from('batches').select('id, name, schedule_info').eq('is_active', true).order('name'),
    supabase.rpc('timetable_faculty_names'),
    profile.role === 'admin'
      ? supabase.from('profiles').select('id, full_name').eq('role', 'teacher').eq('is_active', true).order('full_name')
      : { data: [], error: null },
  ])
  const error = slotResult.error ?? batchResult.error ?? names.error ?? faculty.error
  if (error) throw new Error(error.message)
  const slots = slotResult.data ?? []
  const batches = batchResult.data ?? []
  const teachers = faculty.data ?? []
  const batchMap = new Map(batches.map((batch) => [batch.id, batch.name]))
  const teacherMap = new Map((names.data ?? []).map((teacher) => [teacher.id, teacher.full_name]))

  return (
    <div className="space-y-6">
      <PageTitle title="Timetable" description={canEdit ? 'Manage class times and schedule notes for your batches.' : 'See class times and schedule updates for your children.'} />
      {canEdit && batches.length > 0 && (profile.role === 'teacher' || teachers.length > 0) && (
        <Panel title="Add a class time">
          <form action={createTimetableSlot} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Field label="Batch"><select className={inputClass} name="batchId" required>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
            {profile.role === 'admin' && <Field label="Teacher"><select className={inputClass} name="teacherId" required>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}</select></Field>}
            <SlotFields />
            <div className="flex items-end"><button className={buttonClass} type="submit">Add class time</button></div>
          </form>
        </Panel>
      )}
      {batches.length > 0 && <Panel title="Batch schedule notes">
        <div className="divide-y">
          {batches.map((batch) => <div className="py-3 first:pt-0 last:pb-0" key={batch.id}>
            <p className="font-semibold">{batch.name}</p>
            {canEdit ? (
              <form action={updateBatchSchedule} className="mt-2 flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={batch.id} />
                <div className="min-w-44 flex-1"><Field label="Schedule note"><input className={inputClass} name="schedule" maxLength={200} defaultValue={batch.schedule_info ?? ''} /></Field></div>
                <button className={secondaryButtonClass}>Save note</button>
              </form>
            ) : <p className="mt-1 text-sm text-slate-600">{batch.schedule_info ?? 'No schedule note.'}</p>}
          </div>)}
        </div>
      </Panel>}
      {slots.length === 0 ? <Empty>No class times are scheduled.</Empty> : days.map((day, index) => {
        const daySlots = slots.filter((slot) => slot.weekday === index + 1)
        if (!daySlots.length) return null
        return <Panel key={day} title={day}>
          <div className="divide-y">
            {daySlots.map((slot) => (
              <div className="space-y-3 py-3 first:pt-0 last:pb-0" key={slot.id}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  <strong>{slot.start_time.slice(0, 5)}–{slot.end_time.slice(0, 5)}</strong>
                  <span>{batchMap.get(slot.batch_id) ?? 'Batch'}</span>
                  <span>{teacherMap.get(slot.teacher_profile_id) ?? 'Teacher'}</span>
                  {slot.room && <StatusBadge>{slot.room}</StatusBadge>}
                </div>
                {(profile.role === 'admin' || profile.role === 'teacher' && slot.teacher_profile_id === profile.id) && (
                  <details>
                    <summary className="portal-text-link cursor-pointer text-sm">Edit class time</summary>
                    <form action={updateTimetableSlot} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <input type="hidden" name="id" value={slot.id} />
                      <SlotFields slot={slot} />
                      <div><button className={buttonClass}>Save changes</button></div>
                    </form>
                  </details>
                )}
              </div>
            ))}
          </div>
        </Panel>
      })}
    </div>
  )
}
