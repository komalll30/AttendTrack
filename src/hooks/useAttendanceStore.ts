import { useCallback, useEffect, useState } from 'react';
import { createSeedState } from '../data/seedData';
import type {
  AttendanceRecord,
  AttendanceState,
  AttendanceStatus,
  Subject,
} from '../types/attendance';
import { generateId, getTodayISODate } from '../utils/attendanceMath';

const STORAGE_KEY = 'attendtrack_state_v1';

function isValidSubject(item: unknown): item is Subject {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.totalClasses === 'number' &&
    Number.isFinite(s.totalClasses) &&
    s.totalClasses >= 0 &&
    typeof s.attendedClasses === 'number' &&
    Number.isFinite(s.attendedClasses) &&
    s.attendedClasses >= 0
  );
}

function isValidRecord(item: unknown): item is AttendanceRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.subjectId === 'string' &&
    typeof r.date === 'string' &&
    (r.status === 'present' || r.status === 'absent')
  );
}

function loadInitialState(): AttendanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    const parsed = JSON.parse(raw) as Partial<AttendanceState>;
    if (
      parsed &&
      Array.isArray(parsed.subjects) &&
      Array.isArray(parsed.records)
    ) {
      const subjects = parsed.subjects.filter(isValidSubject).map((s) => ({
        ...s,
        totalClasses: Math.floor(s.totalClasses),
        attendedClasses: Math.min(Math.floor(s.totalClasses), Math.floor(s.attendedClasses)),
      }));
      const subjectIds = new Set(subjects.map((s) => s.id));
      const records = parsed.records
        .filter(isValidRecord)
        .filter((r) => subjectIds.has(r.subjectId));

      return { subjects, records };
    }
  } catch {
    // Fall back to clean seed state if localStorage is unavailable or malformed
  }

  return createSeedState();
}

export interface SubjectInput {
  name: string;
  code?: string;
  totalClasses: number;
  attendedClasses: number;
}

export interface RecordInput {
  subjectId: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
}

export function useAttendanceStore() {
  const [state, setState] = useState<AttendanceState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const addSubject = useCallback((input: SubjectInput): Subject => {
    const now = new Date().toISOString();
    const total = Math.max(0, Math.floor(input.totalClasses));
    const attended = Math.max(0, Math.min(total, Math.floor(input.attendedClasses)));

    const newSubject: Subject = {
      id: generateId(),
      name: input.name.trim(),
      code: input.code?.trim() ? input.code.trim() : undefined,
      totalClasses: total,
      attendedClasses: attended,
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      subjects: [newSubject, ...prev.subjects],
    }));

    return newSubject;
  }, []);

  const updateSubject = useCallback((id: string, input: SubjectInput) => {
    const now = new Date().toISOString();
    const total = Math.max(0, Math.floor(input.totalClasses));
    const attended = Math.max(0, Math.min(total, Math.floor(input.attendedClasses)));

    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subj) =>
        subj.id === id
          ? {
              ...subj,
              name: input.name.trim(),
              code: input.code?.trim() ? input.code.trim() : undefined,
              totalClasses: total,
              attendedClasses: attended,
              updatedAt: now,
            }
          : subj
      ),
    }));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setState((prev) => ({
      subjects: prev.subjects.filter((s) => s.id !== id),
      records: prev.records.filter((r) => r.subjectId !== id),
    }));
  }, []);

  const addRecord = useCallback((input: RecordInput): AttendanceRecord => {
    const now = new Date().toISOString();
    const newRecord: AttendanceRecord = {
      id: generateId(),
      subjectId: input.subjectId,
      date: input.date,
      status: input.status,
      note: input.note?.trim() ? input.note.trim() : undefined,
      createdAt: now,
    };

    setState((prev) => {
      const subjectExists = prev.subjects.some((s) => s.id === input.subjectId);
      if (!subjectExists) return prev;

      return {
        subjects: prev.subjects.map((s) => {
          if (s.id !== input.subjectId) return s;
          return {
            ...s,
            totalClasses: s.totalClasses + 1,
            attendedClasses: s.attendedClasses + (input.status === 'present' ? 1 : 0),
            updatedAt: now,
          };
        }),
        records: [newRecord, ...prev.records],
      };
    });

    return newRecord;
  }, []);

  const markQuickAttendance = useCallback(
    (subjectId: string, status: AttendanceStatus, note?: string) => {
      return addRecord({
        subjectId,
        date: getTodayISODate(),
        status,
        note,
      });
    },
    [addRecord]
  );

  const updateRecord = useCallback((id: string, input: RecordInput) => {
    const now = new Date().toISOString();

    setState((prev) => {
      const existing = prev.records.find((r) => r.id === id);
      if (!existing) return prev;

      const targetExists = prev.subjects.some((s) => s.id === input.subjectId);
      if (!targetExists) return prev;

      const updatedSubjects = prev.subjects.map((subj) => {
        if (existing.subjectId === input.subjectId) {
          if (subj.id !== existing.subjectId) return subj;
          if (existing.status === input.status) return subj;

          const delta = input.status === 'present' ? 1 : -1;
          return {
            ...subj,
            attendedClasses: Math.max(
              0,
              Math.min(subj.totalClasses, subj.attendedClasses + delta)
            ),
            updatedAt: now,
          };
        }

        // Moving record between two different subjects
        if (subj.id === existing.subjectId) {
          const newTotal = Math.max(0, subj.totalClasses - 1);
          const newAttended = Math.max(
            0,
            Math.min(
              newTotal,
              subj.attendedClasses - (existing.status === 'present' ? 1 : 0)
            )
          );
          return {
            ...subj,
            totalClasses: newTotal,
            attendedClasses: newAttended,
            updatedAt: now,
          };
        }

        if (subj.id === input.subjectId) {
          const newTotal = subj.totalClasses + 1;
          const newAttended = Math.min(
            newTotal,
            subj.attendedClasses + (input.status === 'present' ? 1 : 0)
          );
          return {
            ...subj,
            totalClasses: newTotal,
            attendedClasses: newAttended,
            updatedAt: now,
          };
        }

        return subj;
      });

      const updatedRecords = prev.records.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              subjectId: input.subjectId,
              date: input.date,
              status: input.status,
              note: input.note?.trim() ? input.note.trim() : undefined,
            }
          : rec
      );

      return {
        subjects: updatedSubjects,
        records: updatedRecords,
      };
    });
  }, []);

  const deleteRecord = useCallback((id: string) => {
    const now = new Date().toISOString();

    setState((prev) => {
      const target = prev.records.find((r) => r.id === id);
      if (!target) return prev;

      return {
        subjects: prev.subjects.map((subj) => {
          if (subj.id !== target.subjectId) return subj;
          const newTotal = Math.max(0, subj.totalClasses - 1);
          const newAttended = Math.max(
            0,
            Math.min(
              newTotal,
              subj.attendedClasses - (target.status === 'present' ? 1 : 0)
            )
          );
          return {
            ...subj,
            totalClasses: newTotal,
            attendedClasses: newAttended,
            updatedAt: now,
          };
        }),
        records: prev.records.filter((r) => r.id !== id),
      };
    });
  }, []);

  const resetToSampleData = useCallback(() => {
    setState(createSeedState());
  }, []);

  const clearAllData = useCallback(() => {
    setState({ subjects: [], records: [] });
  }, []);

  return {
    subjects: state.subjects,
    records: state.records,
    addSubject,
    updateSubject,
    deleteSubject,
    addRecord,
    markQuickAttendance,
    updateRecord,
    deleteRecord,
    resetToSampleData,
    clearAllData,
  };
}
