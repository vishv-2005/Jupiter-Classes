'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { DEMO_BATCHES, DEMO_TEACHERS, Batch } from '@/lib/demo-data';
import {
  Layers,
  Clock,
  Users,
  Plus,
  CalendarCheck2,
  FileSpreadsheet,
  GraduationCap,
  Sparkles,
  X,
  IndianRupee,
} from 'lucide-react';

export default function BatchesPage() {
  const { user } = useAuth();

  if (!user) return null;

  const [batchesList, setBatchesList] = useState<Batch[]>(DEMO_BATCHES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newBatch, setNewBatch] = useState({
    name: '',
    standard: '10' as '5' | '6' | '7' | '8' | '9' | '10',
    board: 'GSEB' as 'GSEB' | 'English Medium',
    subject: 'Maths & Science',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    timeStart: '07:00 AM',
    timeEnd: '08:30 AM',
    monthlyFee: 2200,
    teacherIds: ['t-1'],
  });

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.name) {
      alert('Please enter batch name');
      return;
    }

    const created: Batch = {
      id: `b-${Date.now()}`,
      name: newBatch.name,
      standard: newBatch.standard,
      board: newBatch.board,
      subject: newBatch.subject,
      scheduleDays: newBatch.scheduleDays,
      timeStart: newBatch.timeStart,
      timeEnd: newBatch.timeEnd,
      monthlyFee: Number(newBatch.monthlyFee),
      teacherIds: newBatch.teacherIds,
      studentCount: 0,
      isActive: true,
    };

    setBatchesList([...batchesList, created]);
    setIsAddModalOpen(false);
    alert(`Batch "${created.name}" created successfully!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-orange-500" />
            <span>Batches & Timings</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Padra Center • Standards 5 to 10 (GSEB & English Medium)
          </p>
        </div>

        {user.role !== 'parent_student' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Batch</span>
          </button>
        )}
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {batchesList.map((batch) => {
          const facultyMembers = DEMO_TEACHERS.filter((t) => batch.teacherIds.includes(t.id));

          return (
            <div
              key={batch.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-orange-400 transition-all space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    Std {batch.standard} • {batch.board}
                  </span>
                  <div className="flex items-center text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{batch.monthlyFee}</span>
                    <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base mt-2.5">
                  {batch.name}
                </h3>
                <div className="text-xs text-orange-600 font-semibold mt-0.5">
                  Subject: {batch.subject}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {batch.timeStart} - {batch.timeEnd}
                    </span>
                    <span className="text-[11px] text-slate-400">({batch.scheduleDays.join(', ')})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">{batch.studentCount || 0}</strong> students enrolled
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span>
                      Faculty: {facultyMembers.map((t) => t.name).join(', ') || 'Assigned soon'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <Link
                  href={`/attendance?batchId=${batch.id}`}
                  className="flex-1 py-2 text-center rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs shadow-xs transition-colors"
                >
                  Mark Attendance
                </Link>
                <Link
                  href={`/tests?batchId=${batch.id}`}
                  className="py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                >
                  Tests & Marks
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: Create Batch */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Create New Batch (Padra)
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddBatch} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Batch Name *
                </label>
                <input
                  type="text"
                  required
                  value={newBatch.name}
                  onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                  placeholder="e.g. Std 10 GSEB - Evening Power Batch"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Standard *
                  </label>
                  <select
                    value={newBatch.standard}
                    onChange={(e) => setNewBatch({ ...newBatch, standard: e.target.value as any })}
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
                    Board *
                  </label>
                  <select
                    value={newBatch.board}
                    onChange={(e) => setNewBatch({ ...newBatch, board: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  >
                    <option value="GSEB">GSEB</option>
                    <option value="English Medium">English Medium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="text"
                    value={newBatch.timeStart}
                    onChange={(e) => setNewBatch({ ...newBatch, timeStart: e.target.value })}
                    placeholder="07:00 AM"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    End Time *
                  </label>
                  <input
                    type="text"
                    value={newBatch.timeEnd}
                    onChange={(e) => setNewBatch({ ...newBatch, timeEnd: e.target.value })}
                    placeholder="08:30 AM"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Monthly Fee (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={newBatch.monthlyFee}
                  onChange={(e) => setNewBatch({ ...newBatch, monthlyFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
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
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

