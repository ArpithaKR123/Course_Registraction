import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  Copy,
  Download,
  FilePlus2,
  Loader2,
  Printer,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { findCourseByTitle } from '../utils/courses';
import { downloadRegistrationPdf } from '../utils/pdf';
import {
  formatReadableDate,
  isValidRegistrationId,
  type RegistrationRecord,
} from '../utils/validation';
import CourseInfoCard from './CourseInfoCard';

interface ConfirmationPageProps {
  registrationId: string;
  initialRecord?: RegistrationRecord | null;
  onNavigate: (path: string) => void;
}

export default function ConfirmationPage({
  registrationId,
  initialRecord,
  onNavigate,
}: ConfirmationPageProps) {
  const [record, setRecord] = useState<RegistrationRecord | null>(
    initialRecord?.registrationId === registrationId ? initialRecord : null
  );
  const [loading, setLoading] = useState(!record);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [lookupId, setLookupId] = useState('');

  useEffect(() => {
    if (initialRecord && initialRecord.registrationId === registrationId) {
      setRecord(initialRecord);
      setLoading(false);
      setError('');
      return;
    }

    if (!isValidRegistrationId(registrationId)) {
      setLoading(false);
      setError('That Registration ID format is not valid.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/registrations/${encodeURIComponent(registrationId)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Registration record not found.');
        }
        return data.registration as RegistrationRecord;
      })
      .then((fetched) => {
        if (!cancelled) setRecord(fetched);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Could not load registration confirmation.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [registrationId, initialRecord]);

  const handleCopyId = async () => {
    if (!record) return;
    try {
      await navigator.clipboard.writeText(record.registrationId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadPdf = () => {
    if (!record) return;
    downloadRegistrationPdf(record, findCourseByTitle(record.course));
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-5 py-24 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
        <p className="mt-4 text-sm font-medium text-slate-600">
          Loading your registration confirmation...
        </p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h1 className="text-2xl font-bold text-slate-950">Confirmation Record Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'We could not locate a registration matching that ID.'}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = lookupId.trim().toUpperCase();
              if (clean) onNavigate(`/confirmation/${encodeURIComponent(clean)}`);
            }}
            className="mt-6 flex flex-col gap-2.5 sm:flex-row"
          >
            <label htmlFor="lookupId" className="sr-only">
              Registration ID
            </label>
            <input
              id="lookupId"
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Registration ID (e.g. SRP-2026-A1B2C3)"
              className="h-11 flex-1 rounded-xl border border-indigo-950/15 bg-white px-4 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/12"
            />
            <button
              type="submit"
              className="btn-primary-gradient inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Lookup</span>
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-950/12 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>New Registration</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials =
    record.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SR';

  const courseMeta = findCourseByTitle(record.course);

  const details = [
    { label: 'Full Name', value: record.fullName },
    { label: 'Date of Birth', value: formatReadableDate(record.dob) },
    { label: 'Gender', value: record.gender },
    { label: 'Email Address', value: record.email },
    { label: 'Mobile Number', value: record.mobile, mono: true },
    { label: 'Street Address', value: record.address },
    { label: 'City & State', value: `${record.city}, ${record.state}` },
    { label: 'PIN Code', value: record.pinCode, mono: true },
    { label: 'Educational Qualification', value: record.qualification },
    { label: 'Selected Course', value: record.course },
    ...(courseMeta
      ? [
          {
            label: 'Course Fee',
            value: courseMeta.isFree ? 'Free (No tuition fee)' : courseMeta.feeLabel,
          },
        ]
      : []),
  ];

  return (
    <div className="print-container mx-auto max-w-4xl px-5 pb-12 pt-10 sm:px-8">
      <section className="no-print text-center">
        <div
          aria-hidden="true"
          className="animate-scale-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-600/25"
        >
          <svg viewBox="0 0 52 52" className="h-10 w-10">
            <circle
              cx="26"
              cy="26"
              r="22"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2.5"
              className="check-circle-draw"
            />
            <path
              fill="none"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 27l7.5 7.5L37 19"
              className="check-mark-draw"
            />
          </svg>
        </div>

        <h1 className="animate-fade-up mt-5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold tracking-tight text-slate-950">
          Registration Completed Successfully!
        </h1>
        <p className="animate-fade-up mx-auto mt-2.5 max-w-lg text-[15px] text-slate-600" style={{ animationDelay: '70ms' }}>
          Your application has been verified and saved. Keep your unique Registration ID handy for
          future correspondence.
        </p>
      </section>

      <article className="glass-panel-strong print-card animate-fade-up mt-8 overflow-hidden rounded-3xl" style={{ animationDelay: '120ms' }}>
        <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-blue-100">Smart Registration Portal · Official Confirmation</p>
              <p
                className="mt-1 text-xl font-bold tracking-wide tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {record.registrationId}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopyId}
                className="no-print inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{copied ? 'ID Copied' : 'Copy ID'}</span>
              </button>
              <div className="text-left sm:text-right">
                <p className="text-[11px] text-blue-100">Submitted On</p>
                <p className="text-sm font-semibold">{formatReadableDate(record.submittedAt)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 border-b border-indigo-950/8 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              {record.photoDataUrl ? (
                <img
                  src={record.photoDataUrl}
                  alt={`${record.fullName} profile photo`}
                  className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white object-cover shadow-md shadow-indigo-900/12"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-2xl font-bold text-white shadow-md shadow-indigo-900/12">
                  {initials}
                </div>
              )}

              <div>
                <h2 className="text-2xl font-bold text-slate-950">{record.fullName}</h2>
                <p className="mt-0.5 text-sm font-medium text-indigo-700">{record.course}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {record.city}, {record.state}
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                  {record.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-indigo-800">
              <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Password securely hashed</span>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {details.map((item) => (
              <div key={item.label} className="border-b border-indigo-950/6 pb-3.5">
                <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                <dd
                  className={`mt-1 text-[15px] font-semibold text-slate-900 ${
                    item.mono ? 'tabular-nums' : ''
                  }`}
                  style={item.mono ? { fontFamily: 'var(--font-mono)' } : undefined}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {courseMeta && (
            <div className="mt-6">
              <CourseInfoCard course={courseMeta} />
            </div>
          )}

          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-950/12 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Home</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>New Registration</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate(`/track/${encodeURIComponent(record.registrationId)}`)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Track My Course</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary-gradient inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-6 text-sm font-semibold"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Registration</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
