'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_TEACHERS,
  Student,
  Batch,
} from '@/lib/demo-data';
import {
  CalendarCheck2,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Share2,
  MessageCircle,
  Send,
  X,
  Sparkles,
  Info,
  Check,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { generateAbsenteeWhatsAppUrl } from '@/lib/whatsapp';
import * as XLSX from 'xlsx';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

interface StudentAttendanceState {
  status: AttendanceStatus;
  remark?: string;
  notified?: boolean;
}

export default function AttendancePage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  if (!user) return null;

  // Active view tab: 'daily' | 'reports'
  const [activeTab, setActiveTab] = useState<'daily' | 'reports'>('daily');

  // Selected Batch (defaults to active teacher's assigned batch or first batch)
  const defaultBatchId = useMemo(() => {
    if (user.teacherId) {
      const assigned = DEMO_BATCHES.find((b) =>
        b.teacherIds.includes(user.teacherId!)
      );
      return assigned ? assigned.id : 'b-1';
    }
    return 'b-1';
  }, [user]);

  const [selectedBatchId, setSelectedBatchId] = useState<string>(defaultBatchId);
  const selectedBatch = DEMO_BATCHES.find((b) => b.id === selectedBatchId) || DEMO_BATCHES[0];

  // Selected Date (defaults to today)
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Session Type
  const [sessionType, setSessionType] = useState<'regular' | 'extra' | 'holiday'>('regular');
  const [holidayReason, setHolidayReason] = useState<string>('');

  // Enrolled students in current batch
  const batchStudents = useMemo(() => {
    return DEMO_STUDENTS.filter((s) => s.batchIds.includes(selectedBatchId));
  }, [selectedBatchId]);

  // Attendance state map: studentId -> { status, remark, notified }
  // Everyone defaults to 'present' (< 1 minute teacher flow!)
  const [attendanceMap, setAttendanceMap] = useState<Record<string, StudentAttendanceState>>(() => {
    const initial: Record<string, StudentAttendanceState> = {};
    DEMO_STUDENTS.forEach((st, idx) => {
      // Seed some realistic absentees for demo
      if (idx === 8 || idx === 22) {
        initial[st.id] = { status: 'absent', remark: 'Informed fever' };
      } else if (idx === 4) {
        initial[st.id] = { status: 'late', remark: 'Arrived 15m late' };
      } else {
        initial[st.id] = { status: 'present' };
      }
    });
    return initial;
  });

  // Modal / Drawer for notifying absentees
  const [isAbsenteeModalOpen, setIsAbsenteeModalOpen] = useState<boolean>(false);
  const [whatsappLanguage, setWhatsappLanguage] = useState<'en' | 'gu' | 'hi'>('gu'); // Default Gujarati for Padra!

  // Reports state
  const [reportMonth, setReportMonth] = useState<string>('2026-10');
  const [selectedHeatmapStudentId, setSelectedHeatmapStudentId] = useState<string>(
    batchStudents[0]?.id || 's-01'
  );

  // Status counters
  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let leave = 0;

    batchStudents.forEach((st) => {
      const state = attendanceMap[st.id]?.status || 'present';
      if (state === 'present') present++;
      else if (state === 'absent') absent++;
      else if (state === 'late') late++;
      else if (state === 'leave') leave++;
    });

    const total = batchStudents.length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 100;
    return { total, present, absent, late, leave, percentage };
  }, [batchStudents, attendanceMap]);

  // Absentees list for WhatsApp alerts
  const absenteesList = useMemo(() => {
    return batchStudents.filter((st) => {
      const status = attendanceMap[st.id]?.status;
      return status === 'absent' || status === 'leave';
    });
  }, [batchStudents, attendanceMap]);

  // Cycle status on tap: present -> absent -> late -> leave -> present
  const cycleStatus = (studentId: string) => {
    const current = attendanceMap[studentId]?.status || 'present';
    let next: AttendanceStatus = 'absent';
    if (current === 'present') next = 'absent';
    else if (current === 'absent') next = 'late';
    else if (current === 'late') next = 'leave';
    else next = 'present';

    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status: next,
      },
    }));
  };

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const markAllPresent = () => {
    const updated = { ...attendanceMap };
    batchStudents.forEach((st) => {
      updated[st.id] = { status: 'present' };
    });
    setAttendanceMap(updated);
  };

  const isToday = selectedDate === todayStr;

  // Submit attendance handler
  const handleSubmitAttendance = () => {
    if (sessionType === 'holiday') {
      alert(`Holiday logged for ${selectedBatch.name} on ${selectedDate}: "${holidayReason || 'No class scheduled'}"`);
      return;
    }

    alert(`Attendance submitted successfully for ${selectedBatch.name} (${counts.present} Present, ${counts.absent} Absent).`);

    // Auto-open Absentee notification drawer if anyone is absent
    if (absenteesList.length > 0) {
      setIsAbsenteeModalOpen(true);
    }
  };

  // Mark student as notified on WhatsApp
  const markNotified = (studentId: string) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notified: true,
      },
    }));
  };

  // Export Monthly Register to Excel
  const handleExportToExcel = () => {
    // Generate dates for chosen month (e.g. October 2026: 1 to 31)
    const [yearStr, monthStr] = reportMonth.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    const daysInMonth = new Date(year, month, 0).getDate();

    const rows = batchStudents.map((st, idx) => {
      const rowObj: any = {
        'Roll No': st.rollNumber,
        'Student Name': st.fullName,
        'Standard': st.standard,
        'Board': st.board,
      };

      let presentDays = 0;
      let totalDays = 0;

      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(year, month - 1, day);
        const dayOfWeek = d.getDay(); // 0 is Sunday
        const dateStr = `${day.toString().padStart(2, '0')}`;

        if (dayOfWeek === 0) {
          rowObj[dateStr] = 'SUN';
        } else {
          totalDays++;
          // Deterministic demo pattern for realistic register
          const seed = (idx * 7 + day * 3) % 15;
          if (seed === 0 && idx === 8) {
            rowObj[dateStr] = 'A';
          } else if (seed === 1 && idx === 4) {
            rowObj[dateStr] = 'L';
            presentDays++;
          } else if (seed === 2 && idx === 9) {
            rowObj[dateStr] = 'A';
          } else {
            rowObj[dateStr] = 'P';
            presentDays++;
          }
        }
      }

      const pct = Math.round((presentDays / totalDays) * 100);
      rowObj['Total Classes'] = totalDays;
      rowObj['Present'] = presentDays;
      rowObj['Attendance %'] = `${pct}%`;

      return rowObj;
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      `${selectedBatch.name.substring(0, 20)}`
    );
    XLSX.writeFile(
      workbook,
      `Jupiter_Classes_Attendance_${selectedBatch.name.replace(/\s+/g, '_')}_${reportMonth}.xlsx`
    );
  };

  // ==============================================================
  // PARENT / STUDENT VIEW
  // ==============================================================
  if (user.role === 'parent_student') {
    const parentStudent = DEMO_STUDENTS.find((s) => user.studentIds?.includes(s.id)) || DEMO_STUDENTS[0];
    const parentBatch = DEMO_BATCHES.find((b) => parentStudent.batchIds.includes(b.id)) || DEMO_BATCHES[0];

    // Demo days for student in October 2026
    const daysGrid = Array.from({ length: 31 }, (_, i) => {
      const day = i + 1;
      const date = new Date(2026, 9, day);
      const isSunday = date.getDay() === 0;
      let status: 'P' | 'A' | 'L' | 'SUN' = 'P';
      if (isSunday) status = 'SUN';
      else if (day === 8 || day === 21) status = 'A';
      else if (day === 14) status = 'L';

      return { day, status };
    });

    const presentCount = daysGrid.filter((d) => d.status === 'P' || d.status === 'L').length;
    const workingDays = daysGrid.filter((d) => d.status !== 'SUN').length;
    const studentPct = Math.round((presentCount / workingDays) * 100);

    return (
      <div className="space-y-6">
        {/* Child Attendance Banner */}
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                Attendance Record • {parentBatch.name}
              </span>
              <h1 className="text-2xl font-bold mt-2">{parentStudent.fullName}</h1>
              <p className="text-xs text-indigo-200 mt-1">
                Roll No: <span className="font-mono text-white font-bold">{parentStudent.rollNumber}</span> • Standard {parentStudent.standard} ({parentStudent.board})
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-indigo-900/70 p-3.5 rounded-xl border border-indigo-700/60 text-center min-w-[100px]">
                <div className="text-[11px] text-indigo-300">Monthly %</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">{studentPct}%</div>
              </div>
              <div className="bg-indigo-900/70 p-3.5 rounded-xl border border-indigo-700/60 text-center min-w-[100px]">
                <div className="text-[11px] text-indigo-300">Attended</div>
                <div className="text-2xl font-extrabold text-white mt-0.5">{presentCount}/{workingDays}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Heatmap for Child */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              October 2026 Attendance Heatmap
            </h3>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block" /> Present
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-red-500 inline-block" /> Absent
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-400 inline-block" /> Late
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="font-bold text-slate-400 py-1">
                {d}
              </div>
            ))}
            {/* Pad October 1st (Thursday) with 4 empty slots */}
            <div /><div /><div /><div />
            {daysGrid.map((d) => {
              let bg = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 border-emerald-200';
              if (d.status === 'A') bg = 'bg-red-100 dark:bg-red-950/50 text-red-700 border-red-300 font-bold';
              else if (d.status === 'L') bg = 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 border-amber-300 font-bold';
              else if (d.status === 'SUN') bg = 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent';

              return (
                <div
                  key={d.day}
                  className={`p-2.5 rounded-xl border text-xs flex flex-col items-center justify-center min-h-[48px] ${bg}`}
                >
                  <span className="font-semibold">{d.day}</span>
                  <span className="text-[10px] mt-0.5">{d.status}</span>
                </div>
              );
            })}
          </div>

          {/* Missed classes callout */}
          <div className="mt-4 p-3 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/40 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Info className="w-4 h-4 text-orange-500 flex-shrink-0" />
              <span>
                <strong>2 Absences Recorded:</strong> 8th Oct (Medical reason) and 21st Oct.
              </span>
            </div>
            <a
              href="https://wa.me/919825000000?text=Hello%20Jupiter%20Classes%2C%20regarding%20attendance%3A"
              target="_blank"
              rel="noreferrer"
              className="text-orange-600 font-bold hover:underline"
            >
              Contact Institute
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // TEACHER & ADMIN VIEW
  // ==============================================================
  return (
    <div className="space-y-6">
      {/* Top Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck2 className="w-6 h-6 text-orange-500" />
            <span>Attendance Center</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Rapid 1-tap marking (&lt; 60s) • Padra Center • Automatic WhatsApp absentee notifications
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'daily'
                ? 'bg-white dark:bg-slate-900 text-orange-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Daily Sheet
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'reports'
                ? 'bg-white dark:bg-slate-900 text-orange-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Monthly Reports & Heatmap
          </button>
        </div>
      </div>

      {/* ==============================================================
          TAB 1: DAILY ATTENDANCE SHEET
         ============================================================== */}
      {activeTab === 'daily' && (
        <div className="space-y-5">
          {/* Controls Bar: Batch Selector, Date, Session Type */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Batch Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Batch
                </label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500 max-w-[280px]"
                >
                  {DEMO_BATCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Std {b.standard})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Session Type */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Session Type
                </label>
                <select
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value as any)}
                  className="px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                >
                  <option value="regular">Regular Class</option>
                  <option value="extra">Extra Class (Revision)</option>
                  <option value="holiday">Holiday / No Class</option>
                </select>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-end md:self-auto">
              <button
                type="button"
                onClick={markAllPresent}
                className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-emerald-200 dark:border-emerald-800"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark All Present</span>
              </button>
            </div>
          </div>

          {/* Holiday Alert if Selected */}
          {sessionType === 'holiday' && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl space-y-2">
              <div className="font-bold text-amber-800 dark:text-amber-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Marking This Day as Holiday / No Class</span>
              </div>
              <input
                type="text"
                value={holidayReason}
                onChange={(e) => setHolidayReason(e.target.value)}
                placeholder="Reason (e.g. Diwali Vacation, Sunday, Bandh, Heavy Rain)"
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg"
              />
            </div>
          )}

          {/* Live Counters Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] text-slate-500 font-medium">Batch Roster</span>
              <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {counts.total} Students
              </div>
            </div>

            <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 text-center">
              <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                Present
              </span>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {counts.present}
              </div>
            </div>

            <div className="bg-red-50/60 dark:bg-red-950/20 p-3 rounded-xl border border-red-200/80 dark:border-red-900/40 text-center">
              <span className="text-[11px] text-red-700 dark:text-red-300 font-semibold">
                Absent
              </span>
              <div className="text-xl font-bold text-red-600 dark:text-red-400 mt-0.5">
                {counts.absent}
              </div>
            </div>

            <div className="bg-amber-50/60 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/40 text-center">
              <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                Late
              </span>
              <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {counts.late}
              </div>
            </div>

            <div className="bg-indigo-50/60 dark:bg-indigo-950/20 p-3 rounded-xl border border-indigo-200/80 dark:border-indigo-900/40 text-center col-span-2 sm:col-span-1">
              <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold">
                Batch Turnout
              </span>
              <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                {counts.percentage}%
              </div>
            </div>
          </div>

          {/* Student Roster Table (Fast Tapping) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {selectedBatch.name} • Tap status badge to cycle or choose directly:
              </span>
              <span className="text-slate-500 hidden sm:inline">
                Default: <strong>Present</strong> (tap absentees only)
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {batchStudents.map((student, idx) => {
                const currentStatus = attendanceMap[student.id]?.status || 'present';
                const currentRemark = attendanceMap[student.id]?.remark || '';

                return (
                  <div
                    key={student.id}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      currentStatus === 'absent'
                        ? 'bg-red-50/40 dark:bg-red-950/10'
                        : currentStatus === 'late'
                        ? 'bg-amber-50/40 dark:bg-amber-950/10'
                        : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    {/* Student Info */}
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-slate-400 w-6">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            {student.fullName}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            {student.rollNumber}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Parent: {student.parentName} ({student.parentPhone})
                        </div>
                      </div>
                    </div>

                    {/* Status Button Group (Big 48px touch targets for mobile!) */}
                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setStatus(student.id, 'present')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[38px] ${
                          currentStatus === 'present'
                            ? 'bg-emerald-600 text-white shadow-xs scale-105'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Present
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(student.id, 'absent')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[38px] ${
                          currentStatus === 'absent'
                            ? 'bg-red-600 text-white shadow-xs scale-105'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Absent
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(student.id, 'late')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[38px] ${
                          currentStatus === 'late'
                            ? 'bg-amber-500 text-white shadow-xs scale-105'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Late
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(student.id, 'leave')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[38px] ${
                          currentStatus === 'leave'
                            ? 'bg-indigo-600 text-white shadow-xs scale-105'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        Leave
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Submission Bar */}
          <div className="sticky bottom-16 md:bottom-4 z-20 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-400 text-center sm:text-left">
              <strong>{counts.present}</strong> Present •{' '}
              <strong className="text-red-600">{counts.absent}</strong> Absent •{' '}
              <strong>{counts.late}</strong> Late ({counts.percentage}% turnout)
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {absenteesList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsAbsenteeModalOpen(true)}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Notify {absenteesList.length} Absentees</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSubmitAttendance}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30 transition-all cursor-pointer min-h-[44px]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Attendance</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          TAB 2: MONTHLY REPORTS, REGISTER & HEATMAP
         ============================================================== */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Batch
                </label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  {DEMO_BATCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Month
                </label>
                <select
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  <option value="2026-11">November 2026</option>
                  <option value="2026-10">October 2026</option>
                  <option value="2026-09">September 2026</option>
                  <option value="2026-08">August 2026</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleExportToExcel}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Monthly Register (.xlsx)</span>
            </button>
          </div>

          {/* Student-wise Monthly Summary Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Monthly Attendance Percentage ({reportMonth})
                </h3>
                <p className="text-xs text-slate-500">
                  Click on any student to view their 30-day interactive calendar heatmap
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  ≥ 85% Good
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                  75-84% Average
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-semibold">
                  &lt; 75% At Risk!
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {batchStudents.map((st, idx) => {
                // Realistic mock percentage
                let pct = 94;
                if (idx === 8) pct = 68; // At-Risk student (Kavya)
                else if (idx === 4) pct = 78;
                else if (idx === 7) pct = 82;
                else if (idx === 1) pct = 96;

                const isSelected = selectedHeatmapStudentId === st.id;

                return (
                  <div
                    key={st.id}
                    onClick={() => setSelectedHeatmapStudentId(st.id)}
                    className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-orange-50 dark:bg-orange-950/30 border-l-4 border-orange-500'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {st.rollNumber}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {st.fullName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {st.schoolName}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-extrabold ${
                            pct >= 85
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700'
                              : pct >= 75
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700'
                              : 'bg-red-100 dark:bg-red-950 text-red-700'
                          }`}
                        >
                          {pct}%
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          24 of 26 classes
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Heatmap for Selected Student */}
          {selectedHeatmapStudentId && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    Calendar Heatmap: {DEMO_STUDENTS.find((s) => s.id === selectedHeatmapStudentId)?.fullName}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Day-by-day attendance trace for {reportMonth}
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700">
                  {DEMO_STUDENTS.find((s) => s.id === selectedHeatmapStudentId)?.rollNumber}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-xs">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="font-bold text-slate-400 py-1">
                    {d}
                  </div>
                ))}
                {/* 1st Oct padding */}
                <div /><div /><div /><div />
                {Array.from({ length: 31 }, (_, i) => {
                  const day = i + 1;
                  const date = new Date(2026, 9, day);
                  const isSun = date.getDay() === 0;

                  // Demo distribution
                  let status = 'P';
                  if (isSun) status = 'SUN';
                  else if ((day === 7 || day === 19) && selectedHeatmapStudentId === 's-09') status = 'A';
                  else if (day === 12 && selectedHeatmapStudentId === 's-05') status = 'L';

                  let color = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
                  if (status === 'A') color = 'bg-red-500 text-white font-bold';
                  else if (status === 'L') color = 'bg-amber-400 text-slate-900 font-bold';
                  else if (status === 'SUN') color = 'bg-slate-100 dark:bg-slate-800 text-slate-400';

                  return (
                    <div
                      key={day}
                      className={`p-2 rounded-xl flex flex-col items-center justify-center min-h-[44px] ${color}`}
                    >
                      <span className="font-semibold">{day}</span>
                      <span className="text-[10px]">{status}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==============================================================
          MODAL: ABSENTEE WHATSAPP NOTIFICATION DRAWER
         ============================================================== */}
      {isAbsenteeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-red-600 font-bold text-base">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <span>Notify Absentees on WhatsApp ({absenteesList.length})</span>
              </div>
              <button
                onClick={() => setIsAbsenteeModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Language Switcher for WhatsApp text */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Message Language:
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWhatsappLanguage('gu')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    whatsappLanguage === 'gu'
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  ગુજરાતી (Gujarati)
                </button>
                <button
                  type="button"
                  onClick={() => setWhatsappLanguage('en')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    whatsappLanguage === 'en'
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setWhatsappLanguage('hi')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    whatsappLanguage === 'hi'
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  हिन्दी (Hindi)
                </button>
              </div>
            </div>

            {/* Absentees List with 1-Tap Send Buttons */}
            <div className="space-y-3">
              {absenteesList.map((st) => {
                const url = generateAbsenteeWhatsAppUrl({
                  parentPhone: st.parentPhone,
                  studentName: st.fullName,
                  date: selectedDate,
                  batchName: selectedBatch.name,
                  language: whatsappLanguage,
                });
                const isNotified = attendanceMap[st.id]?.notified;

                return (
                  <div
                    key={st.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {st.fullName}
                        </span>
                        <span className="text-[10px] font-mono bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">
                          ABSENT
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Parent: <strong>{st.parentName}</strong> (Ph: {st.parentPhone})
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => markNotified(st.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all ${
                          isNotified
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{isNotified ? 'Sent ✓' : 'Send WhatsApp'}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsAbsenteeModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-300"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

