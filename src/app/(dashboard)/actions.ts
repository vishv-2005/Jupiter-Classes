'use server'

import { revalidatePath } from 'next/cache'
import ExcelJS from 'exceljs'
import { z } from 'zod'
import { requireCurrentProfile } from '@/lib/auth-server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { AttendanceStatus, PaymentMode } from '@/types/database'
import { normaliseIndianPhone } from '@/lib/business-rules'

const uuid = z.string().uuid()
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const standard = z.enum(['5', '6', '7', '8', '9', '10'])
const board = z.enum(['GSEB', 'English Medium'])

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function optionalField(formData: FormData, key: string) {
  const value = field(formData, key)
  return value || null
}

export async function provisionAccount(formData: FormData) {
  await requireCurrentProfile(['admin'])
  const parsed = z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().regex(/^\+91\d{10}$/),
    password: z.string().min(12).max(72),
    role: z.enum(['admin', 'teacher', 'parent_student']),
  }).parse({
    fullName: field(formData, 'fullName'),
    phone: field(formData, 'phone'),
    password: field(formData, 'password'),
    role: field(formData, 'role'),
  })

  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.createUser({
    phone: parsed.phone,
    password: parsed.password,
    phone_confirm: true,
    user_metadata: { full_name: parsed.fullName },
  })
  if (error || !data.user) throw new Error(error?.message ?? 'Account provisioning failed')

  const { error: profileError } = await admin
    .from('profiles')
    .update({ role: parsed.role, full_name: parsed.fullName, phone: parsed.phone })
    .eq('id', data.user.id)
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id)
    throw new Error(`Account rollback completed: ${profileError.message}`)
  }
  revalidatePath('/teachers')
  revalidatePath('/students')
}

export async function setAccountActive(formData: FormData) {
  const { profile } = await requireCurrentProfile(['admin'])
  const accountId = uuid.parse(field(formData, 'id'))
  const isActive = field(formData, 'isActive') === 'true'
  if (accountId === profile.id && !isActive) throw new Error('You cannot disable your own administrator account')

  const admin = createAdminClient()
  const { data: target, error: targetError } = await admin
    .from('profiles')
    .select('role, is_active')
    .eq('id', accountId)
    .single()
  if (targetError || !target) throw new Error(targetError?.message ?? 'Account not found')

  if (!isActive && target.role === 'admin' && target.is_active) {
    const { count, error: countError } = await admin
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('is_active', true)
    if (countError) throw new Error(countError.message)
    if ((count ?? 0) <= 1) throw new Error('The last active administrator cannot be disabled')
  }

  const { error } = await admin.from('profiles').update({ is_active: isActive }).eq('id', accountId)
  if (error) throw new Error(error.message)
  revalidatePath('/teachers')
}

