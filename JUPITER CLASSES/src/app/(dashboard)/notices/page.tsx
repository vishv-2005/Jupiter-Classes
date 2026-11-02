'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import { DEMO_BATCHES, DEMO_NOTICES, Notice } from '@/lib/demo-data';
import {
  BellRing,
  BookOpen,
  Calendar,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  MessageCircle,
  Trash2,
  CheckCircle2,
  Clock,
  Pin,
  ExternalLink,
  X,
  Send,
  Sparkles,
} from 'lucide-react';

interface ExtendedNotice extends Notice {
  category: 'notice' | 'homework' | 'test' | 'holiday';
  dueDate?: string;
  subject?: string;
}

const INITIAL_NOTICES: ExtendedNotice[] = [
  {
    id: 'n-1',
    title: 'Diwali Vacation & Special Board Revision Schedule',
    content:
      'Jupiter Classes will observe Diwali holidays from 28th October to 4th November 2026. Special morning board doubt sessions for Class 10 (both GSEB & English Medium) will resume from 5th November at 08:00 AM.',
    targetRole: 'all',
    date: '2026-10-20',
    authorName: 'Hitesh Patel (Director)',
    isImportant: true,
    category: 'holiday',
  },
  {
    id: 'n-2',
    title: 'Maths Homework: Polynomials Exercise 2.3 & 2.4',
    content:
      'Complete all exercise problems from NCERT/GSEB Textbook Chapter 2 (Polynomials), questions 1 to 5. Show step-by-step division algorithm in your homework register. Submission is mandatory tomorrow.',
    targetRole: 'batch',
    batchId: 'b-1',
    date: '2026-10-22',
    dueDate: '2026-10-23',
    subject: 'Mathematics',
    authorName: 'Hitesh Patel',
    isImportant: true,
    category: 'homework',
  },
  {
    id: 'n-3',
    title: 'Class 10 Science Practical Demonstration',
    content:
      'All Std 10 students must bring their science journals this Saturday. Live experiment demonstrations for Physics (Optics: Ray Diagrams) and Chemistry (pH scale testing) will be conducted in Hall A.',
    targetRole: 'batch',
    batchId: 'b-1',
    date: '2026-10-18',
    subject: 'Science',
    authorName: 'Bhavna Desai',
    isImportant: false,
    category: 'notice',
  },
  {
    id: 'n-4',
    title: 'Std 9 GSEB: Science Homework on Cell Structure',
    content:
      'Draw and label plant cell vs animal cell diagram with coloured pencils. Write 5 key differences in organelles. Bring notebook for checking on Monday.',
    targetRole: 'batch',
    batchId: 'b-2',
    date: '2026-10-21',
    dueDate: '2026-10-24',
    subject: 'Science',
    authorName: 'Neha Shah',
    isImportant: false,
    category: 'homework',
  },
  {
    id: 'n-5',
    title: 'Mid-Term Progress Report Cards Available',
    content:
      'October evaluation marksheets and monthly attendance percentages have been published. Parents can review the PDF report card directly in the Parent Portal or visit the Padra institute on Sunday 10 AM to 1 PM.',
    targetRole: 'all',
    date: '2026-10-16',
    authorName: 'Hitesh Patel & Neha Shah',
    isImportant: false,
    category: 'test',
  },
  {
    id: 'n-6',
    title: 'Std 10 English Medium: English Grammar Assignment',
    content:
      'Complete Active & Passive Voice conversion worksheet (Sentences 1 to 25). Rajesh Sir will discuss common board examination pitfalls in tomorrow’s class.',
    targetRole: 'batch',
    batchId: 'b-3',
    date: '2026-10-22',
    dueDate: '2026-10-23',
    subject: 'English',
    authorName: 'Rajesh Joshi',
    isImportant: false,
    category: 'homework',
  },
];

