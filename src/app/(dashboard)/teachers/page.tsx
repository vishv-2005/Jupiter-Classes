import { provisionAccount, setAccountActive } from '../actions'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, StatusBadge } from '@/components/ui/production'

export default async function TeachersPage() {
  const { supabase, profile } = await requireCurrentProfile(['admin'])
  const { data: accounts, error } = await supabase.from('profiles').select('*').order('role').order('full_name')
  if (error) throw new Error(error.message)

  return (
    <div className="space-y-6">
      <PageTitle title="Accounts and faculty" description="Manage administrator, faculty, and parent accounts. Share temporary passwords through a separate secure channel." />
      <Panel title="Provision account">
        <form action={provisionAccount} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Full name"><input className={inputClass} name="fullName" required maxLength={100} autoComplete="off" /></Field>
          <Field label="Mobile (+91…)"><input className={inputClass} name="phone" required pattern="\+91[0-9]{10}" placeholder="+919876543210" autoComplete="off" /></Field>
          <Field label="Temporary password"><input className={inputClass} name="password" type="password" required minLength={12} maxLength={72} autoComplete="new-password" /></Field>
          <Field label="Role"><select className={inputClass} name="role"><option value="parent_student">Parent</option><option value="teacher">Teacher</option><option value="admin">Administrator</option></select></Field>
          <button className={buttonClass} type="submit">Create verified account</button>
        </form>
      </Panel>
      <Panel title="Account directory">
        {!accounts?.length ? <Empty>No accounts exist.</Empty> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">Phone</th><th className="p-3">Email</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead><tbody>{accounts.map((account) => <tr key={account.id} className="border-b border-slate-100 dark:border-slate-800"><td className="p-3 font-semibold">{account.full_name}</td><td className="p-3 capitalize">{account.role.replace('_', ' ')}</td><td className="p-3">{account.phone ?? '—'}</td><td className="p-3">{account.email ?? '—'}</td><td className="p-3"><StatusBadge tone={account.is_active ? 'good' : 'bad'}>{account.is_active ? 'Active' : 'Disabled'}</StatusBadge></td><td className="p-3">{account.id === profile.id ? <span className="text-xs text-slate-500">Current account</span> : <form action={setAccountActive}><input type="hidden" name="id" value={account.id} /><input type="hidden" name="isActive" value={account.is_active ? 'false' : 'true'} /><button className="portal-text-link" type="submit">{account.is_active ? 'Disable' : 'Enable'}</button></form>}</td></tr>)}</tbody></table></div>}
      </Panel>
    </div>
  )
}
