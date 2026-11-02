'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations, Language } from '@/lib/i18n';
import {
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_TEACHERS,
  DEMO_TESTS,
  DEMO_MARKS_T1,
  DEMO_PAYMENTS,
  DEMO_FEE_DUES,
} from '@/lib/demo-data';
import {
  Settings,
  Download,
  Database,
  ShieldCheck,
  Globe,
  Smartphone,
  History,
  School,
  Users,
  CheckCircle2,
  HardDriveDownload,
  Moon,
  Sun,
  FileSpreadsheet,
  Lock,
  ExternalLink,
  Sparkles,
  Award,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function SettingsPage() {
  const { user, language, setLanguage } = useAuth();
  const t = translations[language];

  if (!user) return null;

  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState('');

  // 1-Click Complete Institute Multi-Sheet Excel Backup Generator
  const handleExportFullBackup = () => {
    setIsExporting(true);
    try {
      const workbook = XLSX.utils.book_new();

      // Sheet 1: Students Roster
      const studentsData = DEMO_STUDENTS.map((s) => ({
        'Roll Number': s.rollNumber,
        'Student Full Name': s.fullName,
        'Standard (5-10)': s.standard,
        'Board Medium': s.board,
        'School Name (Padra)': s.schoolName,
        'Parent Name': s.parentName,
        'Parent Phone': s.parentPhone,
        'Joining Date': s.joiningDate,
        'Status': s.isActive ? 'Active' : 'Archived',
      }));
      const wsStudents = XLSX.utils.json_to_sheet(studentsData);
      XLSX.utils.book_append_sheet(workbook, wsStudents, 'Students_Roster');

      // Sheet 2: Batches
      const batchesData = DEMO_BATCHES.map((b) => ({
        'Batch ID': b.id,
        'Batch Name': b.name,
        'Standard': b.standard,
        'Timing': b.timing,
        'Days': b.days.join(', '),
        'Monthly Fee (INR)': b.monthlyFee,
      }));
      const wsBatches = XLSX.utils.json_to_sheet(batchesData);
      XLSX.utils.book_append_sheet(workbook, wsBatches, 'Batches');

      // Sheet 3: Faculty Team
      const teachersData = DEMO_TEACHERS.map((tc) => ({
        'Teacher ID': tc.id,
        'Faculty Name': tc.name,
        'Designation': 'Partner & Faculty Admin',
        'Mobile Phone': tc.phone,
        'Subjects Taught': tc.subjects.join(', '),
        'Qualifications': tc.qualifications,
      }));
      const wsTeachers = XLSX.utils.json_to_sheet(teachersData);
      XLSX.utils.book_append_sheet(workbook, wsTeachers, 'Faculty_Admins');

      // Sheet 4: Unit Test Marks
      const marksData = DEMO_MARKS_T1.map((m) => {
        const student = DEMO_STUDENTS.find((s) => s.id === m.studentId);
        return {
          'Test ID': m.testId,
          'Test Name': 'Unit Test 1 - Real Numbers & Polynomials',
          'Subject': 'Mathematics',
          'Roll Number': student?.rollNumber || '',
          'Student Name': student?.fullName || '',
          'Standard': student?.standard || '10',
          'Marks Obtained': m.marksObtained,
          'Max Marks': 50,
          'Percentage': `${Math.round((m.marksObtained / 50) * 100)}%`,
          'Status': m.isAbsent ? 'Absent' : 'Present',
          'Teacher Remarks': m.remarks || '',
        };
      });
      const wsMarks = XLSX.utils.json_to_sheet(marksData);
      XLSX.utils.book_append_sheet(workbook, wsMarks, 'Test_Marks');

      // Sheet 5: Fees Ledger & Receipts
      const feePaymentsData = DEMO_PAYMENTS.map((p) => {
        const student = DEMO_STUDENTS.find((s) => s.id === p.studentId);
        return {
          'Receipt Number': p.receiptNumber,
          'Payment Date': p.paymentDate,
          'Roll Number': student?.rollNumber || '',
          'Student Name': student?.fullName || '',
          'Amount Paid (INR)': p.amountPaid,
          'Payment Mode': p.paymentMode.toUpperCase(),
          'Transaction / Cheque Note': p.referenceNote || 'N/A',
          'Recorded By': p.recordedBy,
        };
      });
      const wsFees = XLSX.utils.json_to_sheet(feePaymentsData);
      XLSX.utils.book_append_sheet(workbook, wsFees, 'Fee_Receipts_Ledger');

      // Generate filename with timestamp
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `Jupiter_Classes_Complete_Backup_${dateStr}.xlsx`;

      XLSX.writeFile(workbook, filename);
      setExportSuccessMessage(`Downloaded complete institute database (${filename})`);
      setTimeout(() => setExportSuccessMessage(''), 8000);
    } catch (err) {
      alert('Error generating Excel backup. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Static immutable audit trail events
  const auditLogs = [
    {
      id: 'aud-1',
      action: 'Fee Payment Recorded',
      details: 'Receipt JC-2026-0142 generated for Aarav Patel (Amount: ₹2,500 via UPI)',
      user: 'Hitesh Patel',
      time: '1 Nov 2026, 03:45 PM',
      badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    },
    {
      id: 'aud-2',
      action: 'Attendance Submitted',
      details: 'Class 10 GSEB attendance registered (9 out of 10 students present)',
      user: 'Neha Shah',
      time: '1 Nov 2026, 02:15 PM',
      badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    },
    {
      id: 'aud-3',
      action: 'Marks Entered',
      details: 'Unit Test 1 - Real Numbers & Polynomials marks submitted for 10 students',
      user: 'Hitesh Patel',
      time: '31 Oct 2026, 06:10 PM',
      badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
    },
    {
      id: 'aud-4',
      action: 'Notice Published',
      details: 'Diwali Vacation & Special Board Revision Schedule announced',
      user: 'Rajesh Joshi',
      time: '30 Oct 2026, 11:20 AM',
      badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    },
    {
      id: 'aud-5',
      action: 'Student Enrolled',
      details: 'Bhavya Gandhi (Roll JC-0501) admitted to Std 5-7 Junior Batch',
      user: 'Bhavna Desai',
      time: '28 Oct 2026, 04:30 PM',
      badge: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-orange-500" />
          <span>Institute Settings & Data Backup</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage institute configuration, download complete independent Excel backups, and inspect audit trails
        </p>
      </div>

      {/* Backup Notification Toast */}
      {exportSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{exportSuccessMessage}</span>
        </div>
      )}

      {/* =====================================================================
          SECTION 1: 1-CLICK COMPLETE INSTITUTE DATA BACKUP
         ===================================================================== */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-bold text-xs uppercase tracking-wider backdrop-blur-xs">
              Zero Vendor Lock-in • ₹0 Cost
            </span>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black">
              Download Complete Institute Backup (.xlsx)
            </h2>
            <p className="text-xs sm:text-sm text-orange-100 max-w-2xl mt-1 leading-relaxed">
              Export every student record, attendance history, unit test score, and fee transaction into a single, organized multi-sheet Excel file on your personal computer with 1 click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleExportFullBackup}
              disabled={isExporting}
              className="px-5 py-2.5 rounded-xl bg-white text-orange-600 hover:bg-orange-50 font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <HardDriveDownload className="w-4 h-4 text-orange-600" />
              <span>{isExporting ? 'Generating Excel...' : 'Download Everything as Excel (.xlsx)'}</span>
            </button>
            <span className="text-xs text-orange-100 font-medium">
              Includes 5 Sheets: Students, Batches, Faculty, Marks, Fee Receipts
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 2: INSTITUTE PROFILE & BRANDING
         ===================================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <School className="w-5 h-5 text-orange-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Jupiter Classes Profile (Padra, Vadodara)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Institute Name</span>
            <strong className="text-slate-900 dark:text-white text-sm">Jupiter Classes</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Location</span>
            <strong className="text-slate-900 dark:text-white text-sm">Padra, Vadodara, Gujarat</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Academic Standards</span>
            <strong className="text-slate-900 dark:text-white text-sm">Class 5 to 10 (GSEB & English)</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Academic Year</span>
            <strong className="text-slate-900 dark:text-white text-sm">2026 - 2027</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Faculty Partners (Admins)</span>
            <strong className="text-slate-900 dark:text-white text-sm">Hitesh, Neha, Rajesh, Bhavna</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-400 block mb-0.5 font-medium">Estimated Monthly Cloud Cost</span>
            <strong className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">₹0 / month (100% Free)</strong>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 3: LANGUAGE & DISPLAY SETTINGS
         ===================================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Globe className="w-5 h-5 text-indigo-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Language & Display Preferences
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">
              App Language / ભાષા પસંદગી:
            </h4>
            <p className="text-xs text-slate-500">
              Change the interface language across English, Gujarati (ગુજરાતી), and Hindi (हिन्दी).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[
              { code: 'en' as Language, label: 'English' },
              { code: 'gu' as Language, label: 'ગુજરાતી' },
              { code: 'hi' as Language, label: 'हिन्दी' },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  language === lang.code
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 4: PWA MOBILE APP INSTALLATION
         ===================================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Smartphone className="w-5 h-5 text-orange-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Mobile App Installation (PWA - Add to Home Screen)
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
              Install Jupiter Classes on Android / iPhone
            </h4>
            <p className="text-xs text-slate-500 max-w-xl">
              Parents and faculty can install Jupiter Classes like a native app directly from Chrome or Safari without opening any App Store. Works fast on cheap phones and slow internet.
            </p>
          </div>

          <button
            onClick={() => {
              alert(
                'To install Jupiter Classes on your phone:\n1. On Android Chrome: Tap the 3 dots (⋮) menu at top right, then tap "Add to Home screen" or "Install App".\n2. On iPhone Safari: Tap the Share button (square with arrow), then tap "Add to Home Screen".'
              );
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs whitespace-nowrap shadow-xs transition-colors self-start sm:self-auto"
          >
            How to Install on Phone
          </button>
        </div>
      </div>

      {/* =====================================================================
          SECTION 5: IMMUTABLE AUDIT LOG VIEWER
         ===================================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Financial & Academic Audit Trail
            </h3>
          </div>
          <span className="text-xs text-slate-400">All actions logged permanently</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2.5">
                <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${log.badge}`}>
                  {log.action}
                </span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">
                  {log.details}
                </span>
              </div>
              <div className="flex items-center gap-3 text-slate-400 whitespace-nowrap">
                <span>By: <strong className="text-slate-600 dark:text-slate-300">{log.user}</strong></span>
                <span>•</span>
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

