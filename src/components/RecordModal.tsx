import { Check, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { RecordInput } from '../hooks/useAttendanceStore';
import type {
  AttendanceRecord,
  AttendanceStatus,
  Subject,
} from '../types/attendance';
import { getTodayISODate } from '../utils/attendanceMath';

interface RecordModalProps {
  isOpen: boolean;
  editingRecord: AttendanceRecord | null;
  defaultSubjectId?: string | null;
  subjects: Subject[];
  onClose: () => void;
  onSave: (input: RecordInput) => void;
}

interface FieldErrors {
  subjectId?: string;
  date?: string;
  note?: string;
}

export function RecordModal({
  isOpen,
  editingRecord,
  defaultSubjectId,
  subjects,
  onClose,
  onSave,
}: RecordModalProps) {
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(getTodayISODate());
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setSubjectId(editingRecord.subjectId);
      setDate(editingRecord.date);
      setStatus(editingRecord.status);
      setNote(editingRecord.note ?? '');
    } else {
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDate(getTodayISODate());
      setStatus('present');
      setNote('');
    }
    setErrors({});
  }, [isOpen, editingRecord, defaultSubjectId, subjects]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!subjectId || !subjects.some((s) => s.id === subjectId)) {
      next.subjectId = 'Please select a valid subject.';
    }
    if (!date) {
      next.date = 'Class date is required.';
    }
    if (note.trim().length > 120) {
      next.note = 'Notes must be 120 characters or fewer.';
    }
    return next;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      subjectId,
      date,
      status,
      note: note.trim() || undefined,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h2 id="record-modal-title" className="text-base font-semibold text-slate-100">
            {editingRecord ? 'Edit Attendance Record' : 'Log Class Attendance'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="record-subject"
              className="block text-xs font-medium text-slate-300"
            >
              Subject <span className="text-red-400">*</span>
            </label>
            <select
              id="record-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                if (errors.subjectId) {
                  setErrors((prev) => ({ ...prev, subjectId: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.subjectId)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              {subjects.length === 0 ? (
                <option value="">No subjects available</option>
              ) : (
                subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.code ? `(${s.code})` : ''}
                  </option>
                ))
              )}
            </select>
            {errors.subjectId && (
              <p className="mt-1.5 text-xs text-red-400" role="alert">
                {errors.subjectId}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="record-date"
                className="block text-xs font-medium text-slate-300"
              >
                Class Date <span className="text-red-400">*</span>
              </label>
              <input
                id="record-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) {
                    setErrors((prev) => ({ ...prev, date: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.date)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 font-mono text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
              {errors.date && (
                <p className="mt-1.5 text-xs text-red-400" role="alert">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300">
                Status <span className="text-red-400">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('present')}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    status === 'present'
                      ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700/80 bg-[#0B101B] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Present</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('absent')}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    status === 'absent'
                      ? 'border-red-500/60 bg-red-500/20 text-red-200'
                      : 'border-slate-700/80 bg-[#0B101B] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Absent</span>
                </button>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="record-note"
              className="block text-xs font-medium text-slate-300"
            >
              Topic / Note <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="record-note"
              type="text"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
              }}
              placeholder="e.g., Virtual memory & paging lecture"
              aria-invalid={Boolean(errors.note)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            {errors.note && (
              <p className="mt-1.5 text-xs text-red-400" role="alert">
                {errors.note}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={subjects.length === 0}
              className="min-h-[40px] rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-45"
            >
              {editingRecord ? 'Save Record' : 'Log Attendance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
