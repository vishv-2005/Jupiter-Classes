import { createFeeRecord, recordFeePayment } from '../actions'
import Link from 'next/link'
import { requireCurrentProfile } from '@/lib/auth-server'
import { buttonClass, Empty, Field, inputClass, PageTitle, Panel, StatusBadge } from '@/components/ui/production'
import { StudentPicker } from '@/components/ui/student-picker'

export default async function FeesPage() {
  const { supabase, profile } = await requireCurrentProfile()
  if (profile.role === 'teacher') {
    const [fees, students, settings] = await Promise.all([
      supabase.rpc('teacher_pending_fees').order('due_date'),
      supabase.from('students').select('id, full_name').eq('is_active', true),
      supabase.rpc('teachers_can_view_fees'),
    ])
    const error = fees.error ?? students.error ?? settings.error
    if (error) throw new Error(error.message)
    const studentNames = new Map(students.data?.map((student) => [student.id, student.full_name]))
    const pending = fees.data ?? []
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
    return (
      <div className="space-y-6">
        <PageTitle title="Pending fees" description="Unpaid balances for students in your assigned batches." />
        <Panel title="Outstanding balances">
          {!settings.data ? <Empty>Faculty access to pending fees is disabled by the institute.</Empty> : !pending.length ? <Empty>No pending fees for your batches.</Empty> : (
            <ul className="divide-y">
              {pending.map((fee) => <li key={fee.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><p className="font-semibold">{studentNames.get(fee.student_id) ?? 'Student'}</p><p className="text-sm text-slate-600">{fee.period_label} · Due {fee.due_date}</p></div>
                <StatusBadge tone={fee.due_date < today ? 'bad' : 'warn'}>₹{Number(fee.balance).toLocaleString('en-IN')}</StatusBadge>
              </li>)}
            </ul>
          )}
        </Panel>
      </div>
    )
  }
  const [{ data: records, error }, { data: students }, { data: payments }] = await Promise.all([
    supabase.from('fee_records').select('*').order('due_date', { ascending: false }),
    supabase.from('students').select('id, full_name, enrollment_number, standard').eq('is_active', true).order('full_name'),
    supabase.from('fee_payments').select('*').order('created_at', { ascending: false }).limit(100),
  ])
  if (error) throw new Error(error.message)
  const studentMap = new Map(students?.map((student) => [student.id, student]))
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const currentPeriod = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', month: 'long', year: 'numeric' }).format(new Date())
  const totalOutstanding = (records ?? []).reduce((sum, record) => sum + Number(record.balance), 0)

  return (
    <div className="space-y-6">
      <PageTitle title={profile.role === 'parent_student' ? 'Fees and receipts' : 'Fee ledger'} description={`Review fee balances and payment receipts. Outstanding ₹${totalOutstanding.toLocaleString('en-IN')}`} />
      {profile.role === 'admin' && students?.length ? (
        <Panel title="Create fee record">
          <form action={createFeeRecord} className="space-y-4">
            <StudentPicker students={students} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Field label="Period"><input className={inputClass} name="period" required placeholder={currentPeriod} maxLength={50} /></Field>
              <Field label="Due date"><input className={inputClass} name="dueDate" type="date" defaultValue={today} required /></Field>
              <Field label="Total (₹)"><input className={inputClass} name="total" type="number" min="0" max="1000000" step="0.01" required /></Field>
              <Field label="Discount (₹)"><input className={inputClass} name="discount" type="number" min="0" max="1000000" step="0.01" defaultValue="0" required /></Field>
            </div>
            <button className={buttonClass} type="submit">Create fee record</button>
          </form>
        </Panel>
      ) : null}
      <Panel title="Fee records">
        {!records?.length ? <Empty>No fee records are available.</Empty> : <div className="space-y-4">{records.map((record) => {
          const student = studentMap.get(record.student_id)
          const effectiveStatus = Number(record.balance) <= 0 ? 'paid' : record.due_date < today ? 'overdue' : Number(record.paid_amount) > 0 ? 'partial' : 'upcoming'
          const tone = effectiveStatus === 'paid' ? 'good' : effectiveStatus === 'overdue' ? 'bad' : 'warn'
          return <article key={record.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{student?.full_name ?? 'Student'}</h3><p className="text-xs text-slate-500">{record.period_label} · Due {record.due_date}</p></div><StatusBadge tone={tone}>{effectiveStatus}</StatusBadge></div><div className="mt-3 grid gap-2 text-sm sm:grid-cols-3"><span>Net ₹{Number(record.net_amount).toLocaleString('en-IN')}</span><span>Paid ₹{Number(record.paid_amount).toLocaleString('en-IN')}</span><strong className="sm:text-right">Balance ₹{Number(record.balance).toLocaleString('en-IN')}</strong></div>{profile.role === 'admin' && Number(record.balance) > 0 ? <form action={recordFeePayment} className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-5"><input type="hidden" name="recordId" value={record.id} /><Field label="Amount"><input className={inputClass} name="amount" type="number" min="0.01" max={Number(record.balance)} step="0.01" required /></Field><Field label="Mode"><select className={inputClass} name="mode"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option><option value="online">Online</option></select></Field><Field label="Date"><input className={inputClass} name="paymentDate" type="date" defaultValue={today} max={today} required /></Field><Field label="Reference"><input className={inputClass} name="notes" maxLength={250} /></Field><div className="flex items-end"><button className={buttonClass} type="submit">Record payment</button></div></form> : null}</article>
        })}</div>}
      </Panel>
      <Panel title="Recent receipts">
        {!payments?.length ? <Empty>No payments have been recorded.</Empty> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="p-3">Receipt</th><th className="p-3">Date</th><th className="p-3">Amount</th><th className="p-3">Mode</th><th className="p-3">Notes</th><th className="p-3">PDF</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.id} className="border-b border-slate-100 dark:border-slate-800"><td className="p-3 font-mono text-xs">{payment.receipt_number}</td><td className="p-3">{payment.payment_date}</td><td className="p-3 font-semibold">₹{Number(payment.amount).toLocaleString('en-IN')}</td><td className="p-3 capitalize">{payment.payment_mode.replace('_', ' ')}</td><td className="p-3">{payment.notes ?? '—'}</td><td className="p-3"><Link className="portal-text-link" href={`/api/receipts/${payment.id}`}>Download</Link></td></tr>)}</tbody></table></div>}
      </Panel>
    </div>
  )
}
