import ExcelJS from 'exceljs'
import { NextResponse } from 'next/server'
import { requireCurrentProfile } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function GET() {
  await requireCurrentProfile(['admin'])
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Students')
  sheet.columns = [
    { header: 'Enrollment Number', key: 'enrollment', width: 22 },
    { header: 'Student Full Name', key: 'name', width: 30 },
    { header: 'Standard', key: 'standard', width: 12 },
    { header: 'Board', key: 'board', width: 20 },
    { header: 'School Name', key: 'school', width: 32 },
    { header: 'Parent Phone', key: 'phone', width: 20 },
    { header: 'Admission Date', key: 'date', width: 18 },
  ]
  sheet.addRow({ enrollment: 'JC-1001', name: 'Example Student', standard: '10', board: 'GSEB', school: 'Example School', phone: '+919876543210', date: '2026-11-03' })
  sheet.getRow(1).font = { bold: true }
  sheet.views = [{ state: 'frozen', ySplit: 1 }]
  const buffer = await workbook.xlsx.writeBuffer()
  return new NextResponse(Buffer.from(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="Jupiter_Classes_Student_Import_Template.xlsx"',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
