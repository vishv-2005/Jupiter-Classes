'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_TESTS,
  DEMO_MARKS_T1,
  DEMO_FEE_DUES,
  Student,
} from '@/lib/demo-data';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  Download,
  Calendar,
  School,
  Trophy,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Layers,
  Sparkles,
  TrendingUp,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { generateStudentReportCardPdf } from '@/lib/pdf-generator';

export default function StudentProfilePage() {
  const params = useParams();
  const studentId = params?.id as string;
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Find student by ID or roll number
  const student =
    DEMO_STUDENTS.find((s) => s.id === studentId || s.rollNumber === studentId) ||
    DEMO_STUDENTS[0];

  const batch = DEMO_BATCHES.find((b) => student.batchIds.includes(b.id));
  const feeDue = DEMO_FEE_DUES.find((d) => d.studentId === student.id);
  const markT1 = DEMO_MARKS_T1.find((m) => m.studentId === student.id);

  // Check sibling links
  const siblings = DEMO_STUDENTS.filter(
    (s) => s.parentPhone === student.parentPhone && s.id !== student.id
  );

  // Strict Privacy & Authorization Check: Parents can only view their own children
  const isAuthorizedParent =
    user.role !== 'parent_student' ||
    user.studentIds?.includes(student.id) ||
    user.phone === student.parentPhone;

  if (!isAuthorizedParent) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/50 shadow-lg text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center font-bold text-2xl">
          🔒
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Access Restricted / સુરક્ષા ચેતવણી
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          As a registered parent (<strong className="text-slate-900 dark:text-white">{user.name}</strong>), you only have permission to view academic, attendance, and fee records for your own children.
        </p>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-left">
          <p className="text-xs text-slate-500 font-semibold mb-2">Your Linked Children at Jupiter Classes:</p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/students/s-01"
              className="px-3.5 py-2 rounded-lg bg-orange-500 text-white font-semibold text-xs hover:bg-orange-600 transition-colors"
            >
              Aarav Patel (Class 10 - GSEB)
            </Link>
            <Link
              href="/students/s-37"
              className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors"
            >
              Dharmi Patel (Class 7 - English Medium)
            </Link>
          </div>
        </div>
        <div className="pt-2">
          <Link
            href="/students"
            className="inline-flex items-center gap-2 text-sm text-orange-600 hover:text-orange-700 font-semibold"
          >
            ← Return to My Children
          </Link>
        </div>
      </div>
    );
  }

  const isTopper = student.rollNumber === 'JC-1001';
  const isAtRisk = student.rollNumber === 'JC-1009';
  const attendancePct = isAtRisk ? 68 : isTopper ? 94 : 88;
  const overallAvg = isTopper ? 94 : isAtRisk ? 32 : 76;
  const currentRank = isTopper ? 1 : isAtRisk ? 9 : 4;

  // Chart trend data
  const testTrendData = [
    { test: 'UT 1 (Real Nos)', score: isTopper ? 47 : isAtRisk ? 16 : 38, max: 50 },
    { test: 'Weekly (Acids)', score: isTopper ? 24 : isAtRisk ? 10 : 20, max: 25 },
    { test: 'UT 2 (Triangles)', score: isTopper ? 48 : isAtRisk ? 14 : 36, max: 50 },
    { test: 'Mid-Term Exam', score: isTopper ? 76 : isAtRisk ? 28 : 62, max: 80 },
    { test: 'Weekly (Optics)', score: isTopper ? 24 : isAtRisk ? 11 : 19, max: 25 },
  ];

  // Correlation Insight in Plain English
  const correlationInsight = isTopper
    ? `${student.fullName} maintains outstanding 94% class attendance, which directly correlates with his consistent 90%+ scores and #1 rank in ${batch?.name}. No intervention needed.`
    : isAtRisk
    ? `Warning: ${student.fullName}'s attendance fell to 68% this month, which strongly correlates with a 24% decline in recent test marks (32% average). Remedial sessions recommended.`
    : `${student.fullName} demonstrates steady progress with 88% attendance and 76% test average. Regular problem-solving practice will elevate scores further.`;

  // Download Report Card PDF
  const handleDownloadReportCard = () => {
    generateStudentReportCardPdf({
      studentName: student.fullName,
      rollNumber: student.rollNumber,
      standard: student.standard,
      board: student.board,
      schoolName: student.schoolName,
      parentName: student.parentName,
      batchName: batch?.name || 'Class 10 GSEB',
      month: 'October 2026',
      attendancePct,
      totalClasses: 26,
      attendedClasses: isAtRisk ? 18 : 24,
      tests: [
        {
          subject: 'Mathematics',
          testTitle: 'Unit Test 1 - Real Numbers & Polynomials',
          maxMarks: 50,
          marksObtained: isTopper ? 47 : isAtRisk ? 16 : 38,
          percentage: isTopper ? 94 : isAtRisk ? 32 : 76,
          rank: isTopper ? 1 : isAtRisk ? 9 : 4,
          remarks: markT1?.remarks || 'Good step-by-step presentation',
        },
        {
          subject: 'Science',
          testTitle: 'Weekly Test - Chemical Reactions & Acids',
          maxMarks: 25,
          marksObtained: isTopper ? 24 : isAtRisk ? 10 : 20,
          percentage: isTopper ? 96 : isAtRisk ? 40 : 80,
          rank: isTopper ? 1 : isAtRisk ? 8 : 3,
          remarks: 'Good grasp of chemical equations',
        },
      ],
      overallPercentage: overallAvg,
      batchRank: currentRank,
      plainLanguageSummary: correlationInsight,
      feeStatus:
        feeDue?.status === 'paid'
          ? 'Payment Cleared (Receipt #JC-2026-0142)'
          : `Pending (₹${(feeDue?.amountDue || 2200) - (feeDue?.amountPaid || 0)} Due)`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <Link
          href="/students"
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Students Directory</span>
        </Link>

        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/91${student.parentPhone}?text=Hello%20${encodeURIComponent(student.parentName)}%2C%20regarding%20${encodeURIComponent(student.fullName)}%20at%20Jupiter%20Classes%20Padra%3A`}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp Parent</span>
          </a>

          <button
            onClick={handleDownloadReportCard}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Print Report Card (PDF)</span>
          </button>
        </div>
      </div>

      {/* Student Profile Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-orange-500/30">
              {student.fullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded border border-orange-500/30">
                  {student.rollNumber}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-800 text-indigo-200">
                  Std {student.standard} • {student.board}
                </span>
                {siblings.length > 0 && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-700/60">
                    Sibling: {siblings.map((s) => `${s.fullName} (Std ${s.standard})`).join(', ')}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold mt-1.5">{student.fullName}</h1>
              <div className="text-xs text-indigo-200 flex items-center gap-1.5 mt-0.5">
                <School className="w-3.5 h-3.5" />
                <span>{student.schoolName}</span>
              </div>
            </div>
          </div>

          <div className="text-right text-xs text-slate-300">
            <div>Parent: <strong className="text-white">{student.parentName}</strong></div>
            <div className="font-mono">Phone: +91 {student.parentPhone}</div>
            <div className="text-[11px] text-orange-400 mt-1">Enrolled: {student.joiningDate}</div>
          </div>
        </div>
      </div>

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Monthly Attendance</span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {attendancePct}%
          </div>
          <div className={`text-[11px] font-semibold mt-1 ${attendancePct >= 85 ? 'text-emerald-600' : 'text-red-600'}`}>
            {attendancePct >= 85 ? 'Consistent Attendance' : 'Low Attendance Alert!'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Batch Rank</span>
          <div className="text-2xl font-bold text-orange-500 mt-1 flex items-center gap-1">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>#{currentRank}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Overall Average: {overallAvg}%
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Fee Status (Oct 2026)</span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            ₹{feeDue?.amountPaid || 2200}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            {feeDue?.status === 'paid' ? 'Payment Cleared' : 'Pending Installment'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Academic Risk Status</span>
          <div className="text-2xl font-bold mt-1">
            {isAtRisk ? (
              <span className="text-red-600 text-lg flex items-center gap-1">
                <AlertTriangle className="w-5 h-5" /> At Risk
              </span>
            ) : (
              <span className="text-emerald-600 text-lg flex items-center gap-1">
                <CheckCircle2 className="w-5 h-5" /> On Track
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {isAtRisk ? 'Remedial attention needed' : 'Performing above threshold'}
          </div>
        </div>
      </div>

      {/* Attendance-to-Score Correlation Insight Box */}
      <div className="p-4 rounded-xl bg-orange-50/80 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 space-y-1">
        <div className="flex items-center gap-2 font-bold text-orange-900 dark:text-orange-300 text-xs sm:text-sm">
          <Sparkles className="w-4 h-4 text-orange-600" />
          <span>Attendance & Marks Correlation Insight (Plain English):</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {correlationInsight}
        </p>
      </div>

      {/* Marks Progression Line Chart */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Exam Marks Progression Trend
            </h3>
            <p className="text-xs text-slate-500">
              Exam scores achieved across 5 unit and weekly evaluations
            </p>
          </div>
          <span className="text-xs font-semibold text-orange-600">
            Batch: {batch?.name}
          </span>
        </div>

        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={testTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="test" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#F97316" strokeWidth={3} dot={{ r: 5 }} name="Marks Obtained" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

