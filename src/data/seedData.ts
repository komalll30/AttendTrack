import type { AttendanceState } from '../types/attendance';

function daysAgoISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedState(): AttendanceState {
  const now = new Date().toISOString();

  return {
    subjects: [
      {
        id: 'subj-dsa',
        name: 'Data Structures & Algorithms',
        code: 'CS-301',
        totalClasses: 28,
        attendedClasses: 24, // 85.7% (Safe)
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'subj-os',
        name: 'Operating Systems',
        code: 'CS-304',
        totalClasses: 24,
        attendedClasses: 16, // 66.7% (At Risk - need 8 consecutive)
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'subj-dbms',
        name: 'Database Management Systems',
        code: 'CS-308',
        totalClasses: 22,
        attendedClasses: 18, // 81.8% (Safe)
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'subj-cn',
        name: 'Computer Networks',
        code: 'CS-312',
        totalClasses: 20,
        attendedClasses: 14, // 70.0% (At Risk - need 4 consecutive)
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'subj-math',
        name: 'Discrete Mathematics',
        code: 'MA-205',
        totalClasses: 26,
        attendedClasses: 20, // 76.9% (Safe, tight margin)
        createdAt: now,
        updatedAt: now,
      },
    ],
    records: [
      {
        id: 'rec-1',
        subjectId: 'subj-dsa',
        date: daysAgoISO(0),
        status: 'present',
        note: 'Balanced binary trees & AVL rotations',
        createdAt: now,
      },
      {
        id: 'rec-2',
        subjectId: 'subj-os',
        date: daysAgoISO(1),
        status: 'absent',
        note: 'Missed morning lab session',
        createdAt: now,
      },
      {
        id: 'rec-3',
        subjectId: 'subj-cn',
        date: daysAgoISO(1),
        status: 'present',
        note: 'TCP congestion control',
        createdAt: now,
      },
      {
        id: 'rec-4',
        subjectId: 'subj-dbms',
        date: daysAgoISO(2),
        status: 'present',
        note: 'B+ Tree indexing & query plans',
        createdAt: now,
      },
      {
        id: 'rec-5',
        subjectId: 'subj-math',
        date: daysAgoISO(2),
        status: 'present',
        note: 'Graph isomorphism proofs',
        createdAt: now,
      },
      {
        id: 'rec-6',
        subjectId: 'subj-os',
        date: daysAgoISO(3),
        status: 'absent',
        note: 'Deadlock avoidance seminar',
        createdAt: now,
      },
      {
        id: 'rec-7',
        subjectId: 'subj-cn',
        date: daysAgoISO(4),
        status: 'absent',
        note: 'Subnetting practice tutorial',
        createdAt: now,
      },
      {
        id: 'rec-8',
        subjectId: 'subj-dsa',
        date: daysAgoISO(4),
        status: 'present',
        note: 'Dynamic programming memoization',
        createdAt: now,
      },
    ],
  };
}
