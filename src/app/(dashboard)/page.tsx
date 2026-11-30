import Link from 'next/link'
import { CalendarCheck2, CalendarDays, ChartNoAxesCombined, ClipboardList, IndianRupee, Layers, Users, type LucideIcon } from 'lucide-react'
import { requireCurrentProfile } from '@/lib/auth-server'
import { Empty, PageTitle, Panel, StatusBadge } from '@/components/ui/production'

export default async function DashboardPage() {
  const { supabase, profile } = await requireCurrentProfile()
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const isParent = profile.role === 'parent_student'
  const isTeacher = profile.role === 'teacher'

  const [studentsResult, batchesResult, attendanceResult, feesResult, noticesResult] = await Promise.all([
    supabase.from('students').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('batches').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('attendance').select('status').eq('date', today),
    isTeacher ? supabase.rpc('teacher_pending_fees') : supabase.from('fee_records').select('paid_amount, balance'),
    supabase.from('announcements').select('id, title, created_at').eq('is_active', true).order('created_at', { ascending: false }).limit(5),
  ])

  const attendance = attendanceResult.data ?? []
  const present = attendance.filter((row) => row.status === 'present' || row.status === 'late').length
  const attendanceRate = attendance.length ? Math.round((present / attendance.length) * 100) : null
  const fees = feesResult.data ?? []
  const collected = fees.reduce((sum, row) => sum + ('paid_amount' in row ? Number(row.paid_amount) : 0), 0)
  const outstanding = fees.reduce((sum, row) => sum + Number(row.balance), 0)

  return (
    <div className="space-y-6">
      <PageTitle
        title={`Welcome, ${profile.full_name}`}
        description={isTeacher ? 'Manage your assigned batches and review student progress.' : isParent ? 'Follow your children’s classes, progress, and fees.' : 'An overview of your institute records.'}
      />

      <div className="portal-metrics">
        <Metric Icon={Users} label={isParent ? 'Linked students' : 'Active students'} value={studentsResult.count ?? 0} />
        <Metric Icon={Layers} label="Batches" value={batchesResult.count ?? 0} />
        <Metric Icon={CalendarCheck2} label="Today’s attendance" value={attendanceRate === null ? 'Not marked' : `${attendanceRate}%`} />
        <Metric Icon={IndianRupee} label="Outstanding fees" value={`₹${outstanding.toLocaleString('en-IN')}`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={isTeacher ? 'Teaching tools' : 'Quick access'}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link className="portal-quick-link" href="/attendance"><CalendarCheck2 size={18} aria-hidden="true" />{isParent ? 'View attendance' : 'Mark attendance'}</Link>
            <Link className="portal-quick-link" href="/tests"><ClipboardList size={18} aria-hidden="true" />{isTeacher ? 'Publish marks' : 'Tests and marks'}</Link>
            <Link className="portal-quick-link" href="/fees"><IndianRupee size={18} aria-hidden="true" />{isTeacher ? 'Pending fees' : isParent ? 'Fees and receipts' : 'Fee ledger'}</Link>
            <Link className="portal-quick-link" href="/students"><Users size={18} aria-hidden="true" />{isParent ? 'My children' : 'Student records'}</Link>
            <Link className="portal-quick-link" href="/timetable"><CalendarDays size={18} aria-hidden="true" />{isTeacher ? 'Manage timetable' : 'Timetable'}</Link>
            <Link className="portal-quick-link" href="/analytics"><ChartNoAxesCombined size={18} aria-hidden="true" />{isParent ? 'Child progress' : 'Student analytics'}</Link>
          </div>
          {!isTeacher && <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
            <span>{isParent ? 'Fees paid' : 'Recorded fee collection'}</span>
            <strong>₹{collected.toLocaleString('en-IN')}</strong>
          </div>}
        </Panel>

        <Panel title="Latest notices">
          <div className="space-y-3">
            {(noticesResult.data ?? []).map((notice) => (
              <div key={notice.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{notice.title}</span>
                <StatusBadge>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(notice.created_at))}</StatusBadge>
              </div>
            ))}
            {!noticesResult.data?.length ? <Empty>No active notices.</Empty> : null}
          </div>
        </Panel>
      </div>
    </div>
  )
}

function Metric({ Icon, label, value }: { Icon: LucideIcon; label: string; value: string | number }) {
  return (
    <div className="portal-panel portal-metric">
      <span className="portal-metric-icon"><Icon size={19} aria-hidden="true" /></span>
      <div><p>{label}</p><strong>{value}</strong></div>
    </div>
  )
}
