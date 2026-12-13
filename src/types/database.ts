export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type AppRole = 'admin' | 'teacher' | 'parent_student'
export type BoardType = 'GSEB' | 'English Medium'
export type StandardType = '5' | '6' | '7' | '8' | '9' | '10'
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'
export type FeePlanType = 'monthly' | 'quarterly' | 'yearly'
export type PaymentStatus = 'paid' | 'partial' | 'overdue' | 'upcoming'
export type PaymentMode = 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'online'

type Table<Row extends Record<string, unknown>> = {
  Row: Row
  Insert: Partial<Row>
  Update: Partial<Row>
  Relationships: []
}

export interface Database {
  public: {
    Tables: {
      institute_settings: Table<{
        id: string
        name: string
        address: string | null
        phone: string | null
        email: string | null
        current_academic_year: string
        allow_teachers_fee_view: boolean
        created_at: string
        updated_at: string
      }>
      academic_sessions: Table<{
        id: string
        label: string
        start_date: string
        end_date: string
        is_current: boolean
        created_at: string
        updated_at: string
      }>
      profiles: Table<{
        id: string
        role: AppRole
        full_name: string
        phone: string | null
        email: string | null
        avatar_url: string | null
        is_active: boolean
        created_at: string
        updated_at: string
      }>
      students: Table<{
        id: string
        enrollment_number: string | null
        parent_profile_id: string | null
        full_name: string
        standard: StandardType
        board: BoardType
        school_name: string | null
        date_of_birth: string | null
        gender: 'male' | 'female' | 'other' | null
        phone: string | null
        address: string | null
        photo_url: string | null
        is_active: boolean
        academic_session_id: string | null
        admission_date: string
        created_at: string
        updated_at: string
      }>
      subjects: Table<{
        id: string
        name: string
        code: string | null
        standard: StandardType | null
        board: BoardType | null
        is_active: boolean
        created_at: string
        updated_at: string
      }>
      batches: Table<{
        id: string
        name: string
        subject_id: string | null
        standard: StandardType
        board: BoardType
        teacher_profile_id: string | null
        schedule_info: string | null
        max_students: number | null
        academic_session_id: string | null
        is_active: boolean
        created_at: string
        updated_at: string
      }>
      batch_students: Table<{
        id: string
        batch_id: string
        student_id: string
        joined_at: string
        left_at: string | null
        is_active: boolean
        created_at: string
      }>
      batch_teachers: Table<{
        id: string
        batch_id: string
        teacher_profile_id: string
        created_at: string
      }>
      attendance: Table<{
        id: string
        batch_id: string
        student_id: string
        date: string
        status: AttendanceStatus
        remarks: string | null
        marked_by: string | null
        created_at: string
        updated_at: string
      }>
      attendance_edits_log: Table<{
        id: string
        attendance_id: string
        old_status: AttendanceStatus
        new_status: AttendanceStatus
        old_remarks: string | null
        new_remarks: string | null
        edited_by: string | null
        edit_reason: string | null
        edited_at: string
      }>
      tests: Table<{
        id: string
        batch_id: string
        subject_id: string | null
        title: string
        test_date: string
        total_marks: number
        description: string | null
        created_by: string | null
        created_at: string
        updated_at: string
      }>
      test_marks: Table<{
        id: string
        test_id: string
        student_id: string
        marks_obtained: number | null
        is_absent: boolean
        remarks: string | null
        created_at: string
        updated_at: string
      }>
      fee_plans: Table<{
        id: string
        name: string
        standard: StandardType
        board: BoardType
        plan_type: FeePlanType
        base_amount: number
        academic_session_id: string | null
        description: string | null
        is_active: boolean
        created_at: string
        updated_at: string
      }>
      fee_records: Table<{
        id: string
        student_id: string
        fee_plan_id: string | null
        period_label: string
        total_amount: number
        discount_amount: number
        discount_reason: string | null
        net_amount: number
        paid_amount: number
        balance: number
        status: PaymentStatus
        due_date: string
        created_at: string
        updated_at: string
      }>
      fee_payments: Table<{
        id: string
        fee_record_id: string
        amount: number
        payment_mode: PaymentMode
        payment_date: string
        receipt_number: string | null
        notes: string | null
        received_by: string | null
        created_at: string
      }>
      fee_audit_log: Table<{
        id: string
        fee_record_id: string | null
        action: string
        old_data: Json | null
        new_data: Json | null
        changed_by: string | null
        changed_at: string
      }>
      announcements: Table<{
        id: string
        title: string
        body: string | null
        target_role: AppRole | null
        target_standard: StandardType | null
        target_batch_id: string | null
        created_by: string | null
        is_active: boolean
        created_at: string
      }>
      timetable_slots: Table<{
        id: string
        batch_id: string
        teacher_profile_id: string
        weekday: number
        start_time: string
        end_time: string
        room: string | null
        is_active: boolean
        created_at: string
        updated_at: string
      }>
    }
    Views: Record<string, never>
    Functions: {
      teacher_pending_fees: {
        Args: Record<string, never>
        Returns: { id: string; student_id: string; period_label: string; due_date: string; balance: number }[]
      }
      timetable_faculty_names: {
        Args: Record<string, never>
        Returns: { id: string; full_name: string }[]
      }
      get_my_role: { Args: Record<string, never>; Returns: AppRole }
      is_my_batch: { Args: { p_batch_id: string }; Returns: boolean }
      is_my_student: { Args: { p_student_id: string }; Returns: boolean }
      teachers_can_view_fees: { Args: Record<string, never>; Returns: boolean }
      my_batch_student_ids: { Args: Record<string, never>; Returns: string[] }
      record_fee_payment: {
        Args: {
          p_fee_record_id: string
          p_amount: number
          p_payment_mode: PaymentMode
          p_payment_date: string
          p_notes?: string
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: AppRole
      board_type: BoardType
      standard_type: StandardType
      attendance_status: AttendanceStatus
      fee_plan_type: FeePlanType
      payment_status: PaymentStatus
      payment_mode: PaymentMode
    }
    CompositeTypes: Record<string, never>
  }
}
