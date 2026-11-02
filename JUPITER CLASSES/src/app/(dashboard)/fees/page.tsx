'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import {
  DEMO_STUDENTS,
  DEMO_BATCHES,
  DEMO_FEE_DUES,
  DEMO_PAYMENTS,
  FeeDue,
  FeePayment,
  Student,
} from '@/lib/demo-data';
import {
  IndianRupee,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  MessageCircle,
  Plus,
  X,
  FileText,
  ShieldAlert,
  ArrowUpRight,
  Send,
  History,
  Sparkles,
  Printer,
} from 'lucide-react';
import { generateFeeReceiptPdf } from '@/lib/pdf-generator';
import { generateFeeReminderWhatsAppUrl } from '@/lib/whatsapp';

export default function FeesPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Active view tab: 'ledger' | 'defaulters' | 'audit'
  const [activeTab, setActiveTab] = useState<'ledger' | 'defaulters' | 'audit'>('ledger');

  // Filter states
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-10');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Local state for fee dues & payments so additions are immediate!
  const [duesList, setDuesList] = useState<FeeDue[]>(DEMO_FEE_DUES);
  const [paymentsList, setPaymentsList] = useState<FeePayment[]>(DEMO_PAYMENTS);

  // Audit log entries
  const [auditLogs, setAuditLogs] = useState<Array<{
    id: string;
    timestamp: string;
    studentName: string;
    action: string;
    amount: number;
    mode: string;
    receiptNo: string;
    user: string;
  }>>([
    {
      id: 'log-1',
      timestamp: '2026-10-09 11:30 AM',
      studentName: 'Ananya Joshi',
      action: 'Full Fee Payment Received',
      amount: 2200,
      mode: 'Cheque (BOB #492019)',
      receiptNo: 'JC-2026-0145',
      user: 'Prince Gandhi (Admin)',
    },
    {
      id: 'log-2',
      timestamp: '2026-10-08 04:15 PM',
      studentName: 'Meet Desai',
      action: 'Partial Payment (1st Installment)',
      amount: 1100,
      mode: 'Cash at Padra Office',
      receiptNo: 'JC-2026-0144',
      user: 'Prince Gandhi (Admin)',
    },
    {
      id: 'log-3',
      timestamp: '2026-10-07 06:45 PM',
      studentName: 'Khushi Amin',
      action: 'Full Fee Payment Received',
      amount: 2200,
      mode: 'PhonePe UPI',
      receiptNo: 'JC-2026-0146',
      user: 'Prince Gandhi (Admin)',
    },
  ]);

  // Modal: Record Payment
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [targetDue, setTargetDue] = useState<{ due: FeeDue; student: Student } | null>(null);

  const [paymentForm, setPaymentForm] = useState({
    amountPaid: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'upi' as 'cash' | 'upi' | 'cheque' | 'bank',
    referenceNote: '',
  });

  // Modal: WhatsApp Reminder Language
  const [whatsappLanguage, setWhatsappLanguage] = useState<'en' | 'gu' | 'hi'>('gu');

  // ==============================================================
  // PARENT VIEW: MY CHILD'S FEE STATUS & RECEIPTS
  // ==============================================================
  if (user.role === 'parent_student') {
    const parentStudent = DEMO_STUDENTS.find((s) => user.studentIds?.includes(s.id)) || DEMO_STUDENTS[0];
    const studentDues = duesList.filter((d) => d.studentId === parentStudent.id);
    const studentPayments = paymentsList.filter((p) => p.studentId === parentStudent.id);

    const handleDownloadStudentReceipt = (payment: FeePayment) => {
      const due = duesList.find((d) => d.id === payment.feeDueId);
      const batch = DEMO_BATCHES.find((b) => parentStudent.batchIds.includes(b.id));

      generateFeeReceiptPdf({
        receiptNumber: payment.receiptNumber,
        paymentDate: payment.paymentDate,
        studentName: parentStudent.fullName,
        rollNumber: parentStudent.rollNumber,
        standard: parentStudent.standard,
        board: parentStudent.board,
        schoolName: parentStudent.schoolName,
        parentName: parentStudent.parentName,
        parentPhone: parentStudent.parentPhone,
        batchName: batch?.name || 'Class 10 GSEB',
        monthYear: due?.monthYear || '2026-10',
        amountDue: due?.amountDue || 2200,
        amountPaid: payment.amountPaid,
        balanceRemaining: Math.max(0, (due?.amountDue || 2200) - payment.amountPaid),
        paymentMode: payment.paymentMode,
        referenceNote: payment.referenceNote,
        recordedBy: payment.recordedBy,
      });
    };

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-indigo-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                Tuition Fee Records • Padra Center
              </span>
              <h1 className="text-2xl font-bold mt-2">{parentStudent.fullName}</h1>
              <p className="text-xs text-indigo-200 mt-1">
                Roll No: <span className="font-mono text-white font-bold">{parentStudent.rollNumber}</span> • Standard {parentStudent.standard} ({parentStudent.board})
              </p>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-600/40 p-4 rounded-xl text-center min-w-[120px]">
              <div className="text-[11px] text-emerald-300 font-medium">October 2026 Status</div>
              <div className="text-lg font-bold text-emerald-400 mt-1 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Paid (No Dues)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payments History & Official PDF Download */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Payment Receipts & Invoices
            </h3>
            <p className="text-xs text-slate-500">
              Official computer-generated fee receipts with Padra center seal
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {studentPayments.map((payment) => (
              <div
                key={payment.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-950/60 px-2 py-0.5 rounded">
                      Receipt #{payment.receiptNumber}
                    </span>
                    <span className="text-xs text-slate-500">
                      Paid on: <strong>{payment.paymentDate}</strong>
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    Monthly Tuition Fee - October 2026
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Mode: <strong className="capitalize">{payment.paymentMode}</strong> ({payment.referenceNote || 'Verified at office'})
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <div className="text-right">
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                      ₹{payment.amountPaid.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-emerald-600 font-semibold">
                      Payment Cleared
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownloadStudentReceipt(payment)}
                    className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // ADMIN VIEW: FULL FINANCIAL ENGINE & AUDIT
  // ==============================================================
  const filteredDues = duesList.filter((d) => {
    const student = DEMO_STUDENTS.find((s) => s.id === d.studentId);
    if (!student) return false;

    const matchesMonth = selectedMonth === 'all' || d.monthYear === selectedMonth;
    const matchesBatch = selectedBatchFilter === 'all' || d.batchId === selectedBatchFilter;
    const matchesStatus = selectedStatusFilter === 'all' || d.status === selectedStatusFilter;

    const matchesSearch =
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.parentPhone.includes(searchQuery);

    return matchesMonth && matchesBatch && matchesStatus && matchesSearch;
  });

  // KPI Calculations
  const monthDues = duesList.filter((d) => d.monthYear === selectedMonth);
  const totalExpected = monthDues.reduce((acc, d) => acc + d.amountDue, 0);
  const totalCollected = monthDues.reduce((acc, d) => acc + d.amountPaid, 0);
  const totalOutstanding = Math.max(0, totalExpected - totalCollected);
  const defaultersList = monthDues.filter((d) => d.status === 'overdue' || d.status === 'partial');

  // Open Payment Modal
  const openRecordPaymentModal = (due: FeeDue) => {
    const student = DEMO_STUDENTS.find((s) => s.id === due.studentId);
    if (!student) return;

    setTargetDue({ due, student });
    const remaining = due.amountDue - due.amountPaid;
    setPaymentForm({
      amountPaid: String(remaining),
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'upi',
      referenceNote: 'GPay UPI Payment',
    });
    setIsPaymentModalOpen(true);
  };

  // Submit Payment
  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDue) return;

    const paidNum = Number(paymentForm.amountPaid);
    if (isNaN(paidNum) || paidNum <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    const { due, student } = targetDue;
    const newTotalPaid = due.amountPaid + paidNum;
    const newStatus = newTotalPaid >= due.amountDue ? 'paid' : 'partial';

    // 1. Update Due
    const updatedDues = duesList.map((d) =>
      d.id === due.id
        ? {
            ...d,
            amountPaid: newTotalPaid,
            status: newStatus as any,
          }
        : d
    );
    setDuesList(updatedDues);

    // 2. Generate Receipt
    const receiptNum = `JC-2026-${String(paymentsList.length + 155).padStart(4, '0')}`;
    const newPayment: FeePayment = {
      id: `fp-${Date.now()}`,
      receiptNumber: receiptNum,
      feeDueId: due.id,
      studentId: student.id,
      amountPaid: paidNum,
      paymentDate: paymentForm.paymentDate,
      paymentMode: paymentForm.paymentMode,
      referenceNote: paymentForm.referenceNote,
      recordedBy: 'Prince Gandhi (Admin)',
    };
    setPaymentsList([newPayment, ...paymentsList]);

    // 3. Add to Audit Log
    setAuditLogs([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
        studentName: student.fullName,
        action: newStatus === 'paid' ? 'Full Payment Completed' : 'Part-Payment Recorded',
        amount: paidNum,
        mode: paymentForm.paymentMode.toUpperCase(),
        receiptNo: receiptNum,
        user: 'Prince Gandhi (Admin)',
      },
      ...auditLogs,
    ]);

    setIsPaymentModalOpen(false);

    // Auto-generate PDF Receipt immediately
    const batch = DEMO_BATCHES.find((b) => b.id === due.batchId);
    generateFeeReceiptPdf({
      receiptNumber: receiptNum,
      paymentDate: paymentForm.paymentDate,
      studentName: student.fullName,
      rollNumber: student.rollNumber,
      standard: student.standard,
      board: student.board,
      schoolName: student.schoolName,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      batchName: batch?.name || 'Class 10 GSEB',
      monthYear: due.monthYear,
      amountDue: due.amountDue,
      amountPaid: paidNum,
      balanceRemaining: Math.max(0, due.amountDue - newTotalPaid),
      paymentMode: paymentForm.paymentMode,
      referenceNote: paymentForm.referenceNote,
      recordedBy: 'Prince Gandhi (Admin)',
    });

    alert(`Payment of ₹${paidNum.toLocaleString('en-IN')} recorded! PDF Receipt #${receiptNum} downloaded.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <IndianRupee className="w-6 h-6 text-emerald-600" />
            <span>Fees & Accounts Ledger</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manual entry (No payment gateway) • Defaulters • WhatsApp reminders • PDF receipts
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'ledger'
                ? 'bg-white dark:bg-slate-900 text-orange-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Fees Ledger
          </button>
          <button
            onClick={() => setActiveTab('defaulters')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'defaulters'
                ? 'bg-white dark:bg-slate-900 text-red-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span>Defaulters Hub</span>
            <span className="text-[10px] bg-red-100 dark:bg-red-950 text-red-600 px-1.5 py-0.2 rounded-full font-bold">
              {defaultersList.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'audit'
                ? 'bg-white dark:bg-slate-900 text-orange-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Audit Trail
          </button>
        </div>
      </div>

      {/* KPI Financial Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Expected ({selectedMonth})</span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            ₹{totalExpected.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{monthDues.length} Enrolled students</div>
        </div>

        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 shadow-xs">
          <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
            Collected Amount
          </span>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            ₹{totalCollected.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-700/80 mt-1">
            {Math.round((totalCollected / (totalExpected || 1)) * 100)}% Collection rate
          </div>
        </div>

        <div className="bg-red-50/60 dark:bg-red-950/20 p-4 rounded-xl border border-red-200/80 dark:border-red-900/40 shadow-xs">
          <span className="text-xs text-red-700 dark:text-red-300 font-semibold">
            Pending / Outstanding
          </span>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-red-600/80 mt-1">{defaultersList.length} Pending dues</div>
        </div>

        <div className="bg-amber-50/60 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/40 shadow-xs">
          <span className="text-xs text-amber-700 dark:text-amber-300 font-semibold">
            Payment Modes Breakdown
          </span>
          <div className="text-xs text-slate-700 dark:text-slate-300 font-medium space-y-1 mt-1.5">
            <div>UPI: <strong className="text-slate-900 dark:text-white">65%</strong> • Cash: <strong className="text-slate-900 dark:text-white">25%</strong></div>
            <div>Cheque: <strong className="text-slate-900 dark:text-white">10%</strong></div>
          </div>
        </div>
      </div>

      {/* ==============================================================
          TAB 1: FEE LEDGER
         ============================================================== */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student by name, roll no, or phone..."
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-lg font-medium"
              >
                <option value="2026-10">October 2026</option>
                <option value="2026-11">November 2026</option>
                <option value="2026-09">September 2026</option>
              </select>

              <select
                value={selectedBatchFilter}
                onChange={(e) => setSelectedBatchFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-lg font-medium"
              >
                <option value="all">All Batches</option>
                {DEMO_BATCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name.split('-')[0]}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-lg font-medium"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
                <option value="due">Due</option>
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDues.map((due) => {
                const student = DEMO_STUDENTS.find((s) => s.id === due.studentId);
                const batch = DEMO_BATCHES.find((b) => b.id === due.batchId);
                const payment = paymentsList.find((p) => p.feeDueId === due.id);
                const remaining = due.amountDue - due.amountPaid;

                if (!student) return null;

                return (
                  <div
                    key={due.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                          {student.rollNumber}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {student.fullName}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          (Std {student.standard} • {student.board})
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Batch: <span className="font-medium text-slate-700 dark:text-slate-300">{batch?.name}</span> • Parent: {student.parentName} ({student.parentPhone})
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      {/* Financial Badges */}
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            ₹{due.amountPaid.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs text-slate-400">
                            / ₹{due.amountDue.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span
                          className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-0.5 ${
                            due.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : due.status === 'partial'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : due.status === 'overdue'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {due.status === 'paid'
                            ? 'PAID'
                            : due.status === 'partial'
                            ? `PARTIAL (₹${remaining} DUE)`
                            : `OVERDUE (₹${remaining})`}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        {due.status !== 'paid' && (
                          <button
                            onClick={() => openRecordPaymentModal(due)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Record Payment</span>
                          </button>
                        )}

                        {payment && (
                          <button
                            onClick={() =>
                              generateFeeReceiptPdf({
                                receiptNumber: payment.receiptNumber,
                                paymentDate: payment.paymentDate,
                                studentName: student.fullName,
                                rollNumber: student.rollNumber,
                                standard: student.standard,
                                board: student.board,
                                schoolName: student.schoolName,
                                parentName: student.parentName,
                                parentPhone: student.parentPhone,
                                batchName: batch?.name || 'Class 10 GSEB',
                                monthYear: due.monthYear,
                                amountDue: due.amountDue,
                                amountPaid: payment.amountPaid,
                                balanceRemaining: Math.max(0, due.amountDue - due.amountPaid),
                                paymentMode: payment.paymentMode,
                                referenceNote: payment.referenceNote,
                                recordedBy: payment.recordedBy,
                              })
                            }
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                            title="Download PDF Receipt"
                          >
                            <Printer className="w-4 h-4 text-orange-600" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          TAB 2: DEFAULTERS HUB & 1-TAP WHATSAPP REMINDERS
         ============================================================== */}
      {activeTab === 'defaulters' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-red-800 dark:text-red-300 text-sm flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Pending Defaulters Register ({defaultersList.length} Students)</span>
              </h3>
              <p className="text-xs text-red-700/80 dark:text-red-400 mt-0.5">
                Total unpaid fees for {selectedMonth}: <strong>₹{totalOutstanding.toLocaleString('en-IN')}</strong>
              </p>
            </div>

            {/* Language selector for WhatsApp message */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-red-200 text-xs">
              <span className="text-slate-500 font-medium">WhatsApp Language:</span>
              <button
                onClick={() => setWhatsappLanguage('gu')}
                className={`px-2 py-0.5 rounded font-bold ${
                  whatsappLanguage === 'gu' ? 'bg-orange-500 text-white' : 'text-slate-600'
                }`}
              >
                ગુજરાતી
              </button>
              <button
                onClick={() => setWhatsappLanguage('en')}
                className={`px-2 py-0.5 rounded font-bold ${
                  whatsappLanguage === 'en' ? 'bg-orange-500 text-white' : 'text-slate-600'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setWhatsappLanguage('hi')}
                className={`px-2 py-0.5 rounded font-bold ${
                  whatsappLanguage === 'hi' ? 'bg-orange-500 text-white' : 'text-slate-600'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800">
            {defaultersList.map((due) => {
              const student = DEMO_STUDENTS.find((s) => s.id === due.studentId);
              const batch = DEMO_BATCHES.find((b) => b.id === due.batchId);
              const remaining = due.amountDue - due.amountPaid;

              if (!student) return null;

              const reminderUrl = generateFeeReminderWhatsAppUrl({
                parentPhone: student.parentPhone,
                studentName: student.fullName,
                month: 'October 2026',
                amountDue: remaining,
                dueDate: due.dueDate,
                language: whatsappLanguage,
              });

              return (
                <div key={due.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {student.fullName}
                      </span>
                      <span className="font-mono text-xs text-red-600 font-bold bg-red-50 dark:bg-red-950 px-1.5 py-0.5 rounded">
                        ₹{remaining} Overdue
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Parent: <strong>{student.parentName}</strong> ({student.parentPhone}) • Due Date: {due.dueDate}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={reminderUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send WhatsApp Reminder</span>
                    </a>
                    <button
                      onClick={() => openRecordPaymentModal(due)}
                      className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs"
                    >
                      Record Payment
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==============================================================
          TAB 3: FINANCIAL AUDIT TRAIL
         ============================================================== */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Financial Audit Log (Who, When, What)
            </h3>
            <p className="text-xs text-slate-500">
              Immutable history of every payment, receipt generation, and status change
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {log.studentName}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded font-bold">
                      ₹{log.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">({log.receiptNo})</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {log.action} • Mode: {log.mode}
                  </div>
                </div>

                <div className="text-right text-xs text-slate-400">
                  <div>{log.timestamp}</div>
                  <div className="text-[11px] text-indigo-600 font-medium">{log.user}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==============================================================
          MODAL: RECORD PAYMENT FORM
         ============================================================== */}
      {isPaymentModalOpen && targetDue && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Record Fee Payment
                </h3>
                <p className="text-xs text-slate-500">
                  {targetDue.student.fullName} (Std {targetDue.student.standard})
                </p>
              </div>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-1 rounded-full text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-3.5 text-xs sm:text-sm">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Monthly Agreed Fee:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ₹{targetDue.due.amountDue.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Amount Paying Now (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={paymentForm.amountPaid}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amountPaid: e.target.value })}
                  placeholder="Enter amount"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-bold text-base text-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentForm.paymentDate}
                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={paymentForm.paymentMode}
                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-semibold"
                  >
                    <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="cash">Cash (Counter)</option>
                    <option value="cheque">Cheque</option>
                    <option value="bank">Bank Transfer / NEFT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reference Note / Transaction ID
                </label>
                <input
                  type="text"
                  value={paymentForm.referenceNote}
                  onChange={(e) => setPaymentForm({ ...paymentForm, referenceNote: e.target.value })}
                  placeholder="e.g. GPay UPI Ref #492019401"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs shadow-xs"
                >
                  Save & Print Receipt PDF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

