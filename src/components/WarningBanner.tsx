import { AlertTriangle, ArrowRight } from 'lucide-react';
import type { Subject } from '../types/attendance';
import { calculateSubjectMetrics, formatPercentage } from '../utils/attendanceMath';

interface WarningBannerProps {
  subjects: Subject[];
  overallIsSafe: boolean;
  overallHasClasses: boolean;
  overallPercentage: number;
  overallNeeded: number;
  onOpenPlanner: () => void;
}

export function WarningBanner({
  subjects,
  overallIsSafe,
  overallHasClasses,
  overallPercentage,
  overallNeeded,
  onOpenPlanner,
}: WarningBannerProps) {
  const atRiskSubjects = subjects
    .map((subject) => ({
      subject,
      metrics: calculateSubjectMetrics(subject.totalClasses, subject.attendedClasses),
    }))
    .filter(({ metrics }) => metrics.hasClasses && !metrics.isSafe);

  if (atRiskSubjects.length === 0 && (overallIsSafe || !overallHasClasses)) {
    return null;
  }

  return (
    <section
      aria-label="Low attendance warning"
      className="rounded-xl border border-red-500/35 bg-red-950/25 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-red-200">
              Attendance Warning: {atRiskSubjects.length}{' '}
              {atRiskSubjects.length === 1 ? 'subject is' : 'subjects are'} below the 75% threshold
            </h2>
            <p className="text-xs leading-relaxed text-red-200/80">
              {!overallIsSafe && overallHasClasses ? (
                <>
                  Overall attendance is{' '}
                  <span className="font-mono font-semibold text-red-300 tabular-nums">
                    {formatPercentage(overallPercentage)}
                  </span>
                  —attend{' '}
                  <span className="font-mono font-semibold text-red-200 tabular-nums">
                    {overallNeeded}
                  </span>{' '}
                  consecutive classes overall, or focus on the subjects below:
                </>
              ) : (
                'Maintain consecutive attendance in the following subjects to recover above 75%:'
              )}
            </p>
            {atRiskSubjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-200">
                {atRiskSubjects.map(({ subject, metrics }, index) => (
                  <span key={subject.id} className="inline-flex items-center gap-1.5">
                    {index > 0 && (
                      <span className="text-red-400/50" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span className="font-medium text-red-100">{subject.name}</span>
                    <span className="font-mono text-red-300 tabular-nums">
                      ({formatPercentage(metrics.percentage)})
                    </span>
                    <span className="text-slate-300 tabular-nums">
                      — need {metrics.classesNeededFor75} consecutive
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPlanner}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-red-400/30 bg-red-500/15 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-red-100 transition-colors hover:bg-red-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 lg:self-center"
        >
          <span>View Recovery Plan</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
