import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Copy,
  FileText,
  Loader2,
  LogIn,
  Printer,
  Save,
  Search,
} from 'lucide-react';
import { findCourseByTitle } from '../utils/courses';
import {
  formatReadableDate,
  isValidRegistrationId,
  type RegistrationRecord,
} from '../utils/validation';
import type { CourseTrackingRecord, TrackingSummary } from '../utils/tracking';
import CourseInfoCard from './CourseInfoCard';
import SignInPanel from './SignInPanel';

export interface RecentRegistrationRef {
  registrationId: string;
  fullName: string;
  course: string;
}

interface CourseTrackerPageProps {
  registrationId?: string;
  activeUser: RegistrationRecord | null;
  recentRegistrations: RecentRegistrationRef[];
  onSignedIn: (record: RegistrationRecord) => void;
  onNavigate: (path: string) => void;
}

interface TrackingPayload {
  registration: RegistrationRecord;
  tracking: CourseTrackingRecord;
  summary: TrackingSummary;
}

const STAGE_STEPS = [
  { key: 'submitted', label: 'Application Submitted' },
  { key: 'verified', label: 'Seat Verified' },
  { key: 'active', label: 'Course Modules' },
  { key: 'completed', label: 'Certificate Ready' },
] as const;

export default function CourseTrackerPage({
  registrationId,
  activeUser,
  recentRegistrations,
  onSignedIn,
  onNavigate,
}: CourseTrackerPageProps) {
  const [lookupInput, setLookupInput] = useState(registrationId ?? '');
  const [lookupMode, setLookupMode] = useState<'signin' | 'id'>('signin');
  const [data, setData] = useState<TrackingPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(registrationId));
  const [error, setError] = useState('');
  const [savingModuleId, setSavingModuleId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLookupInput(registrationId ?? '');
    if (!registrationId) {
      setData(null);
      setLoading(false);
      setError('');
      return;
    }

    const normalized = registrationId.toUpperCase().trim();
    if (!isValidRegistrationId(normalized)) {
      setData(null);
      setLoading(false);
      setError('Please enter a valid Registration ID (for example, SRP-2026-A1B2C3).');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/registrations/${encodeURIComponent(normalized)}/tracking`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || 'Registration record not found.');
        return json as TrackingPayload;
      })
      .then((payload) => {
        if (!cancelled) {
          setData(payload);
          setNotesDraft(payload.tracking.notes);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setData(null);
          setError(err.message || 'Could not load course tracking.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [registrationId]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 2800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setError('Enter your Registration ID to view course progress.');
      return;
    }
    onNavigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  const handleToggleModule = async (moduleId: string) => {
    if (!data) return;
    const currentSet = new Set(data.tracking.completedModuleIds);
    if (currentSet.has(moduleId)) {
      currentSet.delete(moduleId);
    } else {
      currentSet.add(moduleId);
    }
    const nextIds = Array.from(currentSet);

    setSavingModuleId(moduleId);
    setError('');
    try {
      const res = await fetch(
        `/api/registrations/${encodeURIComponent(data.registration.registrationId)}/tracking`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completedModuleIds: nextIds }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Could not update progress.');
      setData(json as TrackingPayload);
      setFeedback(
        json.summary.percent === 100
          ? 'All modules completed! Your certificate status is unlocked.'
          : 'Course progress updated.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save progress.');
    } finally {
      setSavingModuleId(null);
    }
  };

  const handleSaveNote = async () => {
    if (!data) return;
    setSavingNote(true);
    setError('');
    try {
      const res = await fetch(
        `/api/registrations/${encodeURIComponent(data.registration.registrationId)}/tracking`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes: notesDraft }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Could not save study note.');
      setData(json as TrackingPayload);
      setNotesDraft(json.tracking.notes);
      setFeedback('Study note saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleCopyId = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.registration.registrationId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Lookup view when no ID is selected
  if (!registrationId && !loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-12 sm:px-8">
        <div className="animate-fade-up text-center">
          <p className="text-sm font-semibold text-indigo-700">Post-Registration Dashboard</p>
          <h1 className="mt-2 text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold tracking-tight text-slate-950">
            Track Your Course Progress
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600">
            Enter your unique Registration ID to view enrollment milestones, complete modules,
            and keep personal study notes synced to your application.
          </p>
        </div>

        {activeUser && (
          <div className="glass-panel-strong animate-fade-up mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-indigo-700">
                Signed In · <span style={{ fontFamily: 'var(--font-mono)' }}>{activeUser.registrationId}</span>
              </p>
              <p className="mt-0.5 truncate text-base font-bold text-slate-950">{activeUser.fullName}</p>
              <p className="truncate text-xs text-slate-600">{activeUser.course}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(`/track/${encodeURIComponent(activeUser.registrationId)}`)}
              className="btn-primary-gradient inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-5 text-sm font-semibold"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Open My Course Progress</span>
            </button>
          </div>
        )}

        <div className="mt-7 flex justify-center">
          <div
            role="tablist"
            aria-label="Course tracker access method"
            className="inline-flex items-center gap-1 rounded-xl border border-indigo-950/10 bg-white/80 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={lookupMode === 'signin'}
              onClick={() => setLookupMode('signin')}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-all duration-150 ${
                lookupMode === 'signin'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-800'
              }`}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In with Email</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lookupMode === 'id'}
              onClick={() => setLookupMode('id')}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-all duration-150 ${
                lookupMode === 'id'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-800'
              }`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Track by ID</span>
            </button>
          </div>
        </div>

        {lookupMode === 'signin' ? (
          <div className="mt-6">
            <SignInPanel
              heading="Sign In to Track Your Course"
              subtitle="Enter your registered email address and password to open your saved registration data and module progress."
              onSignedIn={onSignedIn}
              onSwitchToRegister={() => onNavigate('/register')}
            />
          </div>
        ) : (
          <form onSubmit={handleLookupSubmit} className="glass-panel-strong animate-fade-up mt-6 rounded-3xl p-6 sm:p-8">
            <label htmlFor="trackLookupInput" className="block text-sm font-semibold text-slate-900">
              Registration ID
            </label>
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
              <input
                id="trackLookupInput"
                type="text"
                value={lookupInput}
                onChange={(e) => {
                  setLookupInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="SRP-2026-A1B2C3"
                className="h-12 flex-1 rounded-xl border border-indigo-950/15 bg-white px-4 text-sm font-medium uppercase tracking-wide text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/12"
                style={{ fontFamily: 'var(--font-mono)' }}
              />
              <button
                type="submit"
                className="btn-primary-gradient inline-flex h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Track Course</span>
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}
          </form>
        )}

        {recentRegistrations.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-semibold text-slate-700">Recent Registrations on This Device</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentRegistrations.map((item) => (
                <button
                  key={item.registrationId}
                  type="button"
                  onClick={() => onNavigate(`/track/${encodeURIComponent(item.registrationId)}`)}
                  className="glass-panel flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 text-left transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="min-w-0">
                    <p
                      className="text-xs font-semibold text-indigo-700 tabular-nums"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {item.registrationId}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                      {item.fullName}
                    </p>
                    <p className="truncate text-xs text-slate-500">{item.course}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
          >
            <span>Haven&apos;t registered yet? Start your application</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-5 py-24 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
        <p className="mt-4 text-sm font-medium text-slate-600">Loading your course progress...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="glass-panel-strong rounded-3xl p-8">
          <h1 className="text-2xl font-bold text-slate-950">Registration Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'We could not find an enrolled course matching that Registration ID.'}
          </p>
          <form onSubmit={handleLookupSubmit} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="retryLookup" className="sr-only">
              Registration ID
            </label>
            <input
              id="retryLookup"
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="SRP-2026-A1B2C3"
              className="h-11 flex-1 rounded-xl border border-indigo-950/15 bg-white px-4 text-sm uppercase text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/12"
              style={{ fontFamily: 'var(--font-mono)' }}
            />
            <button
              type="submit"
              className="btn-primary-gradient inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Lookup</span>
            </button>
          </form>
          <button
            type="button"
            onClick={() => onNavigate('/track')}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Course Lookup</span>
          </button>
        </div>
      </div>
    );
  }

  const { registration, tracking, summary } = data;
  const courseMeta = findCourseByTitle(registration.course);
  const completedSet = new Set(tracking.completedModuleIds);
  const initials =
    registration.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SR';

  const stageIndex =
    summary.stage === 'Course Completed'
      ? 3
      : summary.stage === 'In Progress'
      ? 2
      : 1;

  return (
    <div className="print-container mx-auto max-w-5xl px-5 pb-16 pt-10 sm:px-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/track')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Track Another ID</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate(`/confirmation/${encodeURIComponent(registration.registrationId)}`)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-950/12 bg-white/85 px-4 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirmation Card</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-white/85 px-4 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Progress</span>
          </button>
        </div>
      </div>

      {/* Overview Header Card */}
      <article className="glass-panel-strong print-card animate-fade-up overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {registration.photoDataUrl ? (
                <img
                  src={registration.photoDataUrl}
                  alt={registration.fullName}
                  className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold text-white backdrop-blur-sm">
                  {initials}
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-blue-100">
                  {courseMeta ? `${courseMeta.code} · ${courseMeta.level}` : 'Enrolled Course'}
                </p>
                <h1 className="mt-0.5 text-xl font-bold leading-snug sm:text-2xl">
                  {registration.course}
                </h1>
                <p className="mt-1 text-xs text-blue-100">
                  {registration.fullName}
                  <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{registration.registrationId}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyId}
              className="no-print inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{copied ? 'ID Copied' : 'Copy ID'}</span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Current Enrollment Status</p>
              <p className="mt-1 flex items-center gap-2 text-lg font-bold text-slate-950">
                {summary.stage === 'Course Completed' ? (
                  <Award className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
                )}
                <span>{summary.stage}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              {courseMeta && (
                <div>
                  <p className="text-xs text-slate-500">Course Fee</p>
                  <p className="font-bold text-slate-900">
                    {courseMeta.isFree ? 'Free' : courseMeta.feeLabel}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-500">Modules Done</p>
                <p className="font-bold text-slate-900 tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {summary.completedCount}/{summary.totalCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Estimated Remaining</p>
                <p className="font-bold text-slate-900 tabular-nums">
                  {summary.remainingWeeks} {summary.remainingWeeks === 1 ? 'week' : 'weeks'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Overall Progress</p>
                <p className="text-lg font-extrabold text-indigo-700 tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {summary.percent}%
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-indigo-950/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 transition-transform duration-300 ease-out"
              style={{
                width: '100%',
                transform: `scaleX(${summary.percent / 100})`,
                transformOrigin: 'left center',
              }}
            />
          </div>

          {/* Milestone timeline */}
          <ol className="mt-6 grid grid-cols-2 gap-4 border-t border-indigo-950/8 pt-6 sm:grid-cols-4">
            {STAGE_STEPS.map((step, index) => {
              const reached = index <= stageIndex;
              return (
                <li key={step.key} className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      reached
                        ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm'
                        : 'border border-indigo-950/15 bg-white text-slate-400'
                    }`}
                  >
                    {reached ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                  </span>
                  <span
                    className={`text-xs font-semibold leading-tight ${
                      reached ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </article>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-indigo-200 bg-white/90 px-4 py-2.5 text-center text-sm font-medium text-indigo-800 shadow-sm"
        >
          {feedback}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-sm font-medium text-rose-700">
          {error}
        </p>
      )}

      {/* Module checklist + Study notes */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="glass-panel rounded-2xl p-6 sm:p-7 lg:col-span-8" aria-labelledby="modules-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-950/8 pb-4">
            <div>
              <h2 id="modules-heading" className="text-lg font-bold text-slate-950">
                Course Modules
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Check off each module as you complete it to update your progress on the server.
              </p>
            </div>
            <span className="text-xs text-slate-500">
              Updated {formatReadableDate(tracking.lastUpdatedAt)}
            </span>
          </div>

          <ul className="mt-5 space-y-3.5">
            {summary.modules.map((mod) => {
              const done = completedSet.has(mod.id);
              const busy = savingModuleId === mod.id;
              return (
                <li
                  key={mod.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all duration-150 sm:flex-row sm:items-center ${
                    done
                      ? 'border-indigo-300/70 bg-indigo-50/55'
                      : 'border-indigo-950/8 bg-white/80 hover:border-indigo-300/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                        done
                          ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      0{mod.order}
                    </span>

                    <div>
                      <h3 className={`text-[15px] font-bold ${done ? 'text-indigo-950' : 'text-slate-900'}`}>
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{mod.summary}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{mod.weeks} weeks</span>
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span>Deliverable: {mod.deliverable}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    aria-pressed={done}
                    onClick={() => handleToggleModule(mod.id)}
                    className={`no-print inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-all duration-150 disabled:opacity-60 ${
                      done
                        ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700'
                        : 'border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : done ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{done ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-4">
          {summary.nextModule ? (
            <div className="glass-panel rounded-2xl p-6">
              <p className="text-xs font-semibold text-indigo-700">Up Next</p>
              <h2 className="mt-1.5 text-base font-bold text-slate-950">
                {summary.nextModule.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Focus deliverable: <strong className="font-semibold text-slate-900">{summary.nextModule.deliverable}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Estimated duration: {summary.nextModule.weeks} weeks
              </p>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-6">
              <Award className="h-7 w-7 text-indigo-600" aria-hidden="true" />
              <h2 className="mt-2.5 text-base font-bold text-slate-950">
                Course Completed!
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Every module for {registration.course} is marked complete. Print your progress
                summary or keep your confirmation card for records.
              </p>
            </div>
          )}

          {courseMeta && <CourseInfoCard course={courseMeta} compact />}

          <div className="glass-panel rounded-2xl p-6">
            <label htmlFor="studyNotes" className="block text-sm font-bold text-slate-950">
              Personal Study Notes
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Track weekly goals, deadlines, or questions (max 500 characters).
            </p>
            <textarea
              id="studyNotes"
              rows={5}
              maxLength={500}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write your study goals or module reminders..."
              className="mt-3 w-full resize-none rounded-xl border border-indigo-950/12 bg-white/90 p-3 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/12"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 tabular-nums">{notesDraft.length}/500</span>
              <button
                type="button"
                disabled={savingNote}
                onClick={handleSaveNote}
                className="no-print btn-primary-gradient inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold disabled:opacity-70"
              >
                {savingNote ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{savingNote ? 'Saving...' : 'Save Note'}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