export async function createStudent(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const values = z.object({
    enrollmentNumber: z.string().min(2).max(30),
    fullName: z.string().min(2).max(100),
    parentProfileId: uuid,
    standard,
    board,
    schoolName: z.string().max(150).nullable(),
    admissionDate: date,
  }).parse({
    enrollmentNumber: field(formData, 'enrollmentNumber'),
    fullName: field(formData, 'fullName'),
    parentProfileId: field(formData, 'parentProfileId'),
    standard: field(formData, 'standard'),
    board: field(formData, 'board'),
    schoolName: optionalField(formData, 'schoolName'),
    admissionDate: field(formData, 'admissionDate'),
  })

  const { error } = await supabase.from('students').insert({
    enrollment_number: values.enrollmentNumber,
    full_name: values.fullName,
    parent_profile_id: values.parentProfileId,
    standard: values.standard,
    board: values.board,
    school_name: values.schoolName,
    admission_date: values.admissionDate,
    is_active: true,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/students')
}

export async function importStudentWorkbook(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const uploaded = formData.get('workbook')
  if (!(uploaded instanceof File)) throw new Error('Select an Excel workbook')
  if (uploaded.size === 0 || uploaded.size > 2 * 1024 * 1024) throw new Error('Workbook must be between 1 byte and 2 MB')
  if (!uploaded.name.toLowerCase().endsWith('.xlsx')) throw new Error('Only .xlsx workbooks are accepted')

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(await uploaded.arrayBuffer())
  const worksheet = workbook.worksheets[0]
  if (!worksheet || worksheet.rowCount < 2) throw new Error('Workbook contains no student rows')

  const headers = new Map<string, number>()
  worksheet.getRow(1).eachCell((cell, column) => headers.set(cell.text.trim().toLowerCase(), column))
  const required = ['enrollment number', 'student full name', 'standard', 'board', 'parent phone', 'admission date']
  for (const header of required) if (!headers.has(header)) throw new Error(`Missing required column: ${header}`)
  const cellText = (row: ExcelJS.Row, header: string) => row.getCell(headers.get(header)!).text.trim()
  const rawRows: Array<{ enrollment: string; name: string; standard: string; board: string; phone: string; school: string | null; admissionDate: string }> = []
  worksheet.eachRow((row, number) => {
    if (number === 1 || !row.hasValues) return
    const rawDate = row.getCell(headers.get('admission date')!).value
    const admissionDate = rawDate instanceof Date ? rawDate.toISOString().slice(0, 10) : cellText(row, 'admission date')
    rawRows.push({
      enrollment: cellText(row, 'enrollment number'),
      name: cellText(row, 'student full name'),
      standard: cellText(row, 'standard'),
      board: cellText(row, 'board'),
      phone: normaliseIndianPhone(cellText(row, 'parent phone')),
      school: headers.has('school name') ? cellText(row, 'school name') || null : null,
      admissionDate,
    })
  })
  if (!rawRows.length || rawRows.length > 500) throw new Error('Workbook must contain between 1 and 500 students')
  if (new Set(rawRows.map((row) => row.enrollment)).size !== rawRows.length) throw new Error('Workbook contains duplicate enrollment numbers')

  const parentPhones = [...new Set(rawRows.map((row) => row.phone))]
  const { data: parents, error: parentError } = await supabase.from('profiles').select('id, phone').eq('role', 'parent_student').in('phone', parentPhones)
  if (parentError) throw new Error(parentError.message)
  const parentMap = new Map(parents?.map((parent) => [parent.phone, parent.id]))
  const missingPhones = parentPhones.filter((phone) => !parentMap.has(phone))
  if (missingPhones.length) throw new Error(`Provision parent accounts before import: ${missingPhones.join(', ')}`)

  const rows = rawRows.map((row) => ({
    enrollment_number: z.string().min(2).max(30).parse(row.enrollment),
    full_name: z.string().min(2).max(100).parse(row.name),
    standard: standard.parse(row.standard),
    board: board.parse(row.board),
    parent_profile_id: parentMap.get(row.phone)!,
    school_name: row.school,
    admission_date: date.parse(row.admissionDate),
    is_active: true,
  }))
  const { error } = await supabase.from('students').insert(rows)
  if (error) throw new Error(`No rows were imported: ${error.message}`)
  revalidatePath('/students')
}

export async function setStudentActive(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const id = uuid.parse(field(formData, 'id'))
  const isActive = field(formData, 'isActive') === 'true'
  const { error } = await supabase.from('students').update({ is_active: isActive }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/students')
}

export async function createBatch(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const values = z.object({
    name: z.string().min(2).max(120),
    standard,
    board,
    teacherId: uuid.nullable(),
    scheduleInfo: z.string().max(200).nullable(),
    maxStudents: z.coerce.number().int().positive().max(200),
  }).parse({
    name: field(formData, 'name'),
    standard: field(formData, 'standard'),
    board: field(formData, 'board'),
    teacherId: optionalField(formData, 'teacherId'),
    scheduleInfo: optionalField(formData, 'scheduleInfo'),
    maxStudents: field(formData, 'maxStudents'),
  })
  const { data: created, error } = await supabase.from('batches').insert({
    name: values.name,
    standard: values.standard,
    board: values.board,
    teacher_profile_id: values.teacherId,
    schedule_info: values.scheduleInfo,
    max_students: values.maxStudents,
  }).select('id').single()
  if (error) throw new Error(error.message)
  if (values.teacherId) {
    const { error: assignmentError } = await supabase.from('batch_teachers').insert({
      batch_id: created.id,
      teacher_profile_id: values.teacherId,
    })
    if (assignmentError) {
      const { error: rollbackError } = await supabase.from('batches').delete().eq('id', created.id)
      if (rollbackError) throw new Error(`Teacher assignment failed and batch rollback failed: ${assignmentError.message}`)
      throw new Error(`Teacher assignment failed; the new batch was rolled back: ${assignmentError.message}`)
    }
  }
  revalidatePath('/batches')
}

export async function enrollStudent(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const batchId = uuid.parse(field(formData, 'batchId'))
  const studentId = uuid.parse(field(formData, 'studentId'))
  const { error } = await supabase.from('batch_students').upsert(
    { batch_id: batchId, student_id: studentId, is_active: true, left_at: null },
    { onConflict: 'batch_id,student_id' }
  )
  if (error) throw new Error(error.message)
  revalidatePath('/batches')
  revalidatePath('/students')
}

export async function saveAttendance(formData: FormData) {
  const { supabase, profile } = await requireCurrentProfile(['admin', 'teacher'])
  const batchId = uuid.parse(field(formData, 'batchId'))
  const attendanceDate = date.parse(field(formData, 'date'))
  const allowed = new Set<AttendanceStatus>(['present', 'absent', 'late', 'excused'])
  const rows = Array.from(formData.entries())
    .filter(([key]) => key.startsWith('status:'))
    .map(([key, value]) => {
      const studentId = uuid.parse(key.slice(7))
      const status = String(value) as AttendanceStatus
      if (!allowed.has(status)) throw new Error('Invalid attendance status')
      return { batch_id: batchId, student_id: studentId, date: attendanceDate, status, marked_by: profile.id }
    })
  if (!rows.length) throw new Error('No enrolled students were submitted')
  const { error } = await supabase.from('attendance').upsert(rows, {
    onConflict: 'batch_id,student_id,date',
  })
  if (error) throw new Error(error.message)
  revalidatePath('/attendance')
}

export async function createTest(formData: FormData) {
  const { supabase, profile } = await requireCurrentProfile(['admin', 'teacher'])
  const values = z.object({
    batchId: uuid,
    title: z.string().min(2).max(150),
    testDate: date,
    totalMarks: z.coerce.number().positive().max(10000),
  }).parse({
    batchId: field(formData, 'batchId'),
    title: field(formData, 'title'),
    testDate: field(formData, 'testDate'),
    totalMarks: field(formData, 'totalMarks'),
  })
  const { error } = await supabase.from('tests').insert({
    batch_id: values.batchId,
    title: values.title,
    test_date: values.testDate,
    total_marks: values.totalMarks,
    created_by: profile.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/tests')
}

export async function saveTestMarks(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin', 'teacher'])
  const testId = uuid.parse(field(formData, 'testId'))
  const { data: test, error: testError } = await supabase.from('tests').select('total_marks').eq('id', testId).single()
  if (testError) throw new Error('Test not available.')
  const rows = Array.from(formData.entries())
    .filter(([key]) => key.startsWith('mark:'))
    .map(([key, value]) => {
      const studentId = uuid.parse(key.slice(5))
      const raw = String(value).trim()
      const absent = raw.toUpperCase() === 'A'
      const mark = absent ? null : z.coerce.number().min(0).max(Number(test.total_marks)).parse(raw || NaN)
      return { test_id: testId, student_id: studentId, marks_obtained: mark, is_absent: absent }
    })
  const { error } = await supabase.from('test_marks').upsert(rows, { onConflict: 'test_id,student_id' })
  if (error) throw new Error(error.message)
  revalidatePath('/tests')
  revalidatePath('/analytics')
  revalidatePath('/students/[id]', 'page')
}

export async function createFeeRecord(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const values = z.object({
    studentId: uuid,
    period: z.string().min(2).max(50),
    total: z.coerce.number().nonnegative().max(1_000_000),
    discount: z.coerce.number().nonnegative().max(1_000_000),
    dueDate: date,
  }).refine((value) => value.discount <= value.total, 'Discount cannot exceed total').parse({
    studentId: field(formData, 'studentId'),
    period: field(formData, 'period'),
    total: field(formData, 'total'),
    discount: field(formData, 'discount') || '0',
    dueDate: field(formData, 'dueDate'),
  })
  const { error } = await supabase.from('fee_records').insert({
    student_id: values.studentId,
    period_label: values.period,
    total_amount: values.total,
    discount_amount: values.discount,
    paid_amount: 0,
    status: 'upcoming',
    due_date: values.dueDate,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/fees')
}

export async function recordFeePayment(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const values = z.object({
    recordId: uuid,
    amount: z.coerce.number().positive().max(1_000_000),
    mode: z.enum(['cash', 'upi', 'bank_transfer', 'cheque', 'online']),
    paymentDate: date,
    notes: z.string().max(250).optional(),
  }).parse({
    recordId: field(formData, 'recordId'),
    amount: field(formData, 'amount'),
    mode: field(formData, 'mode') as PaymentMode,
    paymentDate: field(formData, 'paymentDate'),
    notes: field(formData, 'notes') || undefined,
  })
  const { error } = await supabase.rpc('record_fee_payment', {
    p_fee_record_id: values.recordId,
    p_amount: values.amount,
    p_payment_mode: values.mode,
    p_payment_date: values.paymentDate,
    p_notes: values.notes,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/fees')
}

export async function createAnnouncement(formData: FormData) {
  const { supabase, profile } = await requireCurrentProfile(['admin', 'teacher'])
  const targetRoleValue = optionalField(formData, 'targetRole')
  const targetRole = z.enum(['teacher', 'parent_student']).nullable().parse(targetRoleValue)
  const targetBatchId = optionalField(formData, 'targetBatchId')
  if (targetBatchId) uuid.parse(targetBatchId)
  const { error } = await supabase.from('announcements').insert({
    title: z.string().min(2).max(150).parse(field(formData, 'title')),
    body: z.string().min(2).max(5000).parse(field(formData, 'body')),
    target_role: targetRole,
    target_batch_id: targetBatchId,
    created_by: profile.id,
    is_active: true,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/notices')
}

export async function archiveAnnouncement(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const id = uuid.parse(field(formData, 'id'))
  const { error } = await supabase.from('announcements').update({ is_active: false }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/notices')
}

function timetableFields(formData: FormData) {
  const values = z.object({
    weekday: z.coerce.number().int().min(1).max(7),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    room: z.string().max(80).nullable(),
  }).refine((value) => value.endTime > value.startTime, 'End time must be after start time').parse({
    weekday: field(formData, 'weekday'),
    startTime: field(formData, 'startTime'),
    endTime: field(formData, 'endTime'),
    room: optionalField(formData, 'room'),
  })
  return {
    weekday: values.weekday,
    start_time: values.startTime,
    end_time: values.endTime,
    room: values.room,
  }
}

export async function createTimetableSlot(formData: FormData) {
  const { supabase, profile } = await requireCurrentProfile(['admin', 'teacher'])
  const { error } = await supabase.from('timetable_slots').insert({
    ...timetableFields(formData),
    batch_id: uuid.parse(field(formData, 'batchId')),
    teacher_profile_id: profile.role === 'teacher' ? profile.id : uuid.parse(field(formData, 'teacherId')),
  })
  if (error) throw new Error(error.message)
  revalidatePath('/timetable')
}

export async function updateTimetableSlot(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin', 'teacher'])
  const id = uuid.parse(field(formData, 'id'))
  const { error } = await supabase.from('timetable_slots').update(timetableFields(formData)).eq('id', id).select('id').single()
  if (error) throw new Error(error.message)
  revalidatePath('/timetable')
}

export async function updateBatchSchedule(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin', 'teacher'])
  const schedule = z.string().max(200).nullable().parse(optionalField(formData, 'schedule'))
  const { error } = await supabase.from('batches').update({ schedule_info: schedule })
    .eq('id', uuid.parse(field(formData, 'id'))).select('id').single()
  if (error) throw new Error(error.message)
  revalidatePath('/batches')
  revalidatePath('/timetable')
}

export async function assignBatchTeacher(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const batchId = uuid.parse(field(formData, 'batchId'))
  const teacherId = uuid.parse(field(formData, 'teacherId'))
  const { error: teacherError } = await supabase.from('profiles').select('id').eq('id', teacherId)
    .eq('role', 'teacher').eq('is_active', true).single()
  if (teacherError) throw new Error('Choose an active teacher.')
  const { error } = await supabase.from('batch_teachers')
    .upsert({ batch_id: batchId, teacher_profile_id: teacherId }, { onConflict: 'batch_id,teacher_profile_id', ignoreDuplicates: true })
  if (error) throw new Error(error.message)
  revalidatePath('/batches')
}

export async function unassignBatchTeacher(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const { error } = await supabase.from('batch_teachers').delete()
    .eq('id', uuid.parse(field(formData, 'id')))
  if (error) throw new Error(error.message)
  revalidatePath('/batches')
}

export async function updateInstituteSettings(formData: FormData) {
  const { supabase } = await requireCurrentProfile(['admin'])
  const id = uuid.parse(field(formData, 'id'))
  const { error } = await supabase.from('institute_settings').update({
    name: z.string().min(2).max(120).parse(field(formData, 'name')),
    address: optionalField(formData, 'address'),
    phone: optionalField(formData, 'phone'),
    email: optionalField(formData, 'email'),
    current_academic_year: z.string().min(4).max(20).parse(field(formData, 'academicYear')),
    allow_teachers_fee_view: field(formData, 'allowTeachersFeeView') === 'on',
  }).eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/settings')
}
