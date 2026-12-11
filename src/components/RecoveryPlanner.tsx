import { AlertTriangle, Calculator, CheckCircle2, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Subject } from '../types/attendance';
import { calculateSubjectMetrics, formatPercentage } from '../utils/attendanceMath';

interface RecoveryPlannerProps {
  subjects: Subject[];
}

export function RecoveryPlanner({ subjects }: RecoveryPlannerProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [extraPresent, setExtraPresent] = useState<number>(4);
  const [extraAbsent, setExtraAbsent] = useState<number>(0);

  useEffect(() => {
    if (subjects.length === 0) {
      setSelectedId('');
      return;
    }
    const exists = subjects.some((s) => s.id === selectedId);
    if (!exists) {
      const firstAtRisk = subjects.find((s) => {
        const m = calculateSubjectMetrics(s.totalClasses, s.attendedClasses);
        return m.hasClasses && !m.isSafe;
      });
      setSelectedId((firstAtRisk ?? subjects[0]).id);
    }
  }, [subjects, selectedId]);

  const selectedSubject = subjects.find((s) => s.id === selectedId) ?? null;

  const subjectAnalyses = subjects.map((subject) => ({
    subject,
    metrics: calculateSubjectMetrics(subject.totalClasses, subject.attendedClasses),
  }));

  const atRiskList = subjectAnalyses
    .filter(({ metrics }) => metrics.hasClasses && !metrics.isSafe)
    .sort((a, b) => b.metrics.classesNeededFor75 - a.metrics.classesNeededFor75);

  const safeList = subjectAnalyses
    .filter(({ metrics }) => !metrics.hasClasses || metrics.isSafe)
    .sort((a, b) => a.metrics.classesCanMiss - b.metrics.classesCanMiss);

  const projectedMetrics = selectedSubject
    ? calculateSubjectMetrics(
        selectedSubject.totalClasses + extraPresent + extraAbsent,
        selectedSubject.attendedClasses + extraPresent
      )
    : null;

  const currentMetrics = selectedSubject
    ? calculateSubjectMetrics(
        selectedSubject.totalClasses,
        selectedSubject.attendedClasses
      )
    : null;

  return (
    <section aria-label="75% recovery planner and simulator" className="space-y-5">
      {/* Interactive Simulator */}
      <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600/25 to-purple-600/25 text-blue-300">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              What-If Attendance Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Project how upcoming attended or missed classes impact your 75% requirement without modifying saved records
            </p>
          </div>
        </div>

        {subjects.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-slate-800 bg-[#0D1322] p-5 text-center text-xs text-slate-400">
            Add at least one subject to run recovery simulations.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <label
                  htmlFor="sim-subject"
                  className="block text-xs font-medium text-slate-300"
                >
                  Select Subject
                </label>
                <select
                  id="sim-subject"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.attendedClasses}/{s.totalClasses})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5">
                  <span className="text-xs font-medium text-emerald-300">
                    Upcoming Classes Attended
                  </span>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExtraPresent((v) => Math.max(0, v - 1))}
                      aria-label="Decrease upcoming attended classes"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-xl font-semibold text-slate-100 tabular-nums">
                      +{extraPresent}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtraPresent((v) => Math.min(100, v + 1))}
                      aria-label="Increase upcoming attended classes"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3.5">
                  <span className="text-xs font-medium text-red-300">
                    Upcoming Classes Missed
                  </span>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExtraAbsent((v) => Math.max(0, v - 1))}
                      aria-label="Decrease upcoming missed classes"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-xl font-semibold text-slate-100 tabular-nums">
                      +{extraAbsent}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtraAbsent((v) => Math.min(100, v + 1))}
                      aria-label="Increase upcoming missed classes"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {selectedSubject && currentMetrics && projectedMetrics && (
              <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0D1322] p-4 lg:col-span-5">
                <div>
                  <span className="text-xs font-medium text-slate-400">
                    Projected Outcome
                  </span>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-mono text-sm text-slate-400 tabular-nums">
                      {formatPercentage(currentMetrics.percentage, currentMetrics.hasClasses)}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      →
                    </span>
                    <span
                      className={`font-mono text-3xl font-semibold tabular-nums ${
                        !projectedMetrics.hasClasses
                          ? 'text-slate-300'
                          : projectedMetrics.isSafe
                            ? 'text-emerald-400'
                            : 'text-red-400'
                      }`}
                    >
                      {formatPercentage(
                        projectedMetrics.percentage,
                        projectedMetrics.hasClasses
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 tabular-nums">
                    Projected total: {selectedSubject.attendedClasses + extraPresent}/
                    {selectedSubject.totalClasses + extraPresent + extraAbsent} classes
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-800 pt-3 text-xs">
                  {!projectedMetrics.hasClasses ? (
                    <span className="text-slate-400">
                      Add at least one simulated class above.
                    </span>
                  ) : projectedMetrics.isSafe ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Meets 75% target · Can still miss {projectedMetrics.classesCanMiss} after this
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-red-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Still short · Need {projectedMetrics.classesNeededFor75} more consecutive classes
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Two-Column Priority Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <h3 className="text-sm font-semibold text-red-300">
            Recovery Queue (Below 75%)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Exact consecutive classes needed to reach 75.0%
          </p>

          {atRiskList.length === 0 ? (
            <div className="mt-4 rounded-lg border border-slate-800 bg-[#0D1322] p-4 text-xs text-emerald-300">
              All tracked subjects are currently at or above 75%.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-800/70">
              {atRiskList.map(({ subject, metrics }) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-100">
                      {subject.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {subject.attendedClasses}/{subject.totalClasses} ·{' '}
                      <span className="font-mono text-red-400">
                        {formatPercentage(metrics.percentage)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-mono text-base font-semibold text-red-400">
                      +{metrics.classesNeededFor75}
                    </div>
                    <div className="text-[11px] text-slate-400">consecutive</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5">
          <h3 className="text-sm font-semibold text-emerald-300">
            Safe Margin Subjects (75% or Above)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Maximum consecutive absences allowed without dropping below 75%
          </p>

          {safeList.length === 0 ? (
            <div className="mt-4 rounded-lg border border-slate-800 bg-[#0D1322] p-4 text-xs text-slate-400">
              No subjects are currently at or above 75%.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-800/70">
              {safeList.map(({ subject, metrics }) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-100">
                      {subject.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {subject.attendedClasses}/{subject.totalClasses} ·{' '}
                      <span className="font-mono text-emerald-400">
                        {formatPercentage(metrics.percentage, metrics.hasClasses)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-mono text-base font-semibold text-emerald-400">
                      {metrics.hasClasses ? metrics.classesCanMiss : '—'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {metrics.hasClasses ? 'can miss' : 'no classes'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
