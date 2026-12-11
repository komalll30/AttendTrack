export type AttendanceStatus = 'present' | 'absent';

export interface Subject {
  id: string;
  name: string;
  code?: string;
  totalClasses: number;
  attendedClasses: number;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string;
  createdAt: string;
}

export interface SubjectMetrics {
  percentage: number;
  missedClasses: number;
  isSafe: boolean;
  hasClasses: boolean;
  classesNeededFor75: number;
  classesCanMiss: number;
}

export interface OverallMetrics {
  totalClasses: number;
  attendedClasses: number;
  missedClasses: number;
  percentage: number;
  isSafe: boolean;
  hasClasses: boolean;
  classesNeededFor75: number;
  classesCanMiss: number;
  safeSubjectCount: number;
  atRiskSubjectCount: number;
}

export type SubjectFilter = 'all' | 'safe' | 'at-risk';
export type SortOption = 'name-asc' | 'pct-asc' | 'pct-desc' | 'total-desc';
export type NavTab = 'overview' | 'subjects' | 'logs' | 'planner';

export interface AttendanceState {
  subjects: Subject[];
  records: AttendanceRecord[];
}
