import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { AttendanceStatus, Subject } from '../types/attendance';
import { calculateSubjectMetrics, formatPercentage } from '../utils/attendanceMath';

interface SubjectCardProps {
  subject: Subject;
  onQuickMark: (subjectId: string, status: AttendanceStatus) => void;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
  onLogDetailed: (subjectId: string) => void;
}

export function SubjectCard({
  subject,
  onQuickMark,
  onEdit,
  onDelete,
  onLogDetailed,
}: SubjectCardProps) {
  const metrics = calculateSubjectMetrics(
    subject.totalClasses,
    subject.attendedClasses
  );

  const pctWidth = metrics.hasClasses
    ? Math.min(100, Math.max(0, metrics.percentage))
    : 0;

  const statusTextColor = !metrics.hasClasses
    ? 'text-slate-400'
    : metrics.isSafe
      ? 'text-emerald-400'
      : 'text-red-400';

  const barFillClass = !metrics.hasClasses
    ? 'bg-slate-600'
    : metrics.isSafe
      ? 'bg-emerald-500'
      : 'bg-red-500';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5 transition-colors hover:border-slate-700/90">
      <div>
        {/* Title & Percentage Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-100">
              {subject.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 tabular-nums">
              {subject.code && (
                <>
                  <span className="font-mono text-slate-300">{subject.code}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>
                {subject.attendedClasses}/{subject.totalClasses} attended
              </span>
              <span aria-hidden="true">·</span>
              <span>{metrics.missedClasses} missed</span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <div className={`font-mono text-xl font-semibold tabular-nums ${statusTextColor}`}>
              {formatPercentage(metrics.percentage, metrics.hasClasses)}
            </div>
            <div className={`mt-0.5 flex items-center justify-end gap-1 text-xs font-medium ${statusTextColor}`}>
              {!metrics.hasClasses ? (
                <span>No classes</span>
              ) : metrics.isSafe ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>75%+ Safe</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Below 75%</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar with 75% Threshold Tick */}
        <div className="mt-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barFillClass}`}
              style={{ width: `${pctWidth}%` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-slate-200/80"
              style={{ left: '75%' }}
              title="75% minimum attendance target"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            {!metrics.hasClasses ? (
              <span className="text-slate-400">
                Mark a class present or absent to start tracking.
              </span>
            ) : metrics.isSafe ? (
              <span className="text-slate-300 tabular-nums">
                Safe margin: can miss{' '}
                <span className="font-mono font-semibold text-emerald-400">
                  {metrics.classesCanMiss}
                </span>{' '}
                consecutive {metrics.classesCanMiss === 1 ? 'class' : 'classes'}
              </span>
            ) : (
              <span className="text-red-300 tabular-nums">
                Attend{' '}
                <span className="font-mono font-semibold text-red-400">
                  {metrics.classesNeededFor75}
                </span>{' '}
                consecutive {metrics.classesNeededFor75 === 1 ? 'class' : 'classes'} to reach 75%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickMark(subject.id, 'present')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-emerald-300 transition-colors hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Present</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickMark(subject.id, 'absent')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-red-300 transition-colors hover:bg-red-500/20 focus-visible:outline-2 focus-visible:outline-red-400"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Absent</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onLogDetailed(subject.id)}
            className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            Log Date
          </button>

          <button
            type="button"
            onClick={() => onEdit(subject)}
            aria-label={`Edit ${subject.name}`}
            title={`Edit ${subject.name}`}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 transition-colors hover:border-blue-500/40 hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(subject)}
            aria-label={`Delete ${subject.name}`}
            title={`Delete ${subject.name}`}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-slate-400 transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
