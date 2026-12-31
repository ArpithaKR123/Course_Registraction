import { useEffect, useRef } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { findCourseByTitle } from '../utils/courses';
import { formatReadableDate, type RegistrationFormInput } from '../utils/validation';

interface ConfirmModalProps {
  open: boolean;
  submitting: boolean;
  form: RegistrationFormInput;
  submitError?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmModal({
  open,
  submitting,
  form,
  submitError,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const initials = form.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'SR';

  const selectedCourse = findCourseByTitle(form.course);

  const summaryItems = [
    { label: 'Date of Birth', value: formatReadableDate(form.dob) },
    { label: 'Gender', value: form.gender },
    { label: 'Email Address', value: form.email },
    { label: 'Mobile Number', value: form.mobile, mono: true },
    { label: 'Location', value: `${form.city}, ${form.state} — ${form.pinCode}` },
    { label: 'Qualification', value: form.qualification },
    {
      label: 'Course Fee',
      value: selectedCourse ? (selectedCourse.isFree ? 'Free (No tuition fee)' : selectedCourse.feeLabel) : '—',
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) onCancel();
      }}
      className="m-auto w-[min(94vw,600px)] rounded-2xl border border-white/95 bg-white/95 p-0 text-slate-900 shadow-2xl shadow-indigo-950/20 backdrop-blur-2xl"
      aria-labelledby="confirm-modal-title"
    >
      <div className="flex items-start justify-between border-b border-indigo-950/8 px-6 py-5">
        <div>
          <h2 id="confirm-modal-title" className="text-lg font-bold text-slate-900">
            Review &amp; Confirm Registration
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Confirm your details below before we finalize your application record.
          </p>
        </div>
        <button
          type="button"
          disabled={submitting}
          aria-label="Close confirmation dialog"
          onClick={onCancel}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-6 py-5">
        <div className="flex items-center gap-4 border-b border-indigo-950/8 pb-5">
          {form.photoDataUrl ? (
            <img
              src={form.photoDataUrl}
              alt="Applicant preview"
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-md shadow-indigo-900/10"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-bold text-white shadow-md shadow-indigo-900/10">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-slate-900">{form.fullName}</p>
            <p className="truncate text-sm font-medium text-indigo-700">{form.course}</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{form.address}</p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {summaryItems.map((item) => (
            <div key={item.label}>
              <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
              <dd
                className={`mt-0.5 text-sm font-semibold text-slate-900 ${
                  item.mono ? 'tabular-nums' : ''
                }`}
                style={item.mono ? { fontFamily: 'var(--font-mono)' } : undefined}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex items-center gap-2 border-t border-indigo-950/8 pt-4 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <span>Your password will be securely hashed on the server and never displayed on the receipt.</span>
        </div>

        {submitError && (
          <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {submitError}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-indigo-950/8 bg-slate-50/70 px-6 py-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={onCancel}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border border-indigo-950/12 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          Back to Edit
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={onConfirm}
          className="btn-primary-gradient inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold disabled:cursor-wait disabled:opacity-80"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Submitting Application...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Confirm &amp; Submit</span>
            </>
          )}
        </button>
      </div>
    </dialog>
  );
}
