import { archiveAnnouncement, createAnnouncement } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass, StatusBadge } from '@/components/ui/production'

export default async function NoticesPage() {
  const { supabase, profile } = await requireCurrentProfile()
  const [{ data: notices, error }, { data: batches }, { data: authors }] = await Promise.all([
    supabase.from('announcements').select('*').eq('is_active', true).order('created_at', { ascending: false }),
    supabase.from('batches').select('id, name').eq('is_active', true).order('name'),
    supabase.from('profiles').select('id, full_name'),
  ])
  if (error) throw new Error(error.message)
  const authorMap = new Map(authors?.map((author) => [author.id, author.full_name]))

  return (
    <div className="space-y-6">
      <PageTitle title="Notices" description="View announcements from the institute." />
      {profile.role !== 'parent_student' ? (
        <Panel title="Publish announcement">
          <form action={createAnnouncement} className="grid gap-4 md:grid-cols-2">
            <Field label="Title"><input className={inputClass} name="title" required maxLength={150} /></Field>
            <Field label="Audience"><select className={inputClass} name="targetRole"><option value="">Everyone</option><option value="parent_student">Parents</option><option value="teacher">Teachers</option></select></Field>
            <Field label="Batch"><select className={inputClass} name="targetBatchId"><option value="">All accessible batches</option>{batches?.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></Field>
            <Field label="Message"><textarea className={inputClass} name="body" required maxLength={5000} rows={4} /></Field>
            <button className={buttonClass} type="submit">Publish</button>
          </form>
        </Panel>
      ) : null}
      <Panel title="Published announcements">
        {!notices?.length ? <Empty>No announcements are available.</Empty> : <div className="space-y-4">{notices.map((notice) => <article key={notice.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-950 dark:text-white">{notice.title}</h2><p className="mt-1 text-xs text-slate-500">{authorMap.get(notice.created_by ?? '') ?? 'Jupiter Classes'} · {new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(notice.created_at))}</p></div><div className="flex gap-2"><StatusBadge>{notice.target_role?.replace('_', ' ') ?? 'Everyone'}</StatusBadge>{profile.role === 'admin' ? <form action={archiveAnnouncement}><input type="hidden" name="id" value={notice.id} /><button type="submit" className={secondaryButtonClass}>Archive</button></form> : null}</div></div><p className="mt-4 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{notice.body}</p></article>)}</div>}
      </Panel>
    </div>
  )
}
