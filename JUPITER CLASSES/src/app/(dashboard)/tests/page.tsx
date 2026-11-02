'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  DEMO_TESTS,
  DEMO_MARKS_T1,
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_TEACHERS,
  Test,
  TestMark,
} from '@/lib/demo-data';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Filter,
  Trophy,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle2,
  X,
  Download,
  Upload,
  Calendar,
  Layers,
  ArrowLeft,
  Save,
  Clock,
  Sparkles,
  Check,
  Percent,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export default function TestsPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Test lists state
  const [testsList, setTestsList] = useState<Test[]>(DEMO_TESTS);
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');

  // Active Test being edited/viewed (null means viewing test directory)
  const [activeTestId, setActiveTestId] = useState<string | null>(null);

  // Marks map: studentId -> { marksObtained, isAbsent, remarks }
  const [marksState, setMarksState] = useState<Record<string, { marksObtained: number | string; isAbsent: boolean; remarks: string }>>(() => {
    const initial: Record<string, { marksObtained: number | string; isAbsent: boolean; remarks: string }> = {};
    DEMO_MARKS_T1.forEach((m) => {
      initial[m.studentId] = {
        marksObtained: m.marksObtained,
        isAbsent: m.isAbsent,
        remarks: m.remarks || '',
      };
    });
    return initial;
  });

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [excelPreview, setExcelPreview] = useState<any[]>([]);

  // New Test form state
  const [newTest, setNewTest] = useState({
    title: '',
    batchId: 'b-1',
    subject: 'Mathematics',
    testDate: new Date().toISOString().split('T')[0],
    maxMarks: 50,
    passingMarks: 18,
    testType: 'unit' as 'weekly' | 'unit' | 'midterm' | 'final',
  });

  const activeTest = useMemo(() => {
    return testsList.find((t) => t.id === activeTestId) || null;
  }, [testsList, activeTestId]);

  const activeBatch = useMemo(() => {
    if (!activeTest) return null;
    return DEMO_BATCHES.find((b) => b.id === activeTest.batchId) || DEMO_BATCHES[0];
  }, [activeTest]);

  // Students in active test's batch
  const testStudents = useMemo(() => {
    if (!activeTest) return [];
    return DEMO_STUDENTS.filter((s) => s.batchIds.includes(activeTest.batchId));
  }, [activeTest]);

  // Real-time calculation of percentages, ranks, averages (excluding absentees!)
  const computedMarks = useMemo(() => {
    if (!activeTest) return [];

    const list = testStudents.map((st) => {
      const entry = marksState[st.id] || { marksObtained: 0, isAbsent: false, remarks: '' };
      const numMarks = entry.marksObtained === '' ? 0 : Number(entry.marksObtained);
      const pct = entry.isAbsent ? 0 : Math.round((numMarks / activeTest.maxMarks) * 100);
      const isPassed = !entry.isAbsent && numMarks >= activeTest.passingMarks;

      return {
        student: st,
        marksObtained: entry.marksObtained,
        numMarks,
        isAbsent: entry.isAbsent,
        remarks: entry.remarks,
        percentage: pct,
        isPassed,
      };
    });

    // Compute ranks only for students who are PRESENT (sorted by marks descending)
    const presentStudents = list
      .filter((item) => !item.isAbsent)
      .sort((a, b) => b.numMarks - a.numMarks);

    const rankMap: Record<string, number> = {};
    let currentRank = 1;

    presentStudents.forEach((item, index) => {
      if (index > 0 && item.numMarks < presentStudents[index - 1].numMarks) {
        currentRank = index + 1;
      }
      rankMap[item.student.id] = currentRank;
    });

    return list.map((item) => ({
      ...item,
      rank: item.isAbsent ? null : rankMap[item.student.id] || null,
    }));
  }, [activeTest, testStudents, marksState]);

  // Batch Test Statistics
  const stats = useMemo(() => {
    if (!activeTest) return null;

    const presentList = computedMarks.filter((m) => !m.isAbsent);
    const totalPresent = presentList.length;
    const totalAbsent = computedMarks.filter((m) => m.isAbsent).length;

    if (totalPresent === 0) {
      return { totalPresent: 0, totalAbsent, highest: 0, lowest: 0, average: 0, passPct: 0 };
    }

    const scores = presentList.map((m) => m.numMarks);
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);
    const sum = scores.reduce((acc, val) => acc + val, 0);
    const average = Math.round((sum / totalPresent) * 10) / 10;
    const passCount = presentList.filter((m) => m.isPassed).length;
    const passPct = Math.round((passCount / totalPresent) * 100);

    return { totalPresent, totalAbsent, highest, lowest, average, passPct };
  }, [activeTest, computedMarks]);

  // Update mark handler (strips leading 0s, supports empty backspace)
  const handleMarkChange = (studentId: string, val: string) => {
    if (!activeTest) return;
    if (val === '') {
      setMarksState((prev) => ({
        ...prev,
        [studentId]: {
          ...prev[studentId],
          marksObtained: '',
          isAbsent: false,
        },
      }));
      return;
    }

    // Strip leading zeros before digits (e.g. "050" -> "50", "023" -> "23", but keep "0" if single 0)
    const cleanStr = val.replace(/^0+(?=\d)/, '');
    const num = Math.min(Math.max(0, Number(cleanStr)), activeTest.maxMarks);

    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        marksObtained: num,
        isAbsent: false,
      },
    }));
  };

  const handleMarkBlur = (studentId: string) => {
    setMarksState((prev) => {
      const current = prev[studentId];
      if (current && (current.marksObtained === '' || isNaN(Number(current.marksObtained)))) {
        return {
          ...prev,
          [studentId]: {
            ...current,
            marksObtained: 0,
          },
        };
      }
      return prev;
    });
  };

  // Toggle absent handler
  const handleToggleAbsent = (studentId: string) => {
    setMarksState((prev) => {
      const current = prev[studentId] || { marksObtained: 0, isAbsent: false, remarks: '' };
      return {
        ...prev,
        [studentId]: {
          ...current,
          isAbsent: !current.isAbsent,
        },
      };
    });
  };

  // Update remarks handler
  const handleRemarkChange = (studentId: string, remark: string) => {
    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks: remark,
      },
    }));
  };

  // Create new test handler
  const handleCreateTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTest.title) {
      alert('Please enter test title');
      return;
    }

    const created: Test = {
      id: `tst-${Date.now()}`,
      title: newTest.title,
      batchId: newTest.batchId,
      standard: DEMO_BATCHES.find((b) => b.id === newTest.batchId)?.standard || '10',
      subject: newTest.subject,
      testDate: newTest.testDate,
      maxMarks: Number(newTest.maxMarks),
      passingMarks: Number(newTest.passingMarks),
      testType: newTest.testType,
    };

    setTestsList([created, ...testsList]);
    setIsCreateModalOpen(false);
    setActiveTestId(created.id); // Open directly into marks entry grid
    alert(`Test "${created.title}" scheduled! You can now enter marks.`);
  };

  // Download Marks Excel Template
  const handleDownloadMarksTemplate = () => {
    if (!activeTest) return;

    const data = testStudents.map((st) => ({
      'Roll Number': st.rollNumber,
      'Student Name': st.fullName,
      'Marks Obtained': '',
      'Is Absent (YES / NO)': 'NO',
      'Teacher Remark': '',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Marks Template');
    XLSX.writeFile(
      wb,
      `Jupiter_Classes_Marks_${activeTest.title.replace(/\s+/g, '_')}.xlsx`
    );
  };

  // Handle Excel Upload for Marks
  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeTest) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data: any[] = XLSX.utils.sheet_to_json(ws);

        const validated = data.map((row) => {
          const roll = String(row['Roll Number'] || row['Roll No'] || '').trim();
          const student = testStudents.find((s) => s.rollNumber === roll);
          const rawMarks = row['Marks Obtained'] || row['Marks'];
          const isAbsent = String(row['Is Absent (YES / NO)'] || '').toUpperCase().includes('Y');
          const remark = row['Teacher Remark'] || '';

          const numMarks = Number(rawMarks);
          let error = null;
          if (!student) {
            error = `Roll ${roll} not in this batch`;
          } else if (!isAbsent && (isNaN(numMarks) || numMarks < 0 || numMarks > activeTest.maxMarks)) {
            error = `Marks must be between 0 and ${activeTest.maxMarks}`;
          }

          return {
            roll,
            name: student ? student.fullName : 'Unknown',
            studentId: student?.id,
            marks: isAbsent ? 0 : numMarks,
            isAbsent,
            remark,
            isValid: !error,
            error,
          };
        });

        setExcelPreview(validated);
      } catch (err) {
        alert('Could not parse Excel file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Commit valid imported marks
  const handleCommitExcelMarks = () => {
    const valid = excelPreview.filter((r) => r.isValid && r.studentId);
    if (valid.length === 0) {
      alert('No valid marks to import.');
      return;
    }

    const updated = { ...marksState };
    valid.forEach((r) => {
      updated[r.studentId] = {
        marksObtained: r.marks,
        isAbsent: r.isAbsent,
        remarks: r.remark,
      };
    });

    setMarksState(updated);
    setIsExcelModalOpen(false);
    setExcelPreview([]);
    alert(`Successfully imported marks for ${valid.length} students!`);
  };

  // Export Graded Results to Excel
  const handleExportResults = () => {
    if (!activeTest) return;

    const rows = computedMarks.map((m) => ({
      'Roll No': m.student.rollNumber,
      'Student Name': m.student.fullName,
      'Standard': m.student.standard,
      'Board': m.student.board,
      'Marks Obtained': m.isAbsent ? 'ABSENT' : m.marksObtained,
      'Max Marks': activeTest.maxMarks,
      'Percentage': m.isAbsent ? 'N/A' : `${m.percentage}%`,
      'Rank in Batch': m.rank ? `#${m.rank}` : 'ABSENT',
      'Result': m.isAbsent ? 'ABSENT' : m.isPassed ? 'PASSED' : 'FAILED',
      'Teacher Remark': m.remarks,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');
    XLSX.writeFile(
      wb,
      `Jupiter_Classes_Results_${activeTest.title.replace(/\s+/g, '_')}.xlsx`
    );
  };

  // ==============================================================
  // PARENT / STUDENT VIEW (Scorecards & Progress)
  // ==============================================================
  if (user.role === 'parent_student') {
    const parentStudent = DEMO_STUDENTS.find((s) => user.studentIds?.includes(s.id)) || DEMO_STUDENTS[0];

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                Tests & Examinations • Padra Center
              </span>
              <h1 className="text-2xl font-bold mt-2">{parentStudent.fullName}</h1>
              <p className="text-xs text-indigo-200 mt-1">
                Roll No: <span className="font-mono text-white font-bold">{parentStudent.rollNumber}</span> • Standard {parentStudent.standard} ({parentStudent.board})
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-indigo-900/70 p-3.5 rounded-xl border border-indigo-700/60 text-center min-w-[100px]">
                <div className="text-[11px] text-indigo-300">Latest Rank</div>
                <div className="text-2xl font-extrabold text-orange-400 mt-0.5">#1 Topper</div>
              </div>
              <div className="bg-indigo-900/70 p-3.5 rounded-xl border border-indigo-700/60 text-center min-w-[100px]">
                <div className="text-[11px] text-indigo-300">Avg Score</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-0.5">92%</div>
              </div>
            </div>
          </div>
        </div>

        {/* List of Tests taken by student */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Performance Scorecards (2026-27 Session)
            </h3>
            <p className="text-xs text-slate-500">
              Unit tests, weekly revisions, and mid-term marks with teacher remarks
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {DEMO_TESTS.map((test) => {
              // Demo score for Aarav Patel
              const isT1 = test.id === 'tst-1';
              const marks = isT1 ? 47 : 24;
              const pct = Math.round((marks / test.maxMarks) * 100);
              const rank = isT1 ? 1 : 2;
              const remark = isT1 ? 'Excellent step-by-step problem solving!' : 'Well prepared for chemistry formulas.';

              return (
                <div key={test.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {test.subject} • {test.testType.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{test.testDate}</span>
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">
                      {test.title}
                    </h4>
                    <p className="text-xs text-slate-500 italic">
                      Teacher Remark: "{remark}"
                    </p>
                  </div>

                  <div className="flex items-center gap-4 self-end md:self-auto">
                    {/* Score Box */}
                    <div className="text-right">
                      <div className="text-2xl font-black text-slate-900 dark:text-white">
                        {marks} <span className="text-xs font-normal text-slate-400">/ {test.maxMarks}</span>
                      </div>
                      <div className="text-xs font-bold text-emerald-600">
                        {pct}% (Passed)
                      </div>
                    </div>

                    {/* Rank Badge */}
                    <div className="px-3 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-center min-w-[70px]">
                      <div className="text-[10px] text-orange-600 font-bold uppercase">Batch Rank</div>
                      <div className="text-base font-extrabold text-orange-600 flex items-center justify-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>#{rank}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // TEACHER & ADMIN: FAST MARKS ENTRY & RANK ENGINE
  // ==============================================================
  if (activeTest) {
    return (
      <div className="space-y-6">
        {/* Top Back Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            onClick={() => setActiveTestId(null)}
            className="self-start px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Tests</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMarksTemplate}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-indigo-600" />
              <span>Marks Template (.xlsx)</span>
            </button>

            <button
              onClick={() => setIsExcelModalOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-600" />
              <span>Upload Excel Marks</span>
            </button>

            <button
              onClick={handleExportResults}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Results</span>
            </button>
          </div>
        </div>

        {/* Test Header Card */}
        <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
              {activeTest.subject} • {activeTest.testType.toUpperCase()}
            </span>
            <span className="text-xs text-indigo-200">
              Date: <strong>{activeTest.testDate}</strong>
            </span>
            <span className="text-xs text-indigo-200">
              Batch: <strong>{activeBatch?.name}</strong>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {activeTest.title}
          </h2>
          <div className="flex items-center gap-4 text-xs text-indigo-200">
            <span>Max Marks: <strong className="text-white">{activeTest.maxMarks}</strong></span>
            <span>Passing Marks: <strong className="text-white">{activeTest.passingMarks}</strong></span>
            <span>Batch Students: <strong className="text-white">{testStudents.length}</strong></span>
          </div>
        </div>

        {/* Real-time KPI Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] text-slate-500 font-medium">Batch Average</span>
              <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                {stats.average} <span className="text-xs font-normal text-slate-400">/ {activeTest.maxMarks}</span>
              </div>
            </div>

            <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 text-center">
              <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                Highest Score
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {stats.highest}
              </div>
            </div>

            <div className="bg-amber-50/60 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/40 text-center">
              <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                Lowest Score
              </span>
              <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                {stats.lowest}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] text-slate-500 font-medium">Pass Percentage</span>
              <div className="text-2xl font-extrabold text-emerald-600 mt-0.5">
                {stats.passPct}%
              </div>
            </div>

            <div className="bg-red-50/60 dark:bg-red-950/20 p-3 rounded-xl border border-red-200/80 dark:border-red-900/40 text-center col-span-2 sm:col-span-1">
              <span className="text-[11px] text-red-700 dark:text-red-300 font-semibold">
                Absent on Test
              </span>
              <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 mt-0.5">
                {stats.totalAbsent}
              </div>
            </div>
          </div>
        )}

        {/* Fast Marks Entry Table with Instant Rankings */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Student Marks Grid • Fast numeric keyboard entry:
            </span>
            <span className="text-slate-500 hidden sm:inline">
              Ranks calculate automatically as marks are typed
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {computedMarks.map((item, idx) => {
              const isTopper = item.rank === 1;

              return (
                <div
                  key={item.student.id}
                  className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    item.isAbsent
                      ? 'bg-slate-50/60 dark:bg-slate-800/20 opacity-75'
                      : isTopper
                      ? 'bg-amber-50/30 dark:bg-amber-950/10'
                      : 'hover:bg-slate-50/40'
                  }`}
                >
                  {/* Student Info & Rank */}
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className="w-10 text-center">
                      {item.isAbsent ? (
                        <span className="text-[10px] font-bold text-slate-400">ABS</span>
                      ) : (
                        <span
                          className={`inline-flex items-center justify-center font-extrabold text-xs px-2 py-0.5 rounded-full ${
                            item.rank === 1
                              ? 'bg-amber-400 text-slate-900 shadow-xs'
                              : item.rank === 2
                              ? 'bg-slate-300 text-slate-800'
                              : item.rank === 3
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.rank === 1 ? '👑 #1' : `#${item.rank}`}
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {item.student.fullName}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                          {item.student.rollNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.student.schoolName}
                      </div>
                    </div>
                  </div>

                  {/* Marks Inputs & Toggles */}
                  <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-auto">
                    {/* Absent Toggle Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleAbsent(item.student.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[38px] ${
                        item.isAbsent
                          ? 'bg-red-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item.isAbsent ? 'Absent' : 'Mark Absent'}
                    </button>

                    {/* Numeric Marks Input */}
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        disabled={item.isAbsent}
                        value={item.isAbsent ? '' : item.marksObtained}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const clean = e.target.value.replace(/^0+(?=\d)/, '');
                          e.target.value = clean;
                          handleMarkChange(item.student.id, clean);
                        }}
                        onBlur={() => handleMarkBlur(item.student.id)}
                        placeholder="0"
                        min={0}
                        max={activeTest.maxMarks}
                        className={`w-16 px-2.5 py-1.5 text-center font-bold text-sm rounded-lg border min-h-[38px] ${
                          item.isAbsent
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border-slate-200'
                            : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-orange-500'
                        }`}
                      />
                      <span className="text-xs text-slate-400 font-bold">
                        / {activeTest.maxMarks}
                      </span>
                    </div>

                    {/* Percentage Display */}
                    <span
                      className={`w-14 text-center text-xs font-bold px-1.5 py-1 rounded-md ${
                        item.isAbsent
                          ? 'text-slate-400'
                          : item.percentage >= 80
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : item.percentage >= 40
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {item.isAbsent ? '-' : `${item.percentage}%`}
                    </span>

                    {/* Teacher Remark Input */}
                    <input
                      type="text"
                      value={item.remarks}
                      onChange={(e) => handleRemarkChange(item.student.id, e.target.value)}
                      placeholder="Add short teacher remark..."
                      className="w-44 sm:w-56 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Save Button */}
        <div className="sticky bottom-16 md:bottom-4 z-20 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Average Score: <strong>{stats?.average}</strong> • Highest: <strong>{stats?.highest}</strong>
          </div>
          <button
            onClick={() => alert('Marks saved successfully! Ranks and student averages updated.')}
            className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-orange-500/30 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save All Marks</span>
          </button>
        </div>

        {/* MODAL: Upload Marks Excel */}
        {isExcelModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Upload Test Marks from Excel
                </h3>
                <button
                  onClick={() => setIsExcelModalOpen(false)}
                  className="p-1 rounded-full text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-orange-500 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/20">
                  <Upload className="w-8 h-8 text-orange-500 mb-2" />
                  <span className="font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    Click to select filled marks Excel (.xlsx) file
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    Validates marks automatically against Max Marks ({activeTest.maxMarks})
                  </span>
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleExcelUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {excelPreview.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Validation Preview ({excelPreview.filter((r) => r.isValid).length} Valid, {excelPreview.filter((r) => !r.isValid).length} Errors)
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y text-xs">
                    {excelPreview.map((row, idx) => (
                      <div
                        key={idx}
                        className={`p-2 flex items-center justify-between ${
                          row.isValid ? 'bg-emerald-50/40' : 'bg-red-50/60'
                        }`}
                      >
                        <div>
                          <span className="font-bold">{row.name}</span> ({row.roll})
                          <div className="text-[11px] text-slate-500">
                            Marks: {row.isAbsent ? 'ABSENT' : row.marks}
                          </div>
                        </div>
                        {!row.isValid && (
                          <span className="text-xs font-semibold text-red-600">
                            {row.error}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsExcelModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs"
                >
                  Cancel
                </button>
                {excelPreview.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCommitExcelMarks}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                  >
                    Import {excelPreview.filter((r) => r.isValid).length} Valid Marks
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==============================================================
  // TESTS DIRECTORY & SCHEDULE OVERVIEW
  // ==============================================================
  const filteredTests = testsList.filter((test) => {
    const matchesBatch = selectedBatchFilter === 'all' || test.batchId === selectedBatchFilter;
    const matchesType = selectedTypeFilter === 'all' || test.testType === selectedTypeFilter;
    return matchesBatch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-orange-500" />
            <span>Tests & Examinations</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Unit tests, weekly exams, automated rank calculation, and marksheets
          </p>
        </div>

        {user.role !== 'parent_student' && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule New Test</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Filter by Batch
          </label>
          <select
            value={selectedBatchFilter}
            onChange={(e) => setSelectedBatchFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border rounded-lg font-medium"
          >
            <option value="all">All Batches</option>
            {DEMO_BATCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Exam Type
          </label>
          <select
            value={selectedTypeFilter}
            onChange={(e) => setSelectedTypeFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border rounded-lg font-medium"
          >
            <option value="all">All Exam Types</option>
            <option value="unit">Unit Tests</option>
            <option value="weekly">Weekly Revision</option>
            <option value="midterm">Mid-Term Exams</option>
            <option value="final">Final Exams</option>
          </select>
        </div>
      </div>

      {/* Tests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTests.map((test) => {
          const batch = DEMO_BATCHES.find((b) => b.id === test.batchId);

          return (
            <div
              key={test.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-orange-400 transition-all space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    Std {test.standard} • {test.subject}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 bg-orange-50 dark:bg-orange-950/60 px-2 py-0.5 rounded">
                    {test.testType}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base mt-2.5">
                  {test.title}
                </h3>
                <div className="text-xs text-slate-500 mt-1 line-clamp-1">
                  Batch: {batch?.name}
                </div>

                <div className="mt-3.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-orange-500" />
                    <span>Conducted: {test.testDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-emerald-500" />
                    <span>
                      Max Marks: <strong>{test.maxMarks}</strong> (Passing: {test.passingMarks})
                    </span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => setActiveTestId(test.id)}
                  className="flex-1 py-2 text-center rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs shadow-xs transition-colors"
                >
                  Enter / View Marks Grid
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: Schedule Test */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Schedule New Test (Padra)
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-full text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Test Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTest.title}
                  onChange={(e) => setNewTest({ ...newTest, title: e.target.value })}
                  placeholder="e.g. Unit Test 2 - Quadratic Equations & Trigonometry"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Batch *
                  </label>
                  <select
                    value={newTest.batchId}
                    onChange={(e) => setNewTest({ ...newTest, batchId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    {DEMO_BATCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTest.subject}
                    onChange={(e) => setNewTest({ ...newTest, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Test Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newTest.testDate}
                    onChange={(e) => setNewTest({ ...newTest, testDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Max Marks *
                  </label>
                  <input
                    type="number"
                    required
                    value={newTest.maxMarks}
                    onChange={(e) => setNewTest({ ...newTest, maxMarks: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Passing *
                  </label>
                  <input
                    type="number"
                    required
                    value={newTest.passingMarks}
                    onChange={(e) => setNewTest({ ...newTest, passingMarks: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Test Type
                </label>
                <select
                  value={newTest.testType}
                  onChange={(e) => setNewTest({ ...newTest, testType: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  <option value="weekly">Weekly Revision Test</option>
                  <option value="unit">Unit Test</option>
                  <option value="midterm">Mid-Term Examination</option>
                  <option value="final">Final Preliminary / Board Mock</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                >
                  Schedule Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

