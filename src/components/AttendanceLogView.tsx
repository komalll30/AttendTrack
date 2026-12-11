import {
  CalendarPlus,
  CheckCircle2,
  Pencil,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AttendanceRecord,
  AttendanceStatus,
  Subject,
} from '../types/attendance';
import { formatDisplayDate } from '../utils/attendanceMath';

interface AttendanceLogViewProps {
  records: AttendanceRecord[];
  subjects: Subject[];
  onAddRecord: () => void;
  onEditRecord: (record: AttendanceRecord) => void;
  onDeleteRecord: (record: AttendanceRecord) => void;
}

export function AttendanceLogView({
  records,
  subjects,
  onAddRecord,
  onEditRecord,
  onDeleteRecord,
}: AttendanceLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const s of subjects) {
      map.set(s.id, s);
    }
    return map;
  }, [subjects]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...records]
      .filter((rec) => {
        if (subjectFilter !== 'all' && rec.subjectId !== subjectFilter) {
          return false;
        }
        if (statusFilter !== 'all' && rec.status !== statusFilter) {
          return false;
        }
        if (!q) return true;

        const subj = subjectMap.get(rec.subjectId);
        const subjMatch = subj?.name.toLowerCase().includes(q) ?? false;
        const codeMatch = subj?.code?.toLowerCase().includes(q) ?? false;
        const noteMatch = rec.note?.toLowerCase().includes(q) ?? false;
        const dateMatch = rec.date.includes(q);
        return subjMatch || codeMatch || noteMatch || dateMatch;
      })
      .sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [records, subjectFilter, statusFilter, searchQuery, subjectMap]);

  return (
    <section aria-label="Individual attendance records" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#111827] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Attendance Log
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Create, edit, or delete individual class records synced with subject totals
            </p>
          </div>

          <button
            type="button"
            disabled={subjects.length === 0}
            onClick={onAddRecord}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>Log Class</span>
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, note, or date..."
              aria-label="Search attendance logs"
              className="w-full rounded-lg border border-slate-700/80 bg-[#0B101B] py-2 pr-9 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter logs by subject"
              className="rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-xs font-medium text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label="Filter logs by status"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1"
            >
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('present')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === 'present'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Present
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('absent')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === 'absent'
                    ? 'bg-red-500/20 text-red-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Absent
              </button>
            </div>
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#111827]/70 px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-slate-100">
            No class records logged yet
          </h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            {subjects.length === 0
              ? 'Add at least one subject first, then log individual classes as present or absent.'
              : 'Use the Log Class button or click Present / Absent on any subject card to record attendance.'}
          </p>
          {subjects.length > 0 && (
            <button
              type="button"
              onClick={onAddRecord}
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Log First Class</span>
            </button>
          )}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827]/70 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            No attendance records match your filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSubjectFilter('all');
              setStatusFilter('all');
            }}
            className="mt-3 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0D1322] text-xs font-medium text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRecords.map((rec) => {
                  const subj = subjectMap.get(rec.subjectId);
                  const isPresent = rec.status === 'present';
                  return (
                    <tr
                      key={rec.id}
                      className="transition-colors hover:bg-slate-800/35"
                    >
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-300 tabular-nums">
                        {formatDisplayDate(rec.date)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-100">
                          {subj?.name ?? 'Deleted Subject'}
                        </div>
                        {subj?.code && (
                          <div className="font-mono text-[11px] text-slate-500">
                            {subj.code}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            isPresent ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {isPresent ? (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{isPresent ? 'Present' : 'Absent'}</span>
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-400">
                        {rec.note || '—'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditRecord(rec)}
                            aria-label="Edit attendance record"
                            title="Edit record"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/70 text-slate-400 transition-colors hover:border-blue-500/40 hover:text-blue-300"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec)}
                            aria-label="Delete attendance record"
                            title="Delete record"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-slate-900/70 text-slate-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
