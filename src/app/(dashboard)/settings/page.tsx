import Link from 'next/link'
import { updateInstituteSettings } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, secondaryButtonClass } from '@/components/ui/production'

export default async function SettingsPage() {
  const { supabase } = await requireCurrentProfile(['admin'])
  const [{ data: settings, error }, { data: audit }] = await Promise.all([
    supabase.from('institute_settings').select('*').limit(1).maybeSingle(),
    supabase.from('fee_audit_log').select('*').order('changed_at', { ascending: false }).limit(50),
  ])
  if (error) throw new Error(error.message)
  if (!settings) throw new Error('Institute settings row is missing. Apply migration 002_production_hardening.sql.')

  return (
    <div className="space-y-6">
      <PageTitle title="Institute settings" description="Manage the institute profile, review financial changes, and export records." action={<Link href="/api/export" className={secondaryButtonClass}>Export records to Excel</Link>} />
      <Panel title="Institute profile">
        <form action={updateInstituteSettings} className="grid gap-4 md:grid-cols-2">
          <input type="hidden" name="id" value={settings.id} />
          <Field label="Institute name"><input className={inputClass} name="name" defaultValue={settings.name} required maxLength={120} /></Field>
          <Field label="Academic year"><input className={inputClass} name="academicYear" defaultValue={settings.current_academic_year} required maxLength={20} /></Field>
          <Field label="Address"><input className={inputClass} name="address" defaultValue={settings.address ?? ''} maxLength={250} /></Field>
          <Field label="Phone"><input className={inputClass} name="phone" defaultValue={settings.phone ?? ''} maxLength={30} /></Field>
          <Field label="Email"><input className={inputClass} name="email" type="email" defaultValue={settings.email ?? ''} maxLength={150} /></Field>
          <label className="flex items-center gap-2 text-sm"><input name="allowTeachersFeeView" type="checkbox" defaultChecked={settings.allow_teachers_fee_view} /> Show teachers pending balances for their assigned students</label>
          <button className={buttonClass} type="submit">Save settings</button>
        </form>
      </Panel>
      <Panel title="Financial change history">
        {!audit?.length ? <Empty>No financial changes have been recorded.</Empty> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="p-3">Time</th><th className="p-3">Action</th><th className="p-3">Record</th><th className="p-3">Changed by</th></tr></thead><tbody>{audit.map((entry) => <tr key={entry.id} className="border-b border-slate-100 dark:border-slate-800"><td className="p-3">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(entry.changed_at))}</td><td className="p-3">{entry.action}</td><td className="p-3 font-mono text-xs">{entry.fee_record_id ?? '—'}</td><td className="p-3 font-mono text-xs">{entry.changed_by ?? 'system'}</td></tr>)}</tbody></table></div>}
      </Panel>
    </div>
  )
}
