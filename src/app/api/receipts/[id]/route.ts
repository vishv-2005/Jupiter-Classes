import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { NextResponse } from 'next/server'
import { requireCurrentProfile } from '@/lib/auth-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase } = await requireCurrentProfile(['admin', 'parent_student'])
  const { data: payment, error } = await supabase.from('fee_payments').select('*').eq('id', id).maybeSingle()
  if (error || !payment) return new NextResponse('Receipt not found', { status: 404 })
  const [{ data: fee }, { data: settings }, { data: feePayments, error: paymentsError }] = await Promise.all([
    supabase.from('fee_records').select('*').eq('id', payment.fee_record_id).single(),
    supabase.from('institute_settings').select('*').limit(1).maybeSingle(),
    supabase
      .from('fee_payments')
      .select('id, amount, created_at')
      .eq('fee_record_id', payment.fee_record_id)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true }),
  ])
  if (!fee || paymentsError || !feePayments) return new NextResponse('Fee record not found', { status: 404 })
  const { data: student } = await supabase.from('students').select('*').eq('id', fee.student_id).single()
  if (!student) return new NextResponse('Student not found', { status: 404 })

  const doc = new jsPDF({ unit: 'mm', format: 'a5' })
  let paidThroughReceipt = 0
  for (const entry of feePayments) {
    paidThroughReceipt += Number(entry.amount)
    if (entry.id === payment.id) break
  }
  const balanceAfterPayment = Math.max(0, Number(fee.net_amount) - paidThroughReceipt)
  const width = doc.internal.pageSize.getWidth()
  doc.setFillColor(27, 42, 74)
  doc.rect(0, 0, width, 30, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text(settings?.name ?? 'Jupiter Classes', width / 2, 12, { align: 'center' })
  doc.setFontSize(9)
  doc.text(settings?.address ?? 'Padra, Vadodara, Gujarat', width / 2, 19, { align: 'center' })
  doc.text('OFFICIAL FEE RECEIPT', width / 2, 26, { align: 'center' })
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(10)
  doc.text(`Receipt: ${payment.receipt_number ?? payment.id}`, 10, 40)
  doc.text(`Payment date: ${payment.payment_date}`, width - 10, 40, { align: 'right' })
  doc.text(`Student: ${student.full_name}`, 10, 48)
  doc.text(`Enrollment: ${student.enrollment_number ?? '—'}`, 10, 55)
  doc.text(`Class: Standard ${student.standard} · ${student.board}`, 10, 62)
  autoTable(doc, {
    startY: 70,
    head: [['Period', 'Net fee', 'This payment', 'Balance after payment']],
    body: [[
      fee.period_label,
      `INR ${Number(fee.net_amount).toLocaleString('en-IN')}`,
      `INR ${Number(payment.amount).toLocaleString('en-IN')}`,
      `INR ${balanceAfterPayment.toLocaleString('en-IN')}`,
    ]],
    headStyles: { fillColor: [27, 42, 74] },
  })
  doc.setFontSize(9)
  doc.text(`Mode: ${payment.payment_mode.replace('_', ' ').toUpperCase()}`, 10, 105)
  if (payment.notes) doc.text(`Reference: ${payment.notes.slice(0, 100)}`, 10, 112)
  doc.setTextColor(100, 116, 139)
  doc.setFontSize(8)
  doc.text('Computer-generated receipt. Verify against the online fee ledger.', width / 2, 195, { align: 'center' })
  const bytes = doc.output('arraybuffer')
  const filename = (payment.receipt_number ?? `receipt-${payment.id}`).replace(/[^A-Za-z0-9_-]/g, '_')
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
