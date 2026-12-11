import { BookPlus, RotateCcw, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AttendanceStatus,
  SortOption,
  Subject,
  SubjectFilter,
} from '../types/attendance';
import { calculateSubjectMetrics } from '../utils/attendanceMath';
import { SubjectCard } from './SubjectCard';

interface SubjectListProps {
  subjects: Subject[];
  onQuickMark: (subjectId: string, status: AttendanceStatus) => void;
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onLogDetailed: (subjectId: string) => void;
  onLoadSampleData?: () => void;
  title?: string;
}

export function SubjectList({
  subjects,
  onQuickMark,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onLogDetailed,
  onLoadSampleData,
  title = 'Subjects',
}: SubjectListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<SubjectFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pct-asc');

  const counts = useMemo(() => {
    let safe = 0;
    let atRisk = 0;
    for (const s of subjects) {
      const m = calculateSubjectMetrics(s.totalClasses, s.attendedClasses);
      if (m.hasClasses && !m.isSafe) {
        atRisk += 1;
      } else {
        safe += 1;
      }
    }
    return { all: subjects.length, safe, atRisk };
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = subjects.filter((subj) => {
      const matchesQuery =
        !q ||
        subj.name.toLowerCase().includes(q) ||
        (subj.code && subj.code.toLowerCase().includes(q));

      if (!matchesQuery) return false;

      const m = calculateSubjectMetrics(subj.totalClasses, subj.attendedClasses);
      if (filter === 'at-risk') return m.hasClasses && !m.isSafe;
      if (filter === 'safe') return !m.hasClasses || m.isSafe;
      return true;
    });

    list.sort((a, b) => {
      const ma = calculateSubjectMetrics(a.totalClasses, a.attendedClasses);
      const mb = calculateSubjectMetrics(b.totalClasses, b.attendedClasses);
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'pct-asc':
          return ma.percentage - mb.percentage;
        case 'pct-desc':
          return mb.percentage - ma.percentage;
        case 'total-desc':
          return b.totalClasses - a.totalClasses;
      }
    });

    return list;
  }, [subjects, searchQuery, filter, sortBy]);

  return (
    <section aria-label="Subject attendance list" className="space-y-4">
      {/* Section Header & Filter Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#111827] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{title}</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Mark individual sessions, review subject thresholds, or edit class totals
            </p>
          </div>

          <button
            type="button"
            onClick={onAddSubject}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <BookPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Subject</span>
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject name or code..."
              aria-label="Search subjects"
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

          {/* Filter tabs & Sort selector */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter subjects by attendance status"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B101B] p-1"
            >
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({counts.all})
              </button>
              <button
                type="button"
                onClick={() => setFilter('safe')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === 'safe'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                75%+ ({counts.safe})
              </button>
              <button
                type="button"
                onClick={() => setFilter('at-risk')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === 'at-risk'
                    ? 'bg-red-500/20 text-red-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Below 75% ({counts.atRisk})
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort subjects"
              className="rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-xs font-medium text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="pct-asc">Sort: Lowest % first</option>
              <option value="pct-desc">Sort: Highest % first</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="total-desc">Sort: Most classes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subject Grid or Empty States */}
      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#111827]/70 px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-slate-100">
            No subjects added yet
          </h3>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            Add your courses with existing class totals or start fresh from zero. Every change is saved automatically in your browser.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddSubject}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:opacity-95"
            >
              <BookPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Subject</span>
            </button>
            {onLoadSampleData && (
              <button
                type="button"
                onClick={onLoadSampleData}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium whitespace-nowrap text-slate-200 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Sample Subjects</span>
              </button>
            )}
          </div>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#111827]/70 px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            No subjects match your current search or filter
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing the search query or switching back to All subjects.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
            }}
            className="mt-4 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onQuickMark={onQuickMark}
              onEdit={onEditSubject}
              onDelete={onDeleteSubject}
              onLogDetailed={onLogDetailed}
            />
          ))}
        </div>
      )}
    </section>
  );
}
