import { spawnSync } from 'node:child_process'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'

const project = fileURLToPath(new URL('../', import.meta.url))
const folder = path.join(project, 'Batches')
const filePattern = /^(?:STD )?(10|[5-9])(?:TH)?(?: (AFTERNOON|EVENING))?\.xlsx$/i

function contactNumber(value) {
  const match = value.replace(/[\s()-]/g, '').match(/^(?:\+?91)?([6-9]\d{9})$/)
  return match ? `+91${match[1]}` : null
}

async function readBatch(file) {
  const match = file.match(filePattern)
  if (!match) throw new Error(`Unrecognized roster file name: ${file}`)
  const standard = match[1]
  const period = match[2]?.toLowerCase()
  const batchName = period ? `Std ${standard} ${period[0].toUpperCase()}${period.slice(1)}` : `Std ${standard}`
  const batchCode = [standard, period].filter(Boolean).join('-').toUpperCase()
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(path.join(folder, file))
  const [sheet] = workbook.worksheets
  if (workbook.worksheets.length !== 1 || sheet.getCell('B1').text.trim().toUpperCase() !== 'NAME') {
    throw new Error(`Unexpected worksheet layout in ${file}`)
  }
  const students = new Map()
  let blankNames = 0
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return
    const serial = row.getCell(1).text.trim()
    const name = row.getCell(2).text.trim().replace(/\s+/g, ' ')
    if (!name) {
      blankNames++
      return
    }
    if (!/^[1-9]\d{0,5}$/.test(serial) || students.has(serial) || name.length < 2 || name.length > 100) {
      throw new Error(`Invalid or duplicate roster entry in ${file}, row ${rowNumber}`)
    }
    const primary = contactNumber(row.getCell(3).text.trim())
    const secondary = contactNumber(row.getCell(4).text.trim())
    students.set(serial, { enrollment: `JC-ROSTER-26-${batchCode}-${serial}`, name, phone: primary ?? secondary })
  })
  if (!students.size || students.size > 200) throw new Error(`Invalid batch size in ${file}`)
  return { batchName, standard, period: period ?? null, blankNames, students: [...students.values()] }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length > 1 || (args.length === 1 && args[0] !== '--apply')) {
    throw new Error('Usage: node scripts/import-local-batches.mjs [--apply]')
  }

  const files = (await readdir(folder)).filter((name) => !name.startsWith('~$') && /\.xlsx$/i.test(name)).sort()
  if (!files.length) throw new Error('No Excel rosters found in Batches/')
  const batches = await Promise.all(files.map(readBatch))
  if (new Set(batches.map((batch) => batch.batchName)).size !== batches.length) {
    throw new Error('Multiple files describe the same batch')
  }

  for (const { batchName, students, blankNames } of batches) {
    const missing = students.filter((student) => !student.phone).length
    console.log(`${batchName}: ${students.length} students, ${missing} without a contact number, ${blankNames} blank names skipped`)
  }
  if (!args.length) {
    console.log('Preview only. Use --apply with local Supabase running and migrations applied.')
    return
  }

  const roster = Buffer.from(JSON.stringify(batches)).toString('hex')
  const template = await readFile(new URL('import-local-batches.sql', import.meta.url), 'utf8')
  const result = spawnSync(process.env.JUPITER_LOCAL_PSQL || 'psql', [
    '-X', '-w', '-h', '127.0.0.1', '-p', '54322', '-U', 'postgres', '-d', 'postgres',
    '-v', 'ON_ERROR_STOP=1', '-qAt',
  ], {
    cwd: project,
    encoding: 'utf8',
    env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || 'postgres' },
    input: template.replace('__ROSTER_HEX__', roster),
  })
  if (result.error?.code === 'ENOENT') throw new Error('Install psql or set JUPITER_LOCAL_PSQL to the local Supabase PostgreSQL client.')
  if (result.error || result.status !== 0) {
    const diagnostic = result.stderr?.match(/(Roster import:[^\r\n]*)/)?.[1]
    throw new Error(diagnostic ?? 'Local import failed. Check that local Supabase is running on port 54322 and all migrations are applied.')
  }
  const verification = result.stdout.match(/Verified \d+ batches and \d+ active enrollments\./)?.[0]
  if (!verification) throw new Error('The query completed but returned no verification. Check the local Batches page.')
  console.log(verification)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
