import { AlertTriangle, BookOpen, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { OverallMetrics } from '../types/attendance';
import { formatPercentage } from '../utils/attendanceMath';

interface StatsCardsProps {
  metrics: OverallMetrics;
  subjectCount: number;
}

export function StatsCards({ metrics, subjectCount }: StatsCardsProps) {
  const pctWidth = metrics.hasClasses
    ? Math.min(100, Math.max(0, metrics.percentage))
    : 0;

  const statusColor = !metrics.hasClasses
    ? 'text-slate-400'
    : metrics.isSafe
      ? 'text-emerald-400'
      : 'text-red-400';

  const barColor = !metrics.hasClasses
    ? 'bg-slate-600'
    : metrics.isSafe
      ? 'bg-emerald-500'
      : 'bg-red-500';

  return (
    <section aria-label="Attendance overview statistics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Overall Attendance */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-400">
                Overall Attendance
              </span>
              {metrics.hasClasses ? (
                metrics.isSafe ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
                )
              ) : (
                <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
              )}
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className={`font-mono text-3xl font-semibold tracking-tight tabular-nums ${statusColor}`}>
                {formatPercentage(metrics.percentage, metrics.hasClasses)}
              </span>
              <span className={`text-xs font-medium ${statusColor}`}>
                {!metrics.hasClasses
                  ? 'No classes yet'
                  : metrics.isSafe
                    ? 'On Track'
                    : 'Below 75%'}
              </span>
            </div>
          </div>

          <div className="mt-4">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${pctWidth}%` }}
              />
              <div
                className="absolute inset-y-0 w-0.5 bg-slate-200/80"
                style={{ left: '75%' }}
                title="75% minimum requirement"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {!metrics.hasClasses
                ? 'Target threshold: 75.0%'
                : metrics.isSafe
                  ? `Buffer: can miss ${metrics.classesCanMiss} ${metrics.classesCanMiss === 1 ? 'class' : 'classes'}`
                  : `Attend ${metrics.classesNeededFor75} consecutive to hit 75%`}
            </p>
          </div>
        </div>

        {/* Card 2: Total Classes */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-400">Total Classes</span>
              <BookOpen className="h-4 w-4 text-blue-400" aria-hidden="true" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-slate-50 tabular-nums">
                {metrics.totalClasses}
              </span>
              <span className="text-xs text-slate-400">conducted</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <span className="tabular-nums">
              {subjectCount} {subjectCount === 1 ? 'subject' : 'subjects'}
            </span>
            <span aria-hidden="true">·</span>
            {metrics.atRiskSubjectCount > 0 ? (
              <span className="text-red-400 tabular-nums">
                {metrics.atRiskSubjectCount} below 75%
              </span>
            ) : (
              <span className="text-emerald-400 tabular-nums">
                {metrics.safeSubjectCount} on track
              </span>
            )}
          </div>
        </div>

        {/* Card 3: Attended Classes */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-400">
                Attended Classes
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold tracking-tight text-emerald-400 tabular-nums">
                {metrics.attendedClasses}
              </span>
              <span className="text-xs text-slate-400">present</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400 tabular-nums">
            {metrics.hasClasses
              ? `${metrics.attendedClasses} of ${metrics.totalClasses} sessions attended`
              : 'Mark classes present to track progress'}
          </p>
        </div>

        {/* Card 4: Missed Classes */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-400">Missed Classes</span>
              <XCircle className="h-4 w-4 text-red-400" aria-hidden="true" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={`font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                  metrics.missedClasses > 0 ? 'text-red-400' : 'text-slate-100'
                }`}
              >
                {metrics.missedClasses}
              </span>
              <span className="text-xs text-slate-400">absent</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400 tabular-nums">
            {metrics.hasClasses
              ? `${((metrics.missedClasses / metrics.totalClasses) * 100).toFixed(1)}% absence rate`
              : '0 missed classes recorded'}
          </p>
        </div>
      </div>
    </section>
  );
}