const DEFAULT_NOTICE_FORM = {
  title: '',
  content: '',
  category: 'homework' as 'notice' | 'homework' | 'test' | 'holiday',
  targetRole: 'batch' as 'all' | 'batch',
  batchId: 'b-1',
  subject: 'Mathematics',
  dueDate: '', // Empty by default: due date is strictly OPTIONAL and never assumed
  isImportant: false,
  shareToWhatsApp: true,
};

export default function NoticesPage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  // Persist notices in localStorage so newly posted notices never disappear on reload
  const [notices, setNotices] = useState<ExtendedNotice[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('jc_notices_list');
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_NOTICES;
  });

  // Save to localStorage whenever notices change
  useEffect(() => {
    try {
      localStorage.setItem('jc_notices_list', JSON.stringify(notices));
    } catch (e) {}
  }, [notices]);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Notice Form State (starts completely clean & blank)
  const [newNotice, setNewNotice] = useState(DEFAULT_NOTICE_FORM);

  const isParent = user.role === 'parent_student';

  // Parent Batches Filter: For Rameshbhai, Aarav is in 'b-1' (Std 10 GSEB) and Dharmi is in 'b-6' (Std 5-7 Junior)
  const parentAllowedBatchIds = ['b-1', 'b-6'];

  // Filter Notices
  const filteredNotices = notices.filter((n) => {
    // Parent restriction: only see 'all' or notices targeted to their children's batches
    if (isParent) {
      if (n.targetRole === 'batch' && n.batchId && !parentAllowedBatchIds.includes(n.batchId)) {
        return false;
      }
    }

    const matchesCategory =
      selectedCategory === 'all' || n.category === selectedCategory;

    const matchesBatch =
      selectedBatchFilter === 'all' ||
      n.targetRole === 'all' ||
      n.batchId === selectedBatchFilter;

    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.subject && n.subject.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesBatch && matchesSearch;
  });

  // Handle Post New Notice
  const handleCreateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.content.trim()) {
      alert('Please enter both Title and Details');
      return;
    }

    const created: ExtendedNotice = {
      id: `n-${Date.now()}`,
      title: newNotice.title.trim(),
      content: newNotice.content.trim(),
      category: newNotice.category,
      targetRole: newNotice.targetRole,
      batchId: newNotice.targetRole === 'batch' ? newNotice.batchId : undefined,
      subject: newNotice.category === 'homework' ? newNotice.subject : undefined,
      // ONLY set dueDate if user entered a non-empty dueDate string!
      dueDate:
        newNotice.category === 'homework' && newNotice.dueDate?.trim()
          ? newNotice.dueDate.trim()
          : undefined,
      date: new Date().toISOString().split('T')[0],
      authorName: user.name,
      isImportant: newNotice.isImportant,
    };

    // Add new notice to top of list
    const updated = [created, ...notices];
    setNotices(updated);

    // Reset filters so the new notice is immediately visible
    setSelectedCategory('all');
    setSelectedBatchFilter('all');
    setSearchQuery('');

    // RESET FORM TO CLEAN DEFAULT BLANK STATE for the next time!
    setNewNotice(DEFAULT_NOTICE_FORM);
    setIsCreateModalOpen(false);

    // If share to WhatsApp is checked, open WhatsApp Web with pre-formatted message
    if (newNotice.shareToWhatsApp) {
      const targetBatchObj = DEMO_BATCHES.find((b) => b.id === newNotice.batchId);
      const batchLabel = newNotice.targetRole === 'all' ? 'All Batches (Padra)' : targetBatchObj?.name;
      const categoryIcon = newNotice.category === 'homework' ? '📝 *HOMEWORK*' : '📢 *INSTITUTE NOTICE*';
      const dueLine =
        newNotice.category === 'homework' && newNotice.dueDate?.trim()
          ? `Due Date: ${newNotice.dueDate.trim()}\n`
          : '';

      const msg = `${categoryIcon} - *Jupiter Classes, Padra*
Batch: ${batchLabel}
${newNotice.category === 'homework' ? `Subject: ${newNotice.subject || 'General'}\n` : ''}Title: *${newNotice.title.trim()}*
${dueLine}
${newNotice.content.trim()}

- Posted by: ${user.name} (Faculty)
Jupiter Classes • Padra, Vadodara`;

      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    } else {
      alert('Notice published successfully!');
    }
  };

  // Delete Notice Handler
  const handleDeleteNotice = (id: string) => {
    if (confirm('Are you sure you want to delete this notice?')) {
      setNotices(notices.filter((n) => n.id !== id));
    }
  };

  // Helper function to share existing notice to WhatsApp
  const handleShareNotice = (n: ExtendedNotice) => {
    const targetBatchObj = DEMO_BATCHES.find((b) => b.id === n.batchId);
    const batchLabel = n.targetRole === 'all' ? 'All Batches' : targetBatchObj?.name;
    const msg = `📢 *Jupiter Classes, Padra*
*${n.title}*
Target: ${batchLabel}
Date: ${n.date}
${n.dueDate ? `Due Date: ${n.dueDate}` : ''}

${n.content}

- ${n.authorName}
Jupiter Classes, Padra`;

    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BellRing className="w-6 h-6 text-orange-500" />
            <span>{isParent ? 'Notices & Homework (મારા બાળકો)' : 'Notices & Homework Hub'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isParent
              ? 'Official announcements and daily homework assignments for your children'
              : 'Post batch-wise daily homework, test reminders, and vacation circulars'}
          </p>
        </div>

        {!isParent && (
          <button
            onClick={() => {
              setNewNotice(DEFAULT_NOTICE_FORM);
              setIsCreateModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm shadow-orange-500/20 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Post Notice / Homework</span>
          </button>
        )}
      </div>

      {/* Category Pills & Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'homework', label: '📝 Daily Homework' },
            { id: 'notice', label: '📢 General Notices' },
            { id: 'test', label: '📋 Tests & Reports' },
            { id: 'holiday', label: '🏖️ Holidays' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Batch Filter & Search */}
        <div className="flex items-center gap-2">
          {!isParent && (
            <select
              value={selectedBatchFilter}
              onChange={(e) => setSelectedBatchFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Batches</option>
              {DEMO_BATCHES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}

          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notices..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Notices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredNotices.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <BellRing className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-semibold text-sm">No notices match your selected filter.</p>
          </div>
        ) : (
          filteredNotices.map((notice) => {
            const batch = DEMO_BATCHES.find((b) => b.id === notice.batchId);
            const isHomework = notice.category === 'homework';
            const isHoliday = notice.category === 'holiday';

            return (
              <div
                key={notice.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all hover:shadow-md ${
                  notice.isImportant
                    ? 'border-orange-300 dark:border-orange-900/60 ring-1 ring-orange-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Top Meta Bar */}
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {notice.isImportant && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold text-[10px] uppercase tracking-wider">
                          <Pin className="w-3 h-3 text-red-600" />
                          Important
                        </span>
                      )}

                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          isHomework
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : isHoliday
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isHomework
                          ? '📝 Homework'
                          : isHoliday
                          ? '🏖️ Holiday'
                          : notice.category === 'test'
                          ? '📋 Test & Exam'
                          : '📢 Announcement'}
                      </span>

                      {notice.targetRole === 'batch' && batch ? (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold">
                          {batch.name}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold">
                          All Batches (Padra)
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
                      {notice.date}
                    </span>
                  </div>

                  {/* Title & Content */}
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                    {notice.title}
                  </h3>

                  {isHomework && (
                    <div className="flex items-center gap-4 mt-2 p-2 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 text-xs text-blue-900 dark:text-blue-200 border border-blue-200/60 dark:border-blue-900/40">
                      <div>
                        Subject: <strong className="font-bold">{notice.subject}</strong>
                      </div>
                      {notice.dueDate && (
                        <div className="flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-300">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Due: {notice.dueDate}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed whitespace-pre-line">
                    {notice.content}
                  </p>
                </div>

                {/* Footer Controls */}
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold text-[10px]">
                      {notice.authorName.charAt(0)}
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {notice.authorName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleShareNotice(notice)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Share to WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    {!isParent && (
                      <button
                        onClick={() => handleDeleteNotice(notice.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        title="Delete Notice"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =====================================================================
          MODAL: POST NEW NOTICE OR HOMEWORK
         ===================================================================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-500" />
                <span>Post Notice or Daily Homework</span>
              </h2>
              <button
                onClick={() => {
                  setNewNotice(DEFAULT_NOTICE_FORM);
                  setIsCreateModalOpen(false);
                }}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-3.5 text-xs sm:text-sm">
              {/* Category */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Post Type *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'homework', label: '📝 Homework' },
                    { id: 'notice', label: '📢 Notice' },
                    { id: 'test', label: '📋 Test Alert' },
                    { id: 'holiday', label: '🏖️ Holiday' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setNewNotice({ ...newNotice, category: cat.id as any })}
                      className={`py-2 px-2.5 rounded-xl font-bold text-xs border text-center transition-all ${
                        newNotice.category === cat.id
                          ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/40 text-orange-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Title / Subject *
                </label>
                <input
                  type="text"
                  required
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  placeholder="e.g. Maths HW: Ch 3 Linear Equations Exercise 3.2"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              {/* Target Audience */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Audience *
                  </label>
                  <select
                    value={newNotice.targetRole}
                    onChange={(e) => setNewNotice({ ...newNotice, targetRole: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="batch">Specific Batch</option>
                    <option value="all">Entire Institute (All Students)</option>
                  </select>
                </div>

                {newNotice.targetRole === 'batch' && (
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Select Batch *
                    </label>
                    <select
                      value={newNotice.batchId}
                      onChange={(e) => setNewNotice({ ...newNotice, batchId: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                    >
                      {DEMO_BATCHES.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} (Std {b.standard})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Homework specific fields */}
              {newNotice.category === 'homework' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-200 dark:border-blue-900/50">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Subject
                    </label>
                    <select
                      value={newNotice.subject}
                      onChange={(e) => setNewNotice({ ...newNotice, subject: e.target.value })}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border rounded-lg"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science</option>
                      <option value="English">English</option>
                      <option value="Social Science">Social Science</option>
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-semibold text-slate-700 dark:text-slate-300">
                        Submission Due Date <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
                      </label>
                      {newNotice.dueDate && (
                        <button
                          type="button"
                          onClick={() => setNewNotice({ ...newNotice, dueDate: '' })}
                          className="text-[11px] text-orange-600 hover:underline font-semibold"
                        >
                          Clear Date
                        </button>
                      )}
                    </div>
                    <input
                      type="date"
                      value={newNotice.dueDate}
                      onChange={(e) => setNewNotice({ ...newNotice, dueDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border rounded-lg text-slate-900 dark:text-white"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Leave blank if no submission deadline</p>
                  </div>
                </div>
              )}

              {/* Content Description */}
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Details / Question Numbers *
                </label>
                <textarea
                  rows={4}
                  required
                  value={newNotice.content}
                  onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                  placeholder="Enter details, textbook pages, specific instructions for students..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              {/* Checkboxes */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={newNotice.isImportant}
                    onChange={(e) => setNewNotice({ ...newNotice, isImportant: e.target.checked })}
                    className="rounded-sm text-orange-500 focus:ring-orange-500"
                  />
                  <span>Mark as Important (Pins to top with badge)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <input
                    type="checkbox"
                    checked={newNotice.shareToWhatsApp}
                    onChange={(e) => setNewNotice({ ...newNotice, shareToWhatsApp: e.target.checked })}
                    className="rounded-sm text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Open WhatsApp Web with pre-formatted message on Submit</span>
                </label>
              </div>

              {/* Form Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setNewNotice(DEFAULT_NOTICE_FORM);
                    setIsCreateModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish Notice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

