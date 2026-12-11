import type { OverallMetrics, Subject, SubjectMetrics } from '../types/attendance';

export const ATTENDANCE_THRESHOLD = 75;

/**
 * Computes attendance metrics for a single subject or aggregate totals.
 * Uses exact integer cross-multiplication (4 * A >= 3 * T) to avoid
 * floating-point boundary inaccuracies at 75.00%.
 */
export function calculateSubjectMetrics(
  totalClasses: number,
  attendedClasses: number
): SubjectMetrics {
  const safeTotal = Math.max(0, Math.floor(totalClasses));
  const safeAttended = Math.max(0, Math.min(safeTotal, Math.floor(attendedClasses)));
  const missedClasses = safeTotal - safeAttended;
  const hasClasses = safeTotal > 0;

  if (!hasClasses) {
    return {
      percentage: 0,
      missedClasses: 0,
      isSafe: true,
      hasClasses: false,
      classesNeededFor75: 0,
      classesCanMiss: 0,
    };
  }

  const percentage = (safeAttended / safeTotal) * 100;
  const isSafe = 4 * safeAttended >= 3 * safeTotal;

  // Solve (A + x) / (T + x) >= 3/4  =>  x >= 3T - 4A
  const classesNeededFor75 = isSafe ? 0 : Math.max(0, 3 * safeTotal - 4 * safeAttended);

  // Solve A / (T + y) >= 3/4  =>  y <= (4A - 3T) / 3
  const classesCanMiss = isSafe
    ? Math.max(0, Math.floor((4 * safeAttended - 3 * safeTotal) / 3))
    : 0;

  return {
    percentage,
    missedClasses,
    isSafe,
    hasClasses,
    classesNeededFor75,
    classesCanMiss,
  };
}

export function calculateOverallMetrics(subjects: Subject[]): OverallMetrics {
  let totalClasses = 0;
  let attendedClasses = 0;
  let safeSubjectCount = 0;
  let atRiskSubjectCount = 0;

  for (const subject of subjects) {
    totalClasses += Math.max(0, subject.totalClasses);
    attendedClasses += Math.max(0, Math.min(subject.totalClasses, subject.attendedClasses));
    const m = calculateSubjectMetrics(subject.totalClasses, subject.attendedClasses);
    if (m.hasClasses) {
      if (m.isSafe) {
        safeSubjectCount += 1;
      } else {
        atRiskSubjectCount += 1;
      }
    }
  }

  const base = calculateSubjectMetrics(totalClasses, attendedClasses);

  return {
    totalClasses,
    attendedClasses,
    missedClasses: base.missedClasses,
    percentage: base.percentage,
    isSafe: base.isSafe,
    hasClasses: base.hasClasses,
    classesNeededFor75: base.classesNeededFor75,
    classesCanMiss: base.classesCanMiss,
    safeSubjectCount,
    atRiskSubjectCount,
  };
}

export function formatPercentage(percentage: number, hasClasses = true): string {
  if (!hasClasses) {
    return '0.0%';
  }
  return `${percentage.toFixed(1)}%`;
}

export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
