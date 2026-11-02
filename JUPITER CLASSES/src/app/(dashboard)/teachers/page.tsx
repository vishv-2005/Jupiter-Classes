'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { DEMO_TEACHERS, DEMO_BATCHES, Teacher } from '@/lib/demo-data';
import {
  GraduationCap,
  Phone,
  Mail,
  Plus,
  BookOpen,
  Layers,
  X,
  CheckCircle2,
} from 'lucide-react';

export default function TeachersPage() {
  const { user } = useAuth();

  if (!user) return null;

  const [teachersList, setTeachersList] = useState<Teacher[]>(DEMO_TEACHERS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newTeacher, setNewTeacher] = useState({
    name: '',
    phone: '',
    email: '',
    subjects: 'Mathematics',
    qualifications: 'B.Sc., B.Ed',
  });

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.phone) {
      alert('Please fill in Teacher Name and Phone Number');
      return;
    }

    const created: Teacher = {
      id: `t-${Date.now()}`,
      name: newTeacher.name,
      phone: newTeacher.phone,
      email: newTeacher.email || `${newTeacher.name.toLowerCase().replace(/\s+/g, '.')}@jupiterclasses.com`,
      employeeCode: `JC-T0${teachersList.length + 1}`,
      subjects: newTeacher.subjects.split(',').map((s) => s.trim()),
      qualifications: newTeacher.qualifications,
      assignedBatchIds: ['b-1'],
      isActive: true,
    };

    setTeachersList([...teachersList, created]);
    setIsAddModalOpen(false);
    alert(`Teacher ${created.name} added to Jupiter Classes faculty!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-orange-500" />
            <span>Faculty & Institute Administrators</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Jupiter Classes Padra • 4 permanent partner-teachers with full administrative and management access
          </p>
        </div>

        {user.role !== 'parent_student' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Faculty</span>
          </button>
        )}
      </div>

      {/* Teachers Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teachersList.map((teacher) => {
          const assignedBatches = DEMO_BATCHES.filter((b) =>
            teacher.assignedBatchIds.includes(b.id)
          );

          return (
            <div
              key={teacher.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-orange-400 transition-all space-y-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {teacher.employeeCode}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Faculty & Admin</span>
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg mt-1.5">
                      {teacher.name}
                    </h3>
                    <p className="text-xs text-orange-600 font-medium">
                      {teacher.qualifications}
                    </p>
                  </div>

                  <div className="w-12 h-12 rounded-xl bg-indigo-950 text-orange-400 flex items-center justify-center font-bold text-base shadow-xs">
                    {teacher.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                </div>

                <div className="mt-3.5 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                    <span>
                      Subjects:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {teacher.subjects.join(', ')}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-orange-500" />
                    <span className="font-mono">{teacher.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{teacher.email}</span>
                  </div>
                </div>

                {/* Assigned Batches List */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Assigned Batches ({assignedBatches.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {assignedBatches.map((b) => (
                      <span
                        key={b.id}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        {b.name.split('-')[0]} (Std {b.standard})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: Add Faculty */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Add Faculty Member (Padra)
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTeacher} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newTeacher.name}
                  onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                  placeholder="e.g. Ketanbhai Joshi"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={newTeacher.phone}
                    onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                    placeholder="10-digit number"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newTeacher.email}
                    onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                    placeholder="email@example.com"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subjects Taught (comma separated)
                </label>
                <input
                  type="text"
                  value={newTeacher.subjects}
                  onChange={(e) => setNewTeacher({ ...newTeacher, subjects: e.target.value })}
                  placeholder="Mathematics, Science"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Qualifications & Experience
                </label>
                <input
                  type="text"
                  value={newTeacher.qualifications}
                  onChange={(e) => setNewTeacher({ ...newTeacher, qualifications: e.target.value })}
                  placeholder="M.Sc., B.Ed (10 yrs experience)"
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
                  Save Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

