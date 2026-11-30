import ExcelJS from 'exceljs'
import { NextResponse } from 'next/server'
import { requireCurrentProfile } from '@/lib/auth-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const { supabase } = await requireCurrentProfile(['admin'])
  const tables = [
    'profiles', 'students', 'batches', 'batch_students', 'batch_teachers',
    'attendance', 'tests', 'test_marks', 'fee_records', 'fee_payments',
    'announcements', 'timetable_slots', 'institute_settings',
  ] as const
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Jupiter Classes'
  workbook.created = new Date()

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*')
    if (error) throw new Error(`Export ${table}: ${error.message}`)
    const worksheet = workbook.addWorksheet(table.slice(0, 31))
    const rows = data ?? []
    if (!rows.length) {
      worksheet.addRow(['No records'])
      continue
    }
    const columns = Object.keys(rows[0])
    worksheet.columns = columns.map((key) => ({ header: key, key, width: Math.min(40, Math.max(14, key.length + 2)) }))
    for (const row of rows) {
      worksheet.addRow(Object.fromEntries(columns.map((key) => {
        const value = row[key as keyof typeof row]
        return [key, value !== null && typeof value === 'object' ? JSON.stringify(value) : value]
      })))
    }
    worksheet.getRow(1).font = { bold: true }
    worksheet.autoFilter = { from: 'A1', to: worksheet.getCell(1, columns.length).address }
    worksheet.views = [{ state: 'frozen', ySplit: 1 }]
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  return new NextResponse(Buffer.from(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="Jupiter_Classes_Records_${date}.xlsx"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
