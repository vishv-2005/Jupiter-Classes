'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { translations } from '@/lib/i18n';
import { DEMO_BATCHES, DEMO_TEACHERS } from '@/lib/demo-data';
import {
  CalendarDays,
  Clock,
  Layers,
  GraduationCap,
  Sparkles,
  Printer,
  ChevronRight,
  BookOpen,
  MapPin,
  CalendarCheck,
} from 'lucide-react';

interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  subject: string;
  batchId: string;
  batchName: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

const SCHEDULE_DATA: TimetableSlot[] = [
  // MONDAY
  { id: 'tt-1', day: 'Monday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'Maths & Science', batchId: 'b-5', batchName: 'Class 8 Foundation', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },
  { id: 'tt-2', day: 'Monday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'English & Basic Science', batchId: 'b-6', batchName: 'Std 5-7 Junior Batch', teacherId: 't-3', teacherName: 'Rajesh Joshi', room: 'Hall C' },
  { id: 'tt-3', day: 'Monday', startTime: '04:30 PM', endTime: '05:45 PM', subject: 'Mathematics', batchId: 'b-3', batchName: 'Class 10 English Medium', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-4', day: 'Monday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-5', day: 'Monday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Science (Biology/Chem)', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },
  { id: 'tt-6', day: 'Monday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Science (Physics)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Hall A' },
  { id: 'tt-7', day: 'Monday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Mathematics', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall B' },

  // TUESDAY
  { id: 'tt-8', day: 'Tuesday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'Maths & Reasoning', batchId: 'b-5', batchName: 'Class 8 Foundation', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall B' },
  { id: 'tt-9', day: 'Tuesday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'Maths & Grammar', batchId: 'b-6', batchName: 'Std 5-7 Junior Batch', teacherId: 't-3', teacherName: 'Rajesh Joshi', room: 'Hall C' },
  { id: 'tt-10', day: 'Tuesday', startTime: '04:30 PM', endTime: '05:45 PM', subject: 'Physics & Chemistry', batchId: 'b-3', batchName: 'Class 10 English Medium', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Hall A' },
  { id: 'tt-11', day: 'Tuesday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-12', day: 'Tuesday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Science', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },
  { id: 'tt-13', day: 'Tuesday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Chemistry (Periodic Table)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Hall A' },

  // WEDNESDAY
  { id: 'tt-14', day: 'Wednesday', startTime: '04:30 PM', endTime: '05:45 PM', subject: 'English Language', batchId: 'b-4', batchName: 'Class 9 English Medium', teacherId: 't-3', teacherName: 'Rajesh Joshi', room: 'Hall C' },
  { id: 'tt-15', day: 'Wednesday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics (Geometry)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-16', day: 'Wednesday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall B' },
  { id: 'tt-17', day: 'Wednesday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Science (Biology)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall A' },

  // THURSDAY
  { id: 'tt-18', day: 'Thursday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'Science Concepts', batchId: 'b-5', batchName: 'Class 8 Foundation', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },
  { id: 'tt-19', day: 'Thursday', startTime: '04:30 PM', endTime: '05:45 PM', subject: 'Mathematics', batchId: 'b-3', batchName: 'Class 10 English Medium', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-20', day: 'Thursday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-21', day: 'Thursday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Science (Physics)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Hall A' },

  // FRIDAY
  { id: 'tt-22', day: 'Friday', startTime: '03:00 PM', endTime: '04:15 PM', subject: 'English & Reasoning', batchId: 'b-6', batchName: 'Std 5-7 Junior Batch', teacherId: 't-3', teacherName: 'Rajesh Joshi', room: 'Hall C' },
  { id: 'tt-23', day: 'Friday', startTime: '04:30 PM', endTime: '05:45 PM', subject: 'Science (Biology)', batchId: 'b-3', batchName: 'Class 10 English Medium', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall A' },
  { id: 'tt-24', day: 'Friday', startTime: '05:00 PM', endTime: '06:15 PM', subject: 'Mathematics (Problem Solving)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-25', day: 'Friday', startTime: '06:20 PM', endTime: '07:35 PM', subject: 'Science (Chemistry)', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Hall A' },

  // SATURDAY
  { id: 'tt-26', day: 'Saturday', startTime: '03:00 PM', endTime: '04:30 PM', subject: 'Foundation Science Lab Demo', batchId: 'b-5', batchName: 'Class 8 Foundation', teacherId: 't-4', teacherName: 'Bhavna Desai', room: 'Lab' },
  { id: 'tt-27', day: 'Saturday', startTime: '05:00 PM', endTime: '06:30 PM', subject: 'Weekly Board Problem Solving', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-28', day: 'Saturday', startTime: '05:00 PM', endTime: '06:30 PM', subject: 'Weekly Doubt Clearing', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },

  // SUNDAY
  { id: 'tt-29', day: 'Sunday', startTime: '09:00 AM', endTime: '10:30 AM', subject: 'Weekly Assessment Unit Test', batchId: 'b-1', batchName: 'Class 10 GSEB (Board Target)', teacherId: 't-1', teacherName: 'Hitesh Patel', room: 'Hall A' },
  { id: 'tt-30', day: 'Sunday', startTime: '09:00 AM', endTime: '10:30 AM', subject: 'Weekly Assessment Test', batchId: 'b-2', batchName: 'Class 9 GSEB', teacherId: 't-2', teacherName: 'Neha Shah', room: 'Hall B' },
  { id: 'tt-31', day: 'Sunday', startTime: '10:45 AM', endTime: '12:00 PM', subject: 'Parent Consultation & Doubts', batchId: 'b-1', batchName: 'All Batches', teacherId: 't-1', teacherName: 'All Teachers', room: 'Office' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export default function TimetablePage() {
  const { user, language } = useAuth();
  const t = translations[language];

  if (!user) return null;

  const isParent = user.role === 'parent_student';

  // Filter mode: 'batch' | 'teacher'
  const [filterMode, setFilterMode] = useState<'batch' | 'teacher'>(isParent ? 'batch' : 'batch');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('b-1');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('t-1');
  const [selectedDay, setSelectedDay] = useState<string>('all');

  // For parent: children switcher (Aarav = b-1, Dharmi = b-6)
  const [parentChildBatch, setParentChildBatch] = useState<string>('b-1');

  const activeBatchId = isParent ? parentChildBatch : selectedBatchId;

  // Filtered Slots
  const filteredSlots = SCHEDULE_DATA.filter((slot) => {
    if (selectedDay !== 'all' && slot.day !== selectedDay) return false;

    if (filterMode === 'batch' || isParent) {
      return slot.batchId === activeBatchId || slot.batchName === 'All Batches';
    } else {
      return slot.teacherId === selectedTeacherId || slot.teacherName === 'All Teachers';
    }
  });

  // Current day name in English
  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-orange-500" />
            <span>{isParent ? 'Class Schedule (મારા બાળકોનું ટાઇમટેબલ)' : 'Institute Timetable'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isParent
              ? 'Weekly lecture timings and classroom assignments for your children'
              : 'Weekly master lecture schedule for Standards 5 to 10 in Padra center'}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 text-slate-500" />
          <span>Print / Save Timetable</span>
        </button>
      </div>

      {/* Parent Child Switcher Banner */}
      {isParent ? (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white font-bold flex items-center justify-center text-sm">
              👨‍👧
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                Select Child to View Daily Timetable:
              </h4>
              <p className="text-xs text-slate-500">
                Switch between your enrolled children to see their respective daily batch timings.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setParentChildBatch('b-1')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                parentChildBatch === 'b-1'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Aarav Patel (Class 10 GSEB)
            </button>
            <button
              onClick={() => setParentChildBatch('b-6')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                parentChildBatch === 'b-6'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Dharmi Patel (Std 7 - Junior Batch)
            </button>
          </div>
        </div>
      ) : (
        /* Teacher / Admin Controls */
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterMode('batch')}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                filterMode === 'batch'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>By Batch</span>
            </button>
            <button
              onClick={() => setFilterMode('teacher')}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                filterMode === 'teacher'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>By Faculty</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {filterMode === 'batch' ? (
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
              >
                {DEMO_BATCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} (Std {b.standard})
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
              >
                {DEMO_TEACHERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subjects.join(', ')})
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300"
            >
              <option value="all">All 7 Days</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Weekly Schedule Cards (Grouped by Day) */}
      <div className="space-y-5">
        {DAYS.filter((d) => selectedDay === 'all' || d === selectedDay).map((day) => {
          const daySlots = filteredSlots.filter((s) => s.day === day);
          const isToday = currentDayName === day;

          return (
            <div
              key={day}
              className={`bg-white dark:bg-slate-900 rounded-2xl border shadow-xs overflow-hidden transition-all ${
                isToday
                  ? 'border-orange-400 dark:border-orange-900 ring-2 ring-orange-500/20'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Day Header */}
              <div
                className={`p-3.5 px-5 flex items-center justify-between border-b ${
                  isToday
                    ? 'bg-orange-50/70 dark:bg-orange-950/30 border-orange-200/80 dark:border-orange-900/40'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {day}
                  </span>
                  {isToday && (
                    <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white font-extrabold text-[10px] tracking-wider uppercase">
                      Today
                    </span>
                  )}
                </div>

                <span className="text-xs text-slate-500 font-medium">
                  {daySlots.length} lecture{daySlots.length === 1 ? '' : 's'} scheduled
                </span>
              </div>

              {/* Day Lectures */}
              {daySlots.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No lectures scheduled for this batch on {day}.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        {/* Time Box */}
                        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5 font-mono text-xs font-bold whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {slot.startTime} - {slot.endTime}
                          </span>
                        </div>

                        {/* Subject & Details */}
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                              {slot.subject}
                            </h4>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-orange-500" />
                              {slot.room}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Batch: <span className="font-semibold text-slate-700 dark:text-slate-300">{slot.batchName}</span>
                          </div>
                        </div>
                      </div>

                      {/* Faculty Badge */}
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-900/40">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>{slot.teacherName}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

