export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'super_admin' | 'admin' | 'teacher' | 'student' | 'parent'
export type AttendanceStatus = 'present' | 'absent' | 'late'
export type FeeStatus = 'paid' | 'due' | 'overdue' | 'partial' | 'waived'
export type PaymentMode = 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'online'
export type StudentStatus = 'active' | 'inactive' | 'alumni' | 'at_risk'
export type BatchStatus = 'active' | 'inactive' | 'completed'
export type NoticeTarget = 'all' | 'students' | 'teachers' | 'parents' | 'batch'
export type Gender = 'male' | 'female' | 'other'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          phone: string | null
          full_name: string
          role: UserRole
          avatar_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          phone?: string | null
          full_name: string
          role: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          phone?: string | null
          full_name?: string
          role?: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      academic_years: {
        Row: {
          id: string
          name: string
          start_date: string
          end_date: string
          is_current: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          start_date: string
          end_date: string
          is_current?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          start_date?: string
          end_date?: string
          is_current?: boolean
          created_at?: string
        }
      }
      students: {
        Row: {
          id: string
          profile_id: string | null
          enrollment_no: string
          full_name: string
          gender: Gender
          date_of_birth: string | null
          phone: string | null
          parent_phone: string | null
          parent_name: string | null
          email: string | null
          address: string | null
          school_name: string | null
          standard: string
          medium: string | null
          board: string | null
          photo_url: string | null
          status: StudentStatus
          admission_date: string
          academic_year_id: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id?: string | null
          enrollment_no: string
          full_name: string
          gender: Gender
          date_of_birth?: string | null
          phone?: string | null
          parent_phone?: string | null
          parent_name?: string | null
          email?: string | null
          address?: string | null
          school_name?: string | null
          standard: string
          medium?: string | null
          board?: string | null
          photo_url?: string | null
          status?: StudentStatus
          admission_date?: string
          academic_year_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string | null
          enrollment_no?: string
          full_name?: string
          gender?: Gender
          date_of_birth?: string | null
          phone?: string | null
          parent_phone?: string | null
          parent_name?: string | null
          email?: string | null
          address?: string | null
          school_name?: string | null
          standard?: string
          medium?: string | null
          board?: string | null
          photo_url?: string | null
          status?: StudentStatus
          admission_date?: string
          academic_year_id?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      batches: {
        Row: {
          id: string
          name: string
          standard: string
          subject: string | null
          medium: string | null
          schedule: Json | null
          start_time: string | null
          end_time: string | null
          capacity: number | null
          status: BatchStatus
          academic_year_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          standard: string
          subject?: string | null
          medium?: string | null
          schedule?: Json | null
          start_time?: string | null
          end_time?: string | null
          capacity?: number | null
          status?: BatchStatus
          academic_year_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          standard?: string
          subject?: string | null
          medium?: string | null
          schedule?: Json | null
          start_time?: string | null
          end_time?: string | null
          capacity?: number | null
          status?: BatchStatus
          academic_year_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      batch_students: {
        Row: {
          id: string
          batch_id: string
          student_id: string
          joined_at: string
          left_at: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          batch_id: string
          student_id: string
          joined_at?: string
          left_at?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          batch_id?: string
          student_id?: string
          joined_at?: string
          left_at?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      teachers: {
        Row: {
          id: string
          profile_id: string
          full_name: string
          phone: string
          email: string | null
          subject_specialization: string | null
          qualification: string | null
          photo_url: string | null
          is_active: boolean
          joined_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          full_name: string
          phone: string
          email?: string | null
          subject_specialization?: string | null
          qualification?: string | null
          photo_url?: string | null
          is_active?: boolean
          joined_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          full_name?: string
          phone?: string
          email?: string | null
          subject_specialization?: string | null
          qualification?: string | null
          photo_url?: string | null
          is_active?: boolean
          joined_date?: string
          created_at?: string
          updated_at?: string
        }
      }
      batch_teachers: {
        Row: {
          id: string
          batch_id: string
          teacher_id: string
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          batch_id: string
          teacher_id: string
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          batch_id?: string
          teacher_id?: string
          is_primary?: boolean
          created_at?: string
        }
      }
      attendance_sessions: {
        Row: {
          id: string
          batch_id: string
          teacher_id: string | null
          date: string
          start_time: string | null
          end_time: string | null
          topic: string | null
          notes: string | null
          is_locked: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          batch_id: string
          teacher_id?: string | null
          date: string
          start_time?: string | null
          end_time?: string | null
          topic?: string | null
          notes?: string | null
          is_locked?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          batch_id?: string
          teacher_id?: string | null
          date?: string
          start_time?: string | null
          end_time?: string | null
          topic?: string | null
          notes?: string | null
          is_locked?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      attendance_records: {
        Row: {
          id: string
          session_id: string
          student_id: string
          status: AttendanceStatus
          remarks: string | null
          marked_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          student_id: string
          status: AttendanceStatus
          remarks?: string | null
          marked_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          student_id?: string
          status?: AttendanceStatus
          remarks?: string | null
          marked_by?: string | null
          created_at?: string
        }
      }
      tests: {
        Row: {
          id: string
          batch_id: string
          name: string
          subject: string | null
          total_marks: number
          date: string
          description: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          batch_id: string
          name: string
          subject?: string | null
          total_marks: number
          date: string
          description?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          batch_id?: string
          name?: string
          subject?: string | null
          total_marks?: number
          date?: string
          description?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      test_marks: {
        Row: {
          id: string
          test_id: string
          student_id: string
          marks_obtained: number | null
          is_absent: boolean
          remarks: string | null
          created_at: string
        }
        Insert: {
          id?: string
          test_id: string
          student_id: string
          marks_obtained?: number | null
          is_absent?: boolean
          remarks?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          test_id?: string
          student_id?: string
          marks_obtained?: number | null
          is_absent?: boolean
          remarks?: string | null
          created_at?: string
        }
      }
      fee_plans: {
        Row: {
          id: string
          name: string
          batch_id: string | null
          standard: string | null
          total_amount: number
          installments: number
          installment_amounts: Json | null
          academic_year_id: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          batch_id?: string | null
          standard?: string | null
          total_amount: number
          installments?: number
          installment_amounts?: Json | null
          academic_year_id?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          batch_id?: string | null
          standard?: string | null
          total_amount?: number
          installments?: number
          installment_amounts?: Json | null
          academic_year_id?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      fee_dues: {
        Row: {
          id: string
          student_id: string
          fee_plan_id: string
          installment_number: number
          amount: number
          due_date: string
          status: FeeStatus
          paid_amount: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          fee_plan_id: string
          installment_number: number
          amount: number
          due_date: string
          status?: FeeStatus
          paid_amount?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          fee_plan_id?: string
          installment_number?: number
          amount?: number
          due_date?: string
          status?: FeeStatus
          paid_amount?: number
          created_at?: string
          updated_at?: string
        }
      }
      fee_payments: {
        Row: {
          id: string
          fee_due_id: string
          student_id: string
          amount: number
          payment_date: string
          payment_mode: PaymentMode
          transaction_id: string | null
          receipt_number: string | null
          notes: string | null
          collected_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          fee_due_id: string
          student_id: string
          amount: number
          payment_date?: string
          payment_mode: PaymentMode
          transaction_id?: string | null
          receipt_number?: string | null
          notes?: string | null
          collected_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          fee_due_id?: string
          student_id?: string
          amount?: number
          payment_date?: string
          payment_mode?: PaymentMode
          transaction_id?: string | null
          receipt_number?: string | null
          notes?: string | null
          collected_by?: string | null
          created_at?: string
        }
      }
      notices: {
        Row: {
          id: string
          title: string
          content: string
          target: NoticeTarget
          target_batch_id: string | null
          is_pinned: boolean
          is_published: boolean
          published_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          target?: NoticeTarget
          target_batch_id?: string | null
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          target?: NoticeTarget
          target_batch_id?: string | null
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_data: Json | null
          new_data: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
      }
      institute_settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: Json
          description?: string | null
          updated_at?: string
        }
      }
      parent_student_links: {
        Row: {
          id: string
          parent_profile_id: string
          student_id: string
          relationship: string | null
          created_at: string
        }
        Insert: {
          id?: string
          parent_profile_id: string
          student_id: string
          relationship?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          parent_profile_id?: string
          student_id?: string
          relationship?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      attendance_status: AttendanceStatus
      fee_status: FeeStatus
      payment_mode: PaymentMode
      student_status: StudentStatus
      batch_status: BatchStatus
      notice_target: NoticeTarget
      gender: Gender
    }
  }
}

// Helper types for easier access
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// Commonly used types
export type Profile = Tables<'profiles'>
export type Student = Tables<'students'>
export type Batch = Tables<'batches'>
export type Teacher = Tables<'teachers'>
export type AttendanceSession = Tables<'attendance_sessions'>
export type AttendanceRecord = Tables<'attendance_records'>
export type Test = Tables<'tests'>
export type TestMark = Tables<'test_marks'>
export type FeePlan = Tables<'fee_plans'>
export type FeeDue = Tables<'fee_dues'>
export type FeePayment = Tables<'fee_payments'>
export type Notice = Tables<'notices'>
export type AuditLog = Tables<'audit_logs'>
export type InstituteSetting = Tables<'institute_settings'>
export type AcademicYear = Tables<'academic_years'>
export type BatchStudent = Tables<'batch_students'>
export type BatchTeacher = Tables<'batch_teachers'>
export type ParentStudentLink = Tables<'parent_student_links'>
