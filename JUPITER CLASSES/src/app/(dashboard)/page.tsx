'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_TEACHERS,
  DEMO_TESTS,
  DEMO_MARKS_T1,
  DEMO_FEE_DUES,
  DEMO_PAYMENTS,
  DEMO_NOTICES,
} from '@/lib/demo-data';
import {
  Users,
  Layers,
  GraduationCap,
  CalendarCheck2,
  FileSpreadsheet,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  FileUp,
  Sparkles,
  Cake,
  TrendingUp,
  Clock,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { generateFeeReminderWhatsAppUrl } from '@/lib/whatsapp';

export default function DashboardPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Sibling selection for parents
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    user.studentIds?.[0] || 's-01'
  );

  // 1. TEACHER / ADMIN DASHBOARD (All 4 teachers have full administrative control)
  if (user.role !== 'parent_student') {
    const totalStudents = DEMO_STUDENTS.filter((s) => s.isActive).length;
    const totalBatches = DEMO_BATCHES.filter((b) => b.isActive).length;
    const totalTeachers = DEMO_TEACHERS.filter((t) => t.isActive).length;

    // Financial calculations
    const octDues = DEMO_FEE_DUES.filter((d) => d.monthYear === '2026-10');
    const totalExpected = octDues.reduce((acc, d) => acc + d.amountDue, 0);
    const totalCollected = octDues.reduce((acc, d) => acc + d.amountPaid, 0);
    const pendingCount = octDues.filter((d) => d.status === 'overdue' || d.status === 'due').length;

    // Students At Risk (e.g., marks < 40% or fee overdue or low attendance)
    const atRiskStudents = [
      { name: 'Kavya Vaghela', roll: 'JC-1009', batch: 'Std 10 GSEB', reason: 'Score 32% in Maths UT1 + Fee Overdue 22 days', severity: 'high' },
      { name: 'Riya Parmar', roll: 'JC-1008', batch: 'Std 10 GSEB', reason: 'Score 44% in Maths + Attendance 68%', severity: 'medium' },
      { name: 'Devam Pandya', roll: 'JC-1005', batch: 'Std 10 GSEB', reason: 'Fee Overdue ₹2,200 (15 days)', severity: 'low' },
    ];

    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden border border-indigo-800/50">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-48 h-48 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shadow-sm border border-orange-400/30 flex-shrink-0 hidden sm:block">
                <img src="/logo.jpg" alt="JC" className="w-full h-full object-contain p-0.5" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold mb-2 border border-orange-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Padra Coaching Center • 2026-27</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {t.welcomeBack}, {user.name}!
                </h1>
                <p className="text-indigo-200 text-xs sm:text-sm mt-1">
                  Faculty & Administrator ({user.subjects?.join(', ') || 'All Subjects'}) • Standards 5 to 10 (GSEB & English Medium)
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/attendance"
                className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm shadow-orange-500/30 transition-all"
              >
                <CalendarCheck2 className="w-4 h-4" />
                <span>Mark Today</span>
              </Link>
              <Link
                href="/students"
                className="px-3.5 py-2 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-all border border-indigo-700/60"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </Link>
            </div>
          </div>
        </div>

        {/* High Level Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>{t.totalStudents}</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
              {totalStudents}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">
              Std 5-10 • GSEB & Eng
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>{t.activeBatches}</span>
              <Layers className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
              {totalBatches}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {totalTeachers} Faculty members
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>Fees Collected</span>
              <IndianRupee className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
              ₹{totalCollected.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-orange-600 font-medium mt-1">
              ₹{(totalExpected - totalCollected).toLocaleString('en-IN')} pending ({pendingCount} students)
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span>{t.studentsAtRisk}</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">
              3
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Needs academic / fee follow-up
            </div>
          </div>
        </div>

        {/* 2 Columns: Batches Today & Early Warning Hub */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Batches Overview (2 cols) */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Today's Batches (Padra Center)
                </h3>
                <p className="text-xs text-slate-500">
                  Morning & Evening schedules for Class 5 to 10
                </p>
              </div>
              <Link
                href="/batches"
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>View All ({DEMO_BATCHES.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEMO_BATCHES.map((batch) => {
                const teachers = DEMO_TEACHERS.filter((t) => batch.teacherIds.includes(t.id))
                  .map((t) => t.name.split(' ')[0])
                  .join(', ');

                return (
                  <div
                    key={batch.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-orange-300 dark:hover:border-orange-500/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          Std {batch.standard} • {batch.board}
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          ₹{batch.monthlyFee}/mo
                        </span>
                      </div>
                      <h4 className="font-semibold text-slate-900 dark:text-white text-sm mt-2 line-clamp-1">
                        {batch.name}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                        <span>{batch.timeStart} - {batch.timeEnd}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Faculty: <span className="font-medium text-slate-700 dark:text-slate-300">{teachers}</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">
                        {batch.studentCount} students enrolled
                      </span>
                      <Link
                        href={`/attendance?batchId=${batch.id}`}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 dark:bg-orange-950/50 px-2.5 py-1 rounded-lg transition-colors"
                      >
                        Mark Attendance
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Early Warning System & Birthdays */}
          <div className="space-y-6">
            {/* Early Warning "At Risk" Widget */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-900/50 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Early Warning System</span>
                </div>
                <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-bold">
                  3 Flagged
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Auto-detected students requiring urgent teacher/admin intervention.
              </p>

              <div className="space-y-2.5 mt-2">
                {atRiskStudents.map((st, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {st.name}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{st.roll}</span>
                    </div>
                    <div className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                      ⚠️ {st.reason}
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/analytics"
                className="block text-center text-xs font-bold text-orange-600 hover:text-orange-700 pt-1"
              >
                Open Full Analytics Hub →
              </Link>
            </div>

            {/* Birthday Today Widget */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-800 dark:text-white font-bold text-sm">
                <Cake className="w-4 h-4 text-orange-500" />
                <span>Today's Student Birthdays</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-800/40">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white text-xs">
                    Aryan Gandhi (Class 9 Eng Med)
                  </div>
                  <div className="text-[11px] text-slate-500">Turning 14 today • St. Joseph School</div>
                </div>
                <a
                  href="https://wa.me/919825100026?text=Happy%20Birthday%20Aryan!%20Best%20wishes%20from%20Jupiter%20Classes%20Padra."
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1 shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Wish</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. PARENT / STUDENT DASHBOARD (Rameshbhai Patel - Aarav & Dharmi)
  const linkedStudents = DEMO_STUDENTS.filter((s) => user.studentIds?.includes(s.id));
  const activeStudent = linkedStudents.find((s) => s.id === selectedStudentId) || linkedStudents[0] || DEMO_STUDENTS[0];
  const studentBatch = DEMO_BATCHES.find((b) => activeStudent.batchIds.includes(b.id));
  const studentFeeDue = DEMO_FEE_DUES.find((d) => d.studentId === activeStudent.id);
  const studentMark = DEMO_MARKS_T1.find((m) => m.studentId === activeStudent.id);

  return (
    <div className="space-y-6">
      {/* Sibling Switcher Pill */}
      {linkedStudents.length > 1 && (
        <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Select Child (Siblings Linked):
          </div>
          <div className="flex items-center gap-2">
            {linkedStudents.map((st) => (
              <button
                key={st.id}
                onClick={() => setSelectedStudentId(st.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeStudent.id === st.id
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {st.fullName} (Std {st.standard})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Child Summary Card */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shadow-sm border border-orange-400/30 flex-shrink-0 hidden sm:block">
              <img src="/logo.jpg" alt="JC" className="w-full h-full object-contain p-0.5" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold mb-2">
                <span>Parent Portal • {activeStudent.schoolName}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                {activeStudent.fullName}
              </h1>
              <p className="text-indigo-200 text-xs sm:text-sm mt-1">
                Roll No: <span className="font-mono font-bold text-white">{activeStudent.rollNumber}</span> • Standard {activeStudent.standard} ({activeStudent.board})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-indigo-900/60 border border-indigo-700/60 p-3 rounded-xl text-center min-w-[90px]">
              <div className="text-[11px] text-indigo-300 font-medium">Attendance</div>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">94%</div>
            </div>
            <div className="bg-indigo-900/60 border border-indigo-700/60 p-3 rounded-xl text-center min-w-[90px]">
              <div className="text-[11px] text-indigo-300 font-medium">Class Rank</div>
              <div className="text-xl font-bold text-orange-400 mt-0.5">#1</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards for Child */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Latest Test Result */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Latest Test (Mathematics)</span>
            <FileSpreadsheet className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {studentMark ? studentMark.marksObtained : 47}
            </span>
            <span className="text-xs text-slate-400">/ 50 (94%)</span>
          </div>
          <div className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Highest score in batch (Rank 1)</span>
          </div>
          <p className="text-xs text-slate-500 italic mt-2 border-t pt-2 border-slate-100 dark:border-slate-800">
            Teacher Remark: "{studentMark?.remarks || 'Excellent step-by-step problem solving!'}"
          </p>
        </div>

        {/* Fee Status */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Fee Status (October 2026)</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              ₹{studentFeeDue?.amountPaid || 2200}
            </span>
            <span className="text-xs text-slate-400">/ ₹{studentFeeDue?.amountDue || 2200}</span>
          </div>
          <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Payment Cleared (Receipt #JC-2026-0142)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 border-t pt-2 border-slate-100 dark:border-slate-800">
            Mode: UPI GPay • Verified by Jupiter Office
          </p>
        </div>

        {/* Batch Timing */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Enrolled Batch</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="font-bold text-slate-900 dark:text-white text-sm">
            {studentBatch?.name || 'Std 10 GSEB - Board Master'}
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-500" />
            <span>{studentBatch?.timeStart || '07:00 AM'} - {studentBatch?.timeEnd || '08:30 AM'}</span>
          </div>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium border-t pt-2 border-slate-100 dark:border-slate-800">
            Padra Campus • Mon to Sat
          </p>
        </div>
      </div>
    </div>
  );
}

