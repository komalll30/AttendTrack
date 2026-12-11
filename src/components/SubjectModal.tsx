import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { SubjectInput } from '../hooks/useAttendanceStore';
import type { Subject } from '../types/attendance';
import { calculateSubjectMetrics, formatPercentage } from '../utils/attendanceMath';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  existingSubjects: Subject[];
  onClose: () => void;
  onSave: (input: SubjectInput) => void;
}

interface FieldErrors {
  name?: string;
  code?: string;
  totalClasses?: string;
  attendedClasses?: string;
}

export function SubjectModal({
  isOpen,
  editingSubject,
  existingSubjects,
  onClose,
  onSave,
}: SubjectModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [totalStr, setTotalStr] = useState('0');
  const [attendedStr, setAttendedStr] = useState('0');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code ?? '');
      setTotalStr(String(editingSubject.totalClasses));
      setAttendedStr(String(editingSubject.attendedClasses));
    } else {
      setName('');
      setCode('');
      setTotalStr('0');
      setAttendedStr('0');
    }
    setErrors({});
  }, [isOpen, editingSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedTotal = Number(totalStr);
  const parsedAttended = Number(attendedStr);
  const previewValid =
    totalStr.trim() !== '' &&
    attendedStr.trim() !== '' &&
    Number.isInteger(parsedTotal) &&
    Number.isInteger(parsedAttended) &&
    parsedTotal >= 0 &&
    parsedAttended >= 0 &&
    parsedAttended <= parsedTotal;

  const previewMetrics = previewValid
    ? calculateSubjectMetrics(parsedTotal, parsedAttended)
    : null;

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      next.name = 'Subject name is required.';
    } else if (trimmedName.length < 2) {
      next.name = 'Subject name must be at least 2 characters.';
    } else if (trimmedName.length > 60) {
      next.name = 'Subject name must be 60 characters or fewer.';
    } else {
      const duplicate = existingSubjects.some(
        (s) =>
          s.id !== editingSubject?.id &&
          s.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        next.name = 'A subject with this name already exists.';
      }
    }

    if (code.trim().length > 16) {
      next.code = 'Course code must be 16 characters or fewer.';
    }

    if (totalStr.trim() === '') {
      next.totalClasses = 'Total classes is required.';
    } else if (!Number.isInteger(parsedTotal) || parsedTotal < 0) {
      next.totalClasses = 'Enter a whole number of 0 or greater.';
    } else if (parsedTotal > 1000) {
      next.totalClasses = 'Total classes cannot exceed 1,000.';
    }

    if (attendedStr.trim() === '') {
      next.attendedClasses = 'Attended classes is required.';
    } else if (!Number.isInteger(parsedAttended) || parsedAttended < 0) {
      next.attendedClasses = 'Enter a whole number of 0 or greater.';
    } else if (
      Number.isInteger(parsedTotal) &&
      parsedTotal >= 0 &&
      parsedAttended > parsedTotal
    ) {
      next.attendedClasses = 'Attended classes cannot exceed total classes.';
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
      name: name.trim(),
      code: code.trim() || undefined,
      totalClasses: parsedTotal,
      attendedClasses: parsedAttended,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h2 id="subject-modal-title" className="text-base font-semibold text-slate-100">
            {editingSubject ? 'Edit Subject' : 'Add Subject'}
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
              htmlFor="subject-name"
              className="block text-xs font-medium text-slate-300"
            >
              Subject Name <span className="text-red-400">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Operating Systems"
              aria-invalid={Boolean(errors.name)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-400" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="subject-code"
              className="block text-xs font-medium text-slate-300"
            >
              Course Code <span className="text-slate-500">(optional)</span>
            </label>
            <input
              id="subject-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
              }}
              placeholder="e.g., CS-304"
              aria-invalid={Boolean(errors.code)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            {errors.code && (
              <p className="mt-1.5 text-xs text-red-400" role="alert">
                {errors.code}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="subject-total"
                className="block text-xs font-medium text-slate-300"
              >
                Total Classes <span className="text-red-400">*</span>
              </label>
              <input
                id="subject-total"
                type="number"
                min={0}
                step={1}
                value={totalStr}
                onChange={(e) => {
                  setTotalStr(e.target.value);
                  if (errors.totalClasses || errors.attendedClasses) {
                    setErrors((prev) => ({
                      ...prev,
                      totalClasses: undefined,
                      attendedClasses: undefined,
                    }));
                  }
                }}
                aria-invalid={Boolean(errors.totalClasses)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-blue-500 focus:outline-none"
              />
              {errors.totalClasses && (
                <p className="mt-1.5 text-xs text-red-400" role="alert">
                  {errors.totalClasses}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="subject-attended"
                className="block text-xs font-medium text-slate-300"
              >
                Attended Classes <span className="text-red-400">*</span>
              </label>
              <input
                id="subject-attended"
                type="number"
                min={0}
                step={1}
                value={attendedStr}
                onChange={(e) => {
                  setAttendedStr(e.target.value);
                  if (errors.attendedClasses) {
                    setErrors((prev) => ({ ...prev, attendedClasses: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.attendedClasses)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#0B101B] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-blue-500 focus:outline-none"
              />
              {errors.attendedClasses && (
                <p className="mt-1.5 text-xs text-red-400" role="alert">
                  {errors.attendedClasses}
                </p>
              )}
            </div>
          </div>

          {previewMetrics && (
            <div className="rounded-lg border border-slate-800 bg-[#0D1322] px-3.5 py-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Calculated Attendance</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    !previewMetrics.hasClasses
                      ? 'text-slate-400'
                      : previewMetrics.isSafe
                        ? 'text-emerald-400'
                        : 'text-red-400'
                  }`}
                >
                  {formatPercentage(previewMetrics.percentage, previewMetrics.hasClasses)}
                </span>
              </div>
              {previewMetrics.hasClasses && (
                <p className="mt-1 text-slate-400 tabular-nums">
                  {previewMetrics.isSafe
                    ? `On track · Can miss ${previewMetrics.classesCanMiss} consecutive`
                    : `Below 75% · Need ${previewMetrics.classesNeededFor75} consecutive to recover`}
                </p>
              )}
            </div>
          )}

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
              className="min-h-[40px] rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
