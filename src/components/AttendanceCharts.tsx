import { useState } from 'react';
import type { OverallMetrics, Subject } from '../types/attendance';
import { calculateSubjectMetrics, formatPercentage } from '../utils/attendanceMath';

interface AttendanceChartsProps {
  subjects: Subject[];
  overall: OverallMetrics;
  onSelectSubject?: (subjectId: string) => void;
}

export function AttendanceCharts({
  subjects,
  overall,
  onSelectSubject,
}: AttendanceChartsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const subjectRows = subjects.map((subject) => ({
    subject,
    metrics: calculateSubjectMetrics(subject.totalClasses, subject.attendedClasses),
  }));

  const activeRow =
    subjectRows.find((r) => r.subject.id === hoveredId) ?? subjectRows[0] ?? null;

  // Donut geometry
  const radius = 64;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const attendedFraction = overall.hasClasses
    ? overall.attendedClasses / overall.totalClasses
    : 0;
  const missedFraction = overall.hasClasses
    ? overall.missedClasses / overall.totalClasses
    : 0;
  const attendedDash = attendedFraction * circumference;
  const missedDash = missedFraction * circumference;

  return (
    <section
      aria-label="Attendance analytics charts"
      className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12"
    >
      {/* Subject-wise bar chart */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Subject Attendance Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Compared against the 75% minimum threshold
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
              <span>75% or above</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-red-500" aria-hidden="true" />
              <span>Below 75%</span>
            </span>
          </div>
        </div>

        {subjectRows.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-slate-800 bg-[#0D1322] p-6 text-center text-xs text-slate-400">
            Add subjects to visualize subject-wise attendance bars and threshold lines.
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-3">
              {subjectRows.slice(0, 8).map(({ subject, metrics }) => {
                const widthPct = metrics.hasClasses
                  ? Math.min(100, Math.max(2, metrics.percentage))
                  : 0;
                const barClass = !metrics.hasClasses
                  ? 'bg-slate-700'
                  : metrics.isSafe
                    ? 'bg-emerald-500'
                    : 'bg-red-500';
                const textClass = !metrics.hasClasses
                  ? 'text-slate-400'
                  : metrics.isSafe
                    ? 'text-emerald-400'
                    : 'text-red-400';

                return (
                  <button
                    key={subject.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(subject.id)}
                    onFocus={() => setHoveredId(subject.id)}
                    onClick={() => onSelectSubject?.(subject.id)}
                    className="group block w-full rounded-lg p-1.5 text-left transition-colors hover:bg-slate-800/40 focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-medium text-slate-200 group-hover:text-white">
                          {subject.name}
                        </span>
                        {subject.code && (
                          <span className="shrink-0 font-mono text-[11px] text-slate-500">
                            {subject.code}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                        <span className="text-slate-400">
                          {subject.attendedClasses}/{subject.totalClasses}
                        </span>
                        <span className={`w-14 text-right font-mono font-semibold ${textClass}`}>
                          {formatPercentage(metrics.percentage, metrics.hasClasses)}
                        </span>
                      </div>
                    </div>

                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                        style={{ width: `${widthPct}%` }}
                      />
                      <div
                        className="absolute inset-y-0 w-0.5 bg-purple-300/80"
                        style={{ left: '75%' }}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
              {subjectRows.length > 8 && (
                <p className="pt-1 text-xs text-slate-500">
                  Showing top 8 subjects · Switch to the Subjects view to see all {subjectRows.length}
                </p>
              )}
            </div>

            {activeRow && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                <span className="font-medium text-slate-200">
                  {activeRow.subject.name}
                </span>
                <span className="tabular-nums">
                  {!activeRow.metrics.hasClasses
                    ? 'No classes recorded yet'
                    : activeRow.metrics.isSafe
                      ? `Safe · Can miss ${activeRow.metrics.classesCanMiss} consecutive ${activeRow.metrics.classesCanMiss === 1 ? 'class' : 'classes'}`
                      : `Action needed · Attend ${activeRow.metrics.classesNeededFor75} consecutive ${activeRow.metrics.classesNeededFor75 === 1 ? 'class' : 'classes'} for 75%`}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Overall Ring Chart & Target Summary */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-5 lg:col-span-5">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Attendance Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Aggregate ratio across all tracked subjects
          </p>
        </div>

        <div className="my-5 flex flex-col items-center justify-center sm:flex-row sm:gap-7">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Overall attendance ${formatPercentage(overall.percentage, overall.hasClasses)}`}
            >
              {/* Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#1E293B"
                strokeWidth={strokeWidth}
              />
              {/* Missed segment */}
              {overall.hasClasses && missedDash > 0 && (
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${missedDash} ${circumference}`}
                  strokeDashoffset={-attendedDash}
                  strokeLinecap="butt"
                />
              )}
              {/* Attended segment */}
              {overall.hasClasses && attendedDash > 0 && (
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={overall.isSafe ? '#22C55E' : '#3B82F6'}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${attendedDash} ${circumference}`}
                  strokeLinecap="butt"
                />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  !overall.hasClasses
                    ? 'text-slate-400'
                    : overall.isSafe
                      ? 'text-emerald-400'
                      : 'text-red-400'
                }`}
              >
                {formatPercentage(overall.percentage, overall.hasClasses)}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                {!overall.hasClasses
                  ? 'No Data'
                  : overall.isSafe
                    ? '75%+ Safe'
                    : 'Below 75%'}
              </span>
            </div>
          </div>

          <div className="mt-4 w-full space-y-3 sm:mt-0">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-xs">
              <span className="flex items-center gap-2 text-slate-300">
                <span
                  className={`h-2.5 w-2.5 rounded-sm ${overall.isSafe ? 'bg-emerald-500' : 'bg-blue-500'}`}
                  aria-hidden="true"
                />
                Attended
              </span>
              <span className="font-mono font-medium text-slate-100 tabular-nums">
                {overall.attendedClasses} classes
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-xs">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500" aria-hidden="true" />
                Missed
              </span>
              <span className="font-mono font-medium text-slate-100 tabular-nums">
                {overall.missedClasses} classes
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-purple-500" aria-hidden="true" />
                Subjects at Risk
              </span>
              <span
                className={`font-mono font-medium tabular-nums ${
                  overall.atRiskSubjectCount > 0 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {overall.atRiskSubjectCount} of {subjects.length}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0D1322] px-3.5 py-2.5 text-xs text-slate-300">
          {!overall.hasClasses ? (
            'Log classes or add a subject with existing totals to compute your 75% target.'
          ) : overall.isSafe ? (
            <span>
              Overall target met. You can miss up to{' '}
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                {overall.classesCanMiss}
              </span>{' '}
              more {overall.classesCanMiss === 1 ? 'class' : 'classes'} and remain at or above 75%.
            </span>
          ) : (
            <span>
              Attend{' '}
              <span className="font-mono font-semibold text-red-400 tabular-nums">
                {overall.classesNeededFor75}
              </span>{' '}
              consecutive {overall.classesNeededFor75 === 1 ? 'class' : 'classes'} without absences to reach 75% overall.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
