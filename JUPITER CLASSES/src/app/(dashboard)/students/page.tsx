'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import { DEMO_STUDENTS, DEMO_BATCHES, Student } from '@/lib/demo-data';
import {
  Users,
  Search,
  Filter,
  Plus,
  FileSpreadsheet,
  Phone,
  MessageCircle,
  ExternalLink,
  CheckCircle,
  XCircle,
  School,
  X,
  Download,
  Upload,
  Edit3,
  UserMinus,
  UserCheck,
  AlertCircle,
  Calendar,
  Award,
  FileText,
  Lock,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { generateStudentReportCardPdf } from '@/lib/pdf-generator';

export default function StudentsPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  const [studentsList, setStudentsList] = useState<Student[]>(DEMO_STUDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStandard, setSelectedStandard] = useState<string>('all');
  const [selectedBoard, setSelectedBoard] = useState<string>('all');
  const [rosterTab, setRosterTab] = useState<'active' | 'archived'>('active');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importStatusMessage, setImportStatusMessage] = useState('');

  // Edit Student Modal state
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Deactivate Student Modal state
  const [deactivatingStudent, setDeactivatingStudent] = useState<Student | null>(null);

  // New Student Form state
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    rollNumber: `JC-${1000 + studentsList.length + 1}`,
    standard: '10' as '5' | '6' | '7' | '8' | '9' | '10',
    board: 'GSEB' as 'GSEB' | 'English Medium',
    schoolName: 'Pragati Vidhyalaya, Padra',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    joiningDate: new Date().toISOString().split('T')[0],
    batchId: 'b-1',
  });

  // =========================================================================
  // 1. STRICT PARENT VIEW LOGIC: Parents only see their own children
  // =========================================================================
  if (user.role === 'parent_student') {
    const myChildren = studentsList.filter(
      (s) => user.studentIds?.includes(s.id) || s.parentPhone === user.phone
    );

    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Parent Portal Header */}
        <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 p-6 rounded-2xl text-white shadow-md border border-indigo-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-semibold mb-2 border border-orange-500/30">
                <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                <span>Parent Portal • {t.instituteName} Padra</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {(t as any).myChildren || 'My Children'} (મારા બાળકો)
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1">
                Viewing enrolled academic profile(s) for parent:{' '}
                <strong className="text-white font-semibold">{user.name}</strong> (Ph: {user.phone})
              </p>
            </div>

            <div className="bg-indigo-800/60 border border-indigo-700/60 px-4 py-2.5 rounded-xl text-center self-start sm:self-auto">
              <span className="text-xs text-indigo-300 block">Enrolled Children</span>
              <span className="text-lg font-black text-orange-400">{myChildren.length} Siblings</span>
            </div>
          </div>
        </div>

        {/* Children Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myChildren.map((child, idx) => {
            const batch = DEMO_BATCHES.find((b) => child.batchIds.includes(b.id));
            const isTopper = child.rollNumber === 'JC-1001';
            const attendancePct = isTopper ? 94 : 92;
            const recentTestScore = isTopper ? '47 / 50 (94%)' : '45 / 50 (90%)';

            return (
              <div
                key={child.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Child Card Header */}
                <div className="p-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/60 px-2 py-0.5 rounded-md border border-orange-200 dark:border-orange-900/50">
                          {child.rollNumber}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          Std {child.standard} • {child.board}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {child.fullName}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                        <School className="w-3.5 h-3.5 text-slate-400" />
                        <span>{child.schoolName}</span>
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-orange-500 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                      {child.fullName.charAt(0)}
                    </div>
                  </div>
                </div>

                {/* Academic Highlights */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 block mb-0.5">Monthly Attendance</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 text-base font-bold">
                        {attendancePct}% Present
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 block mb-0.5">Latest Unit Test</span>
                      <strong className="text-indigo-600 dark:text-indigo-400 text-base font-bold">
                        {recentTestScore}
                      </strong>
                    </div>
                  </div>

                  <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300 pt-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Batch:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {batch?.name || `Standard ${child.standard} Regular`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">October Fee Status:</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px]">
                        <CheckCircle className="w-3 h-3 text-emerald-500" /> Paid in Full
                      </span>
                    </div>
                  </div>
                </div>

                {/* Parent Action Buttons */}
                <div className="p-4 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                  <Link
                    href={`/students/${child.id}`}
                    className="flex-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span>View Full Progress</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => {
                      generateStudentReportCardPdf({
                        studentName: child.fullName,
                        rollNumber: child.rollNumber,
                        standard: child.standard,
                        board: child.board,
                        schoolName: child.schoolName,
                        parentName: child.parentName,
                        batchName: batch?.name || `Class ${child.standard} GSEB`,
                        month: 'October 2026',
                        attendancePct,
                        totalClasses: 26,
                        attendedClasses: 24,
                        subjects: [
                          { subject: 'Mathematics', marksObtained: 47, maxMarks: 50, highestInBatch: 50, remarks: 'Excellent step-by-step reasoning.' },
                          { subject: 'Science', marksObtained: 24, maxMarks: 25, highestInBatch: 25, remarks: 'Good grasp of scientific concepts.' },
                          { subject: 'English', marksObtained: 45, maxMarks: 50, highestInBatch: 48, remarks: 'Very neat presentation.' },
                        ],
                        teacherRemark: `${child.fullName} is performing exceptionally well in Padra institute tests. Keep up the high consistency.`,
                        feeStatus: 'Paid in Full (₹2,500)',
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-orange-500" />
                    <span>Report Card (PDF)</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Child Data Protection Banner */}
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-300">
          <Lock className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>
            <strong>Privacy & Security Guarantee:</strong> Under Jupiter Classes child protection policies, student records are strictly partitioned. You can only view details belonging to your registered contact number.
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. FACULTY & ADMIN VIEW (Hitesh, Neha, Rajesh, Bhavna - All have full access)
  // =========================================================================
  const activeStudents = studentsList.filter((s) => s.isActive !== false);
  const archivedStudents = studentsList.filter((s) => s.isActive === false);

  const currentRoster = rosterTab === 'active' ? activeStudents : archivedStudents;

  // Filter students based on search, standard, board
  const filteredStudents = currentRoster.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.parentPhone.includes(searchQuery) ||
      s.parentName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStandard =
      selectedStandard === 'all' || s.standard === selectedStandard;

    const matchesBoard = selectedBoard === 'all' || s.board === selectedBoard;

    return matchesSearch && matchesStandard && matchesBoard;
  });

  // Add single student handler
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.fullName || !newStudent.parentPhone) {
      alert('Please fill in Student Name and Parent Phone Number');
      return;
    }

    const created: Student = {
      id: `s-${Date.now()}`,
      rollNumber: newStudent.rollNumber,
      fullName: newStudent.fullName,
      standard: newStudent.standard,
      board: newStudent.board,
      schoolName: newStudent.schoolName,
      parentName: newStudent.parentName || `${newStudent.fullName.split(' ')[0]}'s Parent`,
      parentPhone: newStudent.parentPhone,
      parentEmail: newStudent.parentEmail,
      joiningDate: newStudent.joiningDate,
      batchIds: [newStudent.batchId],
      isActive: true,
    };

    setStudentsList([created, ...studentsList]);
    setIsAddModalOpen(false);
    alert(`Success: Student ${created.fullName} enrolled into Jupiter Classes Padra!`);
  };

  // Edit student submit handler
  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    setStudentsList((prev) =>
      prev.map((s) => (s.id === editingStudent.id ? editingStudent : s))
    );
    setIsEditModalOpen(false);
    setEditingStudent(null);
    alert(`Student profile for ${editingStudent.fullName} updated successfully!`);
  };

  // Deactivate student handler
  const handleConfirmDeactivate = () => {
    if (!deactivatingStudent) return;

    setStudentsList((prev) =>
      prev.map((s) =>
        s.id === deactivatingStudent.id ? { ...s, isActive: false } : s
      )
    );
    const deactivatedName = deactivatingStudent.fullName;
    setDeactivatingStudent(null);
    alert(`Student ${deactivatedName} has been moved to the Archived roster. Past attendance, marks, and fees are preserved.`);
  };

  // Reactivate student handler
  const handleReactivateStudent = (student: Student) => {
    setStudentsList((prev) =>
      prev.map((s) => (s.id === student.id ? { ...s, isActive: true } : s))
    );
    alert(`Student ${student.fullName} has been reactivated into the active roster!`);
  };

  // Download Excel Template for Bulk Import
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Roll Number': 'JC-1050',
        'Student Full Name': 'Aayush Parikh',
        'Standard (5-10)': '10',
        'Board (GSEB/English Medium)': 'GSEB',
        'School Name': 'Saraswati Vidyamandir, Padra',
        'Parent Name': 'Nileshbhai Parikh',
        'Parent Phone (10 digits)': '9825123456',
        'Joining Date (YYYY-MM-DD)': '2026-11-01',
      },
      {
        'Roll Number': 'JC-1051',
        'Student Full Name': 'Maitri Suthar',
        'Standard (5-10)': '9',
        'Board (GSEB/English Medium)': 'English Medium',
        'School Name': 'Navrachana High School, Padra',
        'Parent Name': 'Kailashbhai Suthar',
        'Parent Phone (10 digits)': '9825987654',
        'Joining Date (YYYY-MM-DD)': '2026-11-01',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students Template');
    XLSX.writeFile(workbook, 'Jupiter_Classes_Student_Import_Template.xlsx');
  };

  // Parse uploaded Excel file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data: any[] = XLSX.utils.sheet_to_json(ws);

        // Validate rows
        const validated = data.map((row, idx) => {
          const name = row['Student Full Name'] || row['Name'] || '';
          const phone = String(row['Parent Phone (10 digits)'] || row['Phone'] || '').replace(/\D/g, '');
          const std = String(row['Standard (5-10)'] || row['Standard'] || '10');
          const board = (row['Board (GSEB/English Medium)'] || 'GSEB').includes('Eng') ? 'English Medium' : 'GSEB';

          const isValid = name.trim().length > 0 && phone.length === 10;
          return {
            rowNum: idx + 2,
            name,
            phone,
            std,
            board,
            isValid,
            error: !name ? 'Missing name' : phone.length !== 10 ? 'Invalid 10-digit phone' : null,
          };
        });

        setImportPreview(validated);
        setImportStatusMessage(`Parsed ${validated.length} rows. Please review below.`);
      } catch (err) {
        alert('Could not parse Excel file. Please use the downloaded template.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Commit valid imported rows
  const handleCommitImport = () => {
    const validRows = importPreview.filter((r) => r.isValid);
    if (validRows.length === 0) {
      alert('No valid rows to import.');
      return;
    }

    const newEnrolled: Student[] = validRows.map((r, i) => ({
      id: `s-imp-${Date.now()}-${i}`,
      rollNumber: `JC-${1050 + i}`,
      fullName: r.name,
      standard: (['5', '6', '7', '8', '9', '10'].includes(r.std) ? r.std : '10') as any,
      board: r.board as any,
      schoolName: 'Padra School',
      parentName: `${r.name}'s Parent`,
      parentPhone: r.phone,
      joiningDate: new Date().toISOString().split('T')[0],
      batchIds: ['b-1'],
      isActive: true,
    }));

    setStudentsList([...newEnrolled, ...studentsList]);
    setIsImportModalOpen(false);
    setImportPreview([]);
    alert(`Successfully imported ${newEnrolled.length} students into Jupiter Classes!`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-orange-500" />
            <span>Students Directory</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {activeStudents.length} actively enrolled students in Padra (Standards 5 to 10) • All 4 Teachers have Admin access
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Import Excel</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Roster Tabs (Active vs Archived) */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setRosterTab('active')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
            rosterTab === 'active'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Active Enrolled ({activeStudents.length})</span>
        </button>
        <button
          onClick={() => setRosterTab('archived')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
            rosterTab === 'archived'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserMinus className="w-4 h-4" />
          <span>Archived / Left ({archivedStudents.length})</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, roll number, or phone..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Standard Filter */}
          <select
            value={selectedStandard}
            onChange={(e) => setSelectedStandard(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Standards (5-10)</option>
            <option value="10">Class 10</option>
            <option value="9">Class 9</option>
            <option value="8">Class 8</option>
            <option value="7">Class 7</option>
            <option value="6">Class 6</option>
            <option value="5">Class 5</option>
          </select>

          {/* Board Filter */}
          <select
            value={selectedBoard}
            onChange={(e) => setSelectedBoard(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Boards</option>
            <option value="GSEB">GSEB (Gujarati)</option>
            <option value="English Medium">English Medium</option>
          </select>
        </div>
      </div>

      {/* Students List (Mobile Cards + Desktop Table) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-semibold text-sm">No students match your filter criteria.</p>
          </div>
        ) : (
          <>
            {/* Mobile View: Cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.map((student) => (
                <div key={student.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-950/60 px-1.5 py-0.5 rounded">
                          {student.rollNumber}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          Std {student.standard} • {student.board}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                        <Link
                          href={`/students/${student.id}`}
                          className="hover:text-orange-600 transition-colors"
                        >
                          {student.fullName}
                        </Link>
                      </h3>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <School className="w-3.5 h-3.5 text-slate-400" />
                        <span>{student.schoolName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      Parent: <span className="font-medium text-slate-900 dark:text-white">{student.parentName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`https://wa.me/91${student.parentPhone}?text=Hello%20${encodeURIComponent(student.parentName)}%2C%20regarding%20${encodeURIComponent(student.fullName)}%20at%20Jupiter%20Classes%20Padra%3A`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600"
                        title="WhatsApp Parent"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => {
                          setEditingStudent(student);
                          setIsEditModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600"
                        title="Edit Student"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {rosterTab === 'active' ? (
                        <button
                          onClick={() => setDeactivatingStudent(student)}
                          className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950 text-red-600"
                          title="Deactivate Student"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReactivateStudent(student)}
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600"
                          title="Reactivate Student"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Roll No</th>
                    <th className="py-3 px-4 font-semibold">Student Name</th>
                    <th className="py-3 px-4 font-semibold">Standard & Board</th>
                    <th className="py-3 px-4 font-semibold">School (Padra)</th>
                    <th className="py-3 px-4 font-semibold">Parent & Phone</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-orange-600">
                        {student.rollNumber}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        <Link
                          href={`/students/${student.id}`}
                          className="hover:text-orange-600 transition-colors flex items-center gap-1 group"
                        >
                          <span>{student.fullName}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          Std {student.standard} • {student.board}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 max-w-[200px] truncate">
                        {student.schoolName}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {student.parentName}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">{student.parentPhone}</div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={`https://wa.me/91${student.parentPhone}?text=Hello%20${encodeURIComponent(student.parentName)}%2C%20regarding%20${encodeURIComponent(student.fullName)}%20at%20Jupiter%20Classes%20Padra%3A`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors"
                            title="WhatsApp Parent"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <a
                            href={`tel:${student.parentPhone}`}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                            title="Call Parent"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => {
                              setEditingStudent(student);
                              setIsEditModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors"
                            title="Edit Student Profile"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {rosterTab === 'active' ? (
                            <button
                              onClick={() => setDeactivatingStudent(student)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                              title="Deactivate / Remove Student"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReactivateStudent(student)}
                              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors"
                              title="Reactivate Student"
                            >
                              <UserCheck className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          MODAL 1: ADD STUDENT FORM
         ===================================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Add New Student (Padra)
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStudent.fullName}
                    onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                    placeholder="e.g. Priyansh Shah"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={newStudent.rollNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Standard (5 to 10) *
                  </label>
                  <select
                    value={newStudent.standard}
                    onChange={(e) => setNewStudent({ ...newStudent, standard: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="10">Class 10</option>
                    <option value="9">Class 9</option>
                    <option value="8">Class 8</option>
                    <option value="7">Class 7</option>
                    <option value="6">Class 6</option>
                    <option value="5">Class 5</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Board / Medium *
                  </label>
                  <select
                    value={newStudent.board}
                    onChange={(e) => setNewStudent({ ...newStudent, board: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="GSEB">GSEB (Gujarati)</option>
                    <option value="English Medium">English Medium</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  School Name (in Padra)
                </label>
                <input
                  type="text"
                  value={newStudent.schoolName}
                  onChange={(e) => setNewStudent({ ...newStudent, schoolName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parent Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStudent.parentName}
                    onChange={(e) => setNewStudent({ ...newStudent, parentName: e.target.value })}
                    placeholder="e.g. Mukeshbhai Shah"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parent Mobile (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={newStudent.parentPhone}
                    onChange={(e) => setNewStudent({ ...newStudent, parentPhone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Assign Initial Batch
                </label>
                <select
                  value={newStudent.batchId}
                  onChange={(e) => setNewStudent({ ...newStudent, batchId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                >
                  {DEMO_BATCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (Std {b.standard})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                >
                  Save & Enroll Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: EDIT STUDENT PROFILE
         ===================================================================== */}
      {isEditModalOpen && editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Edit Student Profile
                </h2>
                <p className="text-xs text-slate-500">
                  Editing record for {editingStudent.fullName} ({editingStudent.rollNumber})
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingStudent(null);
                }}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStudent.fullName}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, fullName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={editingStudent.rollNumber}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, rollNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Standard (5 to 10) *
                  </label>
                  <select
                    value={editingStudent.standard}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, standard: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="10">Class 10</option>
                    <option value="9">Class 9</option>
                    <option value="8">Class 8</option>
                    <option value="7">Class 7</option>
                    <option value="6">Class 6</option>
                    <option value="5">Class 5</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Board / Medium *
                  </label>
                  <select
                    value={editingStudent.board}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, board: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="GSEB">GSEB (Gujarati)</option>
                    <option value="English Medium">English Medium</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  School Name (in Padra)
                </label>
                <input
                  type="text"
                  value={editingStudent.schoolName}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, schoolName: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parent Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStudent.parentName}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parentName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Parent Phone (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={editingStudent.parentPhone}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parentPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingStudent(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: DEACTIVATE / REMOVE CONFIRMATION MODAL
         ===================================================================== */}
      {deactivatingStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-red-200 dark:border-red-900/50 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center mx-auto text-xl">
              <UserMinus className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Deactivate Student?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Are you sure you want to remove <strong className="text-slate-900 dark:text-white">{deactivatingStudent.fullName}</strong> ({deactivatingStudent.rollNumber}) from active classes?
              </p>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-left text-xs text-slate-500 border border-slate-200 dark:border-slate-700">
                ✓ Historical attendance data will remain saved.<br />
                ✓ Past test marks and ranks will be preserved.<br />
                ✓ Past fee receipts and ledger records will NOT be deleted.<br />
                ✓ You can reactivate this student anytime from the Archived tab.
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeactivatingStudent(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors shadow-xs"
              >
                Yes, Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 4: EXCEL BULK IMPORT
         ===================================================================== */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Bulk Import Students (Excel / CSV)
                </h2>
                <p className="text-xs text-slate-500">
                  Upload multiple students at once with instant error checking.
                </p>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Download Template */}
            <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200/80 dark:border-orange-900/50 rounded-xl flex items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                  Step 1: Download the Excel Template
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Includes sample columns for Padra students (Standards 5 to 10).
                </p>
              </div>
              <button
                onClick={handleDownloadTemplate}
                className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .xlsx</span>
              </button>
            </div>

            {/* Step 2: Upload File */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                Step 2: Choose Your Excel File
              </h4>
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-orange-500 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/20">
                <Upload className="w-8 h-8 text-orange-500 mb-2" />
                <span className="font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  Click to select Excel (.xlsx / .csv) file
                </span>
                <span className="text-xs text-slate-400 mt-1">Instant validation preview</span>
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Preview & Validation Table */}
            {importPreview.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-700 dark:text-slate-300">
                    Validation Preview ({importPreview.filter((r) => r.isValid).length} Valid, {importPreview.filter((r) => !r.isValid).length} Errors)
                  </span>
                  <span className="text-xs text-slate-500">{importStatusMessage}</span>
                </div>

                <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y text-xs">
                  {importPreview.map((row, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 flex items-center justify-between ${
                        row.isValid ? 'bg-emerald-50/40 dark:bg-emerald-950/10' : 'bg-red-50/60 dark:bg-red-950/20'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {row.isValid ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                        )}
                        <div>
                          <span className="font-bold">{row.name || 'Untitled'}</span> • Std {row.std} ({row.board})
                          <div className="text-[11px] text-slate-500">Phone: {row.phone}</div>
                        </div>
                      </div>
                      {!row.isValid && (
                        <span className="text-xs font-semibold text-red-600">{row.error}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportPreview([]);
                }}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {importPreview.length > 0 && (
                <button
                  type="button"
                  onClick={handleCommitImport}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  Import {importPreview.filter((r) => r.isValid).length} Valid Students
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
