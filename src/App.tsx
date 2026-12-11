import {
  BookOpen,
  BookPlus,
  Calculator,
  CalendarCheck,
  CalendarPlus,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AttendanceCharts } from './components/AttendanceCharts';
import { AttendanceLogView } from './components/AttendanceLogView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { RecordModal } from './components/RecordModal';
import { RecoveryPlanner } from './components/RecoveryPlanner';
import { StatsCards } from './components/StatsCards';
import { SubjectList } from './components/SubjectList';
import { SubjectModal } from './components/SubjectModal';
import { WarningBanner } from './components/WarningBanner';
import { useAttendanceStore, type RecordInput, type SubjectInput } from './hooks/useAttendanceStore';
import type {
  AttendanceRecord,
  AttendanceStatus,
  NavTab,
  Subject,
} from './types/attendance';
import { calculateOverallMetrics } from './utils/attendanceMath';

type ConfirmState =
  | { type: 'delete-subject'; subject: Subject }
  | { type: 'delete-record'; record: AttendanceRecord }
  | { type: 'clear-all' }
  | { type: 'reset-sample' }
  | null;

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'logs', label: 'Attendance Log', icon: CalendarCheck },
  { id: 'planner', label: 'Recovery Planner', icon: Calculator },
];

export default function App() {
  const {
    subjects,
    records,
    addSubject,
    updateSubject,
    deleteSubject,
    addRecord,
    markQuickAttendance,
    updateRecord,
    deleteRecord,
    resetToSampleData,
    clearAllData,
  } = useAttendanceStore();

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modal states
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [defaultRecordSubjectId, setDefaultRecordSubjectId] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const overallMetrics = useMemo(() => calculateOverallMetrics(subjects), [subjects]);

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Overview';

  // Handlers
  const openCreateSubject = () => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  };

  const openEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (input: SubjectInput) => {
    if (editingSubject) {
      updateSubject(editingSubject.id, input);
      showToast(`Updated "${input.name}"`);
    } else {
      addSubject(input);
      showToast(`Added "${input.name}"`);
    }
  };

  const openCreateRecord = (subjectId?: string) => {
    setEditingRecord(null);
    setDefaultRecordSubjectId(subjectId ?? null);
    setRecordModalOpen(true);
  };

  const openEditRecord = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setDefaultRecordSubjectId(null);
    setRecordModalOpen(true);
  };

  const handleSaveRecord = (input: RecordInput) => {
    if (editingRecord) {
      updateRecord(editingRecord.id, input);
      showToast('Attendance record updated');
    } else {
      addRecord(input);
      showToast(
        input.status === 'present' ? 'Marked class as Present' : 'Marked class as Absent'
      );
    }
  };

  const handleQuickMark = (subjectId: string, status: AttendanceStatus) => {
    const subj = subjects.find((s) => s.id === subjectId);
    markQuickAttendance(subjectId, status);
    showToast(
      `${subj ? subj.name : 'Class'}: marked ${status === 'present' ? 'Present' : 'Absent'}`
    );
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete-subject') {
      deleteSubject(confirmState.subject.id);
      showToast(`Deleted "${confirmState.subject.name}"`);
    } else if (confirmState.type === 'delete-record') {
      deleteRecord(confirmState.record.id);
      showToast('Attendance record deleted');
    } else if (confirmState.type === 'clear-all') {
      clearAllData();
      showToast('All attendance data cleared');
    } else if (confirmState.type === 'reset-sample') {
      resetToSampleData();
      showToast('Sample semester data restored');
    }
  };

  const confirmDialogConfig = useMemo(() => {
    if (!confirmState) return null;
    switch (confirmState.type) {
      case 'delete-subject': {
        const count = records.filter(
          (r) => r.subjectId === confirmState.subject.id
        ).length;
        return {
          title: 'Delete Subject',
          message: `Remove "${confirmState.subject.name}" and ${count} associated attendance ${count === 1 ? 'record' : 'records'}? This action cannot be undone.`,
          confirmLabel: 'Delete Subject',
        };
      }
      case 'delete-record': {
        const subj = subjects.find((s) => s.id === confirmState.record.subjectId);
        return {
          title: 'Delete Attendance Record',
          message: `Delete this ${confirmState.record.status} record${subj ? ` for ${subj.name}` : ''}? The subject's total class count will be adjusted automatically.`,
          confirmLabel: 'Delete Record',
        };
      }
      case 'clear-all':
        return {
          title: 'Clear All Data',
          message:
            'Remove all saved subjects and attendance records from browser storage? You can reload sample data or add new subjects afterward.',
          confirmLabel: 'Clear Everything',
        };
      case 'reset-sample':
        return {
          title: 'Restore Sample Data',
          message:
            'Replace your current subjects and attendance logs with the default sample semester dataset?',
          confirmLabel: 'Restore Sample Data',
        };
    }
  }, [confirmState, records, subjects]);

  const handleSelectNav = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#0C1220] p-5 lg:flex">
          <div>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('overview');
              }}
              className="flex items-center gap-2.5 px-2 py-1 text-lg font-bold tracking-tight whitespace-nowrap text-slate-50"
            >
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-bold text-white"
                aria-hidden="true"
              >
                AT
              </span>
              <span>AttendTrack</span>
            </a>

            <nav aria-label="Main navigation" className="mt-8 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-400' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-slate-800/80 pt-4">
            <button
              type="button"
              onClick={() => setConfirmState({ type: 'reset-sample' })}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmState({ type: 'clear-all' })}
              disabled={subjects.length === 0 && records.length === 0}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/70 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="flex h-full w-64 flex-col justify-between border-r border-slate-800 bg-[#0C1220] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-50">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-bold text-white"
                      aria-hidden="true"
                    >
                      AT
                    </span>
                    <span>AttendTrack</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile navigation" className="mt-7 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectNav(item.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white'
                            : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-blue-400' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2 border-t border-slate-800/80 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmState({ type: 'reset-sample' });
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Load Sample Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmState({ type: 'clear-all' });
                  }}
                  disabled={subjects.length === 0 && records.length === 0}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear All Data</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#090D16]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-slate-300 hover:text-white lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="hidden font-medium text-slate-400 sm:inline">
                  AttendTrack
                </span>
                <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
                  /
                </span>
                <h1 className="truncate font-semibold text-slate-100">
                  {activeNavLabel}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                disabled={subjects.length === 0}
                onClick={() => openCreateRecord()}
                className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45 sm:inline-flex"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Class</span>
              </button>

              <button
                type="button"
                onClick={openCreateSubject}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <BookPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Subject</span>
              </button>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {activeTab === 'overview' && (
              <>
                <StatsCards
                  metrics={overallMetrics}
                  subjectCount={subjects.length}
                />

                <WarningBanner
                  subjects={subjects}
                  overallIsSafe={overallMetrics.isSafe}
                  overallHasClasses={overallMetrics.hasClasses}
                  overallPercentage={overallMetrics.percentage}
                  overallNeeded={overallMetrics.classesNeededFor75}
                  onOpenPlanner={() => setActiveTab('planner')}
                />

                <AttendanceCharts
                  subjects={subjects}
                  overall={overallMetrics}
                  onSelectSubject={(id) => {
                    const subj = subjects.find((s) => s.id === id);
                    if (subj) openEditSubject(subj);
                  }}
                />

                <SubjectList
                  subjects={subjects}
                  onQuickMark={handleQuickMark}
                  onAddSubject={openCreateSubject}
                  onEditSubject={openEditSubject}
                  onDeleteSubject={(subject) =>
                    setConfirmState({ type: 'delete-subject', subject })
                  }
                  onLogDetailed={(subjectId) => openCreateRecord(subjectId)}
                  onLoadSampleData={resetToSampleData}
                  title="Subject Attendance"
                />
              </>
            )}

            {activeTab === 'subjects' && (
              <SubjectList
                subjects={subjects}
                onQuickMark={handleQuickMark}
                onAddSubject={openCreateSubject}
                onEditSubject={openEditSubject}
                onDeleteSubject={(subject) =>
                  setConfirmState({ type: 'delete-subject', subject })
                }
                onLogDetailed={(subjectId) => openCreateRecord(subjectId)}
                onLoadSampleData={resetToSampleData}
                title="All Subjects"
              />
            )}

            {activeTab === 'logs' && (
              <AttendanceLogView
                records={records}
                subjects={subjects}
                onAddRecord={() => openCreateRecord()}
                onEditRecord={openEditRecord}
                onDeleteRecord={(record) =>
                  setConfirmState({ type: 'delete-record', record })
                }
              />
            )}

            {activeTab === 'planner' && <RecoveryPlanner subjects={subjects} />}
          </main>
        </div>
      </div>

      {/* Modals */}
      <SubjectModal
        isOpen={subjectModalOpen}
        editingSubject={editingSubject}
        existingSubjects={subjects}
        onClose={() => setSubjectModalOpen(false)}
        onSave={handleSaveSubject}
      />

      <RecordModal
        isOpen={recordModalOpen}
        editingRecord={editingRecord}
        defaultSubjectId={defaultRecordSubjectId}
        subjects={subjects}
        onClose={() => setRecordModalOpen(false)}
        onSave={handleSaveRecord}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmState && confirmDialogConfig)}
        title={confirmDialogConfig?.title ?? ''}
        message={confirmDialogConfig?.message ?? ''}
        confirmLabel={confirmDialogConfig?.confirmLabel ?? 'Confirm'}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirmAction}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 rounded-lg border border-slate-700 bg-[#161F33] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
