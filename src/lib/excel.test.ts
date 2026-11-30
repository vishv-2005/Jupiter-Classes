// @vitest-environment node

import ExcelJS from 'exceljs'
import { describe, expect, it } from 'vitest'

describe('ExcelJS compatibility', () => {
  it('round-trips the student import schema with the patched dependency graph', async () => {
    const source = new ExcelJS.Workbook()
    const sheet = source.addWorksheet('Students')
    sheet.addRow(['Enrollment Number', 'Student Full Name', 'Standard', 'Board', 'Parent Phone', 'Admission Date'])
    sheet.addRow(['JC-001', 'Example Student', '10', 'GSEB', '9876543210', '2026-06-01'])

    const bytes = await source.xlsx.writeBuffer()
    const loaded = new ExcelJS.Workbook()
    await loaded.xlsx.load(bytes)

    expect(loaded.worksheets[0].getRow(2).getCell(1).text).toBe('JC-001')
    expect(loaded.worksheets[0].getRow(2).getCell(2).text).toBe('Example Student')
  })
})
