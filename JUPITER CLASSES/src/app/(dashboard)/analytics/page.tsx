'use client';

import React, { useState, useMemo } from 'react';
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
  LineChart as LineChartIcon,
  AlertTriangle,
  Trophy,
  TrendingUp,
  Download,
  Sliders,
  MessageCircle,
  CheckCircle2,
  HelpCircle,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  TrendingDown,
  FileText,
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

export default function AnalyticsPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Active Tab: 'early_warning' | 'batch_analytics' | 'report_cards'
  const [activeTab, setActiveTab] = useState<'early_warning' | 'batch_analytics' | 'report_cards'>('early_warning');

  // Fixed Institute Threshold Standards (No irritating sliders)
  const MIN_ATTENDANCE = 75;
  const MIN_SCORE = 40;

  // Selected Batch for Batch Analytics
  const [selectedBatchId, setSelectedBatchId] = useState<string>('b-1');
  const selectedBatch = DEMO_BATCHES.find((b) => b.id === selectedBatchId) || DEMO_BATCHES[0];
  const batchStudents = DEMO_STUDENTS.filter((s) => s.batchIds.includes(selectedBatchId));

  // WhatsApp language for alerts
  const [whatsappLang, setWhatsappLang] = useState<'gu' | 'en' | 'hi'>('gu');

  // Auto-flagged "At-Risk" Students logic
  const atRiskStudents = useMemo(() => {
    return DEMO_STUDENTS.map((st, idx) => {
      const reasons: string[] = [];
      let severity: 'high' | 'medium' | 'low' = 'low';

      // 1. Attendance check
      const mockAttendance = idx === 8 ? 68 : idx === 4 ? 72 : 94;
      if (mockAttendance < MIN_ATTENDANCE) {
        reasons.push(`Attendance dropped to ${mockAttendance}% (Below 75% standard)`);
      }

      // 2. Marks check
      const mark = DEMO_MARKS_T1.find((m) => m.studentId === st.id);
      if (mark) {
        const pct = Math.round((mark.marksObtained / 50) * 100);
        if (pct < MIN_SCORE) {
          reasons.push(`Scored ${pct}% in Maths Unit Test 1 (Below 40% passing standard)`);
        }
      }

      // 3. Fee check
      const feeDue = DEMO_FEE_DUES.find((d) => d.studentId === st.id);
      if (feeDue && (feeDue.status === 'overdue' || feeDue.status === 'partial')) {
        const remaining = feeDue.amountDue - feeDue.amountPaid;
        reasons.push(`Tuition fee of ₹${remaining} overdue (> 20 days)`);
      }

      if (reasons.length >= 2) severity = 'high';
      else if (reasons.length === 1) severity = 'medium';

      return {
        student: st,
        reasons,
        severity,
        attendance: mockAttendance,
        isAtRisk: reasons.length > 0,
      };
    })
      .filter((item) => item.isAtRisk)
      .sort((a, b) => (b.severity === 'high' ? 1 : -1));
  }, []);

  // Batch Trend Data for Recharts
  const batchTrendData = [
    { test: 'UT 1 (Real Nos)', average: 32.2, topper: 47, max: 50 },
    { test: 'Weekly (Acids)', average: 18.5, topper: 25, max: 25 },
    { test: 'UT 2 (Triangles)', average: 34.8, topper: 49, max: 50 },
    { test: 'Mid-Term Exam', average: 58.4, topper: 76, max: 80 },
    { test: 'Weekly (Optics)', average: 19.2, topper: 24, max: 25 },
  ];

  // Subject Strengths Data
  const subjectStrengthData = [
    { subject: 'Mathematics', averageScore: 78, passRate: 90 },
    { subject: 'Science (Physics & Chem)', averageScore: 82, passRate: 95 },
    { subject: 'English', averageScore: 85, passRate: 100 },
    { subject: 'Social Science', averageScore: 74, passRate: 88 },
  ];

  // Generate Individual Report Card
  const handleDownloadReportCard = (student: Student) => {
    const isTopper = student.rollNumber === 'JC-1001';
    const isAtRisk = student.rollNumber === 'JC-1009';

    const plainSummary = isTopper
      ? `${student.fullName} has demonstrated outstanding academic dedication with a consistent 94% test average, securing Rank #1 in ${selectedBatch.name}. Regular 94% attendance directly supports this strong performance.`
      : isAtRisk
      ? `${student.fullName}'s test average currently stands at 32%. Attendance has fallen to 68% this month, which strongly correlates with lower exam scores. A parent-teacher discussion is advised to plan remedial practice.`
      : `${student.fullName} shows steady progress with a 76% test average and 88% attendance. Continued focus on algebraic steps will further boost rankings.`;

    generateStudentReportCardPdf({
      studentName: student.fullName,
      rollNumber: student.rollNumber,
      standard: student.standard,
      board: student.board,
      schoolName: student.schoolName,
      parentName: student.parentName,
      batchName: selectedBatch.name,
      month: 'October 2026',
      attendancePct: isAtRisk ? 68 : isTopper ? 94 : 88,
      totalClasses: 26,
      attendedClasses: isAtRisk ? 18 : isTopper ? 24 : 23,
      tests: [
        {
          subject: 'Mathematics',
          testTitle: 'Unit Test 1 - Real Numbers & Polynomials',
          maxMarks: 50,
          marksObtained: isTopper ? 47 : isAtRisk ? 16 : 38,
          percentage: isTopper ? 94 : isAtRisk ? 32 : 76,
          rank: isTopper ? 1 : isAtRisk ? 9 : 4,
          remarks: isTopper ? 'Excellent step-by-step problem solving' : 'Needs daily practice in factorization',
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
      overallPercentage: isTopper ? 95 : isAtRisk ? 35 : 78,
      batchRank: isTopper ? 1 : isAtRisk ? 9 : 4,
      plainLanguageSummary: plainSummary,
      feeStatus: isAtRisk ? 'Pending (₹2,200 Overdue)' : 'Payment Cleared (Receipt #JC-2026-0142)',
    });
  };

  // Bulk Download all report cards in batch
  const handleBulkDownload = () => {
    alert(`Bulk generating ${batchStudents.length} report cards for ${selectedBatch.name}. The browser will download them.`);
    batchStudents.slice(0, 3).forEach((s) => handleDownloadReportCard(s));
  };

  return (
    <div className="space-y-6">
      {/* Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChartIcon className="w-6 h-6 text-orange-500" />
            <span>Performance & Early Warning System</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Attendance-marks correlation • At-risk auto detection • Monthly Report Cards (PDF)
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('early_warning')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'early_warning'
                ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Early Warning ({atRiskStudents.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('batch_analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'batch_analytics'
                ? 'bg-white dark:bg-slate-900 text-orange-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Batch Analytics & Trends
          </button>
          <button
            onClick={() => setActiveTab('report_cards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'report_cards'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Report Cards (PDF)
          </button>
        </div>
      </div>

      {/* ==============================================================
          TAB 1: EARLY WARNING "STUDENTS NEEDING ATTENTION"
         ============================================================== */}
      {activeTab === 'early_warning' && (
        <div className="space-y-5">
          {/* Fixed Standard Early Warning Criteria (No irritating sliders) */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center font-bold text-base shadow-xs">
                  ⚡
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">
                    Automated Institute Detection Criteria:
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Students are automatically flagged for mentor intervention if they breach standard thresholds:
                  </p>
                </div>
              </div>

              {/* 3 Standard Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  Attendance &lt; 75%
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Test Score &lt; 40% (Fail)
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/50 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                  Fees Overdue &gt; 20 Days
                </span>
              </div>
            </div>
          </div>

          {/* At Risk Students List */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-900/50 shadow-xs overflow-hidden">
            <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border-b border-amber-200/80 dark:border-amber-900/40 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-amber-900 dark:text-amber-300 text-sm sm:text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Prioritized Intervention List ({atRiskStudents.length} Students Flagged)</span>
                </h3>
                <p className="text-xs text-amber-800/80 dark:text-amber-400 mt-0.5">
                  Automated correlation: Low attendance directly predicts test score decline.
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border text-xs">
                <span className="text-slate-400 font-medium">Message Lang:</span>
                <button
                  onClick={() => setWhatsappLang('gu')}
                  className={`px-1.5 py-0.5 rounded font-bold ${
                    whatsappLang === 'gu' ? 'bg-orange-500 text-white' : 'text-slate-600'
                  }`}
                >
                  ગુજરાતી
                </button>
                <button
                  onClick={() => setWhatsappLang('en')}
                  className={`px-1.5 py-0.5 rounded font-bold ${
                    whatsappLang === 'en' ? 'bg-orange-500 text-white' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {atRiskStudents.map(({ student, reasons, severity, attendance }) => {
                const batch = DEMO_BATCHES.find((b) => student.batchIds.includes(b.id));

                const msg =
                  whatsappLang === 'gu'
                    ? `નમસ્તે ${student.parentName}જી,\nજ્યુપિટર ક્લાસીસ (પાદરા) તરફથી:\nવિદ્યાર્થી ${student.fullName} ની હાજરી (${attendance}%) અને તાજેતરના ટેસ્ટ પરિણામ અંગે ક્લાસ પર શિક્ષકશ્રી સાથે ચર્ચા કરવા વિનંતી છે.\n- જ્યુપિટર ક્લાસીસ, પાદરા`
                    : `Dear ${student.parentName},\nGreetings from Jupiter Classes Padra.\nRegarding ${student.fullName}, we would like to schedule a short meeting regarding attendance (${attendance}%) and recent unit tests to ensure better exam preparation.\n- Jupiter Classes, Padra`;

                const waUrl = `https://wa.me/91${student.parentPhone}?text=${encodeURIComponent(msg)}`;

                return (
                  <div key={student.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            severity === 'high'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {severity === 'high' ? '⚠️ High Priority' : '🟡 Medium Priority'}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white text-base">
                          {student.fullName}
                        </span>
                        <span className="font-mono text-xs text-slate-400">({student.rollNumber})</span>
                      </div>

                      <div className="text-xs text-slate-500">
                        Class: <strong>Std {student.standard} ({student.board})</strong> • Batch: {batch?.name} • Parent: {student.parentName} ({student.parentPhone})
                      </div>

                      {/* Triggers breakdown */}
                      <div className="space-y-1 pt-1">
                        {reasons.map((r, i) => (
                          <div key={i} className="text-xs font-semibold text-red-700 dark:text-red-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-auto">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Discuss with Parent (WhatsApp)</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          TAB 2: BATCH ANALYTICS & TREND CHARTS
         ============================================================== */}
      {activeTab === 'batch_analytics' && (
        <div className="space-y-6">
          {/* Batch Selector Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Select Batch:
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border rounded-lg"
              >
                {DEMO_BATCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-orange-600 font-semibold">
              {batchStudents.length} Students Analyzed
            </span>
          </div>

          {/* Line Chart: Score Trends across 5 Tests */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Batch Score Progression Trend (Last 5 Tests)
                </h3>
                <p className="text-xs text-slate-500">
                  Tracking class average score vs topper score progression
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 font-semibold text-indigo-600">
                  <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" /> Class Average
                </span>
                <span className="flex items-center gap-1 font-semibold text-orange-500">
                  <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> Topper Score
                </span>
              </div>
            </div>

            <div className="h-64 w-full pt-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={batchTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="test" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="average" stroke="#4F46E5" strokeWidth={3} dot={{ r: 4 }} name="Class Average" />
                  <Line type="monotone" dataKey="topper" stroke="#F97316" strokeWidth={3} dot={{ r: 4 }} name="Topper Score" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2 Cards: Toppers Hall of Fame & Subject Strengths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Toppers Hall of Fame */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>Batch Toppers (Hall of Fame)</span>
                </h4>
                <span className="text-xs text-emerald-600 font-bold">Std 10 Board Master</span>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">🥇</span>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                        Aarav Patel (JC-1001)
                      </div>
                      <div className="text-[11px] text-slate-500">47 / 50 (94%) • Pragati Vidhyalaya</div>
                    </div>
                  </div>
                  <span className="text-xs font-black text-amber-600">Rank #1</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">🥈</span>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                        Diya Shah (JC-1002)
                      </div>
                      <div className="text-[11px] text-slate-500">45 / 50 (90%) • Saraswati Vidyamandir</div>
                    </div>
                  </div>
                  <span className="text-xs font-black text-slate-600">Rank #2</span>
                </div>

                <div className="p-3 rounded-xl bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">🥉</span>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                        Meet Desai (JC-1003)
                      </div>
                      <div className="text-[11px] text-slate-500">41 / 50 (82%) • Pragati Vidhyalaya</div>
                    </div>
                  </div>
                  <span className="text-xs font-black text-orange-600">Rank #3</span>
                </div>
              </div>
            </div>

            {/* Subject Mastery Bar Chart */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-900 dark:text-white text-base">
                Subject-Wise Pass Rates (%)
              </h4>
              <div className="h-52 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectStrengthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="subject" tick={{ fontSize: 10 }} />
                    <YAxis domain={[50, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="passRate" fill="#10B981" radius={[4, 4, 0, 0]} name="Pass Rate %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          TAB 3: BULK PROGRESS REPORT CARDS (PDF)
         ============================================================== */}
      {activeTab === 'report_cards' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Batch:
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border rounded-lg"
              >
                {DEMO_BATCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleBulkDownload}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-orange-500/20 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Bulk Generate All Report Cards (PDF)</span>
            </button>
          </div>

          {/* Student Roster Report Card List */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800">
            {batchStudents.map((st, idx) => {
              const isTopper = idx === 0;
              const isAtRisk = idx === 8;

              return (
                <div
                  key={st.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {st.rollNumber}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {st.fullName}
                      </span>
                      {isTopper && (
                        <span className="text-[10px] bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full">
                          👑 Batch Topper
                        </span>
                      )}
                      {isAtRisk && (
                        <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full">
                          ⚠️ At Risk
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {st.schoolName} • Parent: {st.parentName} ({st.parentPhone})
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right text-xs">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {isTopper ? '94%' : isAtRisk ? '32%' : '76%'} Test Average
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Attendance: {isTopper ? '94%' : isAtRisk ? '68%' : '88%'}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDownloadReportCard(st)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5 text-orange-600" />
                      <span>Download Report PDF</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

