import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Eraser,
  FileText,
  GraduationCap,
  Hash,
  Home,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Send,
  User,
  UserPlus,
} from 'lucide-react';
import { COURSE_CATALOG, EDUCATIONAL_QUALIFICATIONS, findCourseByTitle, GENDER_OPTIONS } from '../utils/courses';
import {
  calculateCompletionProgress,
  getPasswordStrength,
  INITIAL_FORM_STATE,
  validateRegistration,
  type RegistrationFormInput,
  type RegistrationRecord,
  type ValidationErrors,
} from '../utils/validation';
import { FloatingSelect, FloatingTextInput, FloatingTextarea } from './FloatingInput';
import PhotoUpload from './PhotoUpload';
import ConfirmModal from './ConfirmModal';
import CourseInfoCard from './CourseInfoCard';
import SignInPanel from './SignInPanel';

interface RegistrationPageProps {
  preselectedCourseId?: string;
  activeUser: RegistrationRecord | null;
  onSuccess: (record: RegistrationRecord) => void;
  onSignedIn: (record: RegistrationRecord) => void;
  onSignOut: () => void;
  onNavigate: (path: string) => void;
}

const DRAFT_STORAGE_KEY = 'srp_registration_draft_v1';

const STRENGTH_COLOR: Record<string, string> = {
  Empty: 'bg-slate-200',
  Weak: 'bg-rose-500',
  Fair: 'bg-amber-500',
  Good: 'bg-blue-500',
  Strong: 'bg-indigo-600',
};

const FIELD_ORDER: (keyof RegistrationFormInput)[] = [
  'fullName',
  'dob',
  'gender',
  'photoDataUrl',
  'email',
  'mobile',
  'address',
  'city',
  'state',
  'pinCode',
  'qualification',
  'course',
  'password',
  'confirmPassword',
];

export default function RegistrationPage({
  preselectedCourseId,
  activeUser,
  onSuccess,
  onSignedIn,
  onSignOut,
  onNavigate,
}: RegistrationPageProps) {
  const courseTitles = useMemo(() => COURSE_CATALOG.map((c) => c.title), []);
  const preselectedCourse = preselectedCourseId ? findCourseByTitle(preselectedCourseId)?.title ?? '' : '';

  const [form, setForm] = useState<RegistrationFormInput>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<RegistrationFormInput>;
        return {
          ...INITIAL_FORM_STATE,
          fullName: parsed.fullName ?? '',
          dob: parsed.dob ?? '',
          gender: parsed.gender ?? '',
          email: parsed.email ?? '',
          mobile: parsed.mobile ?? '',
          address: parsed.address ?? '',
          city: parsed.city ?? '',
          state: parsed.state ?? '',
          pinCode: parsed.pinCode ?? '',
          qualification: parsed.qualification ?? '',
          course: preselectedCourse || parsed.course || '',
        };
      }
    } catch {
      // Ignore storage access errors
    }
    return {
      ...INITIAL_FORM_STATE,
      course: preselectedCourse,
    };
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof RegistrationFormInput, boolean>>>({});
  const [notice, setNotice] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [mode, setMode] = useState<'register' | 'signin'>('register');
  const [duplicateMessage, setDuplicateMessage] = useState('');
  const [duplicateEmail, setDuplicateEmail] = useState('');

  const fieldRefs = useRef<Partial<Record<keyof RegistrationFormInput, HTMLElement | null>>>({});

  // Save non-sensitive text draft locally (never persist passwords in localStorage!)
  useEffect(() => {
    try {
      const draft = {
        fullName: form.fullName,
        dob: form.dob,
        gender: form.gender,
        email: form.email,
        mobile: form.mobile,
        address: form.address,
        city: form.city,
        state: form.state,
        pinCode: form.pinCode,
        qualification: form.qualification,
        course: form.course,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [
    form.fullName,
    form.dob,
    form.gender,
    form.email,
    form.mobile,
    form.address,
    form.city,
    form.state,
    form.pinCode,
    form.qualification,
    form.course,
  ]);

  useEffect(() => {
    if (preselectedCourse) {
      setForm((prev) => ({ ...prev, course: preselectedCourse }));
    }
  }, [preselectedCourse]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const progress = useMemo(() => calculateCompletionProgress(form), [form]);
  const passwordStrength = useMemo(() => getPasswordStrength(form.password), [form.password]);
  const selectedCourse = useMemo(() => findCourseByTitle(form.course), [form.course]);

  const updateField = <K extends keyof RegistrationFormInput>(key: K, value: RegistrationFormInput[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (touched[key] || (key === 'password' && touched.confirmPassword)) {
        const nextErrors = validateRegistration(next);
        setErrors((prevErr) => ({
          ...prevErr,
          [key]: nextErrors[key],
          ...(key === 'password' && touched.confirmPassword ? { confirmPassword: nextErrors.confirmPassword } : {}),
        }));
      }
      return next;
    });
  };

  const handleBlur = (key: keyof RegistrationFormInput) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const nextErrors = validateRegistration(form);
    setErrors((prev) => ({ ...prev, [key]: nextErrors[key] }));
  };

  const focusFirstError = (nextErrors: ValidationErrors) => {
    const firstKey = FIELD_ORDER.find((key) => Boolean(nextErrors[key]));
    if (!firstKey) return;
    const el = fieldRefs.current[firstKey] ?? document.getElementById(firstKey);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof el.focus === 'function') {
        el.focus({ preventScroll: true });
      }
    }
  };

  const handleReset = () => {
    setForm({ ...INITIAL_FORM_STATE, course: preselectedCourse });
    setErrors({});
    setTouched({});
    setSubmitError('');
    setDuplicateMessage('');
    setNotice('Form reset to default values.');
  };

  const handleClearAll = () => {
    setForm(INITIAL_FORM_STATE);
    setErrors({});
    setTouched({});
    setSubmitError('');
    setDuplicateMessage('');
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setNotice('All fields and saved draft cleared.');
  };

  const handlePreviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const allTouched: Partial<Record<keyof RegistrationFormInput, boolean>> = {};
    for (const key of FIELD_ORDER) {
      allTouched[key] = true;
    }
    setTouched(allTouched);

    const validationErrors = validateRegistration(form, { requirePhoto: false });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setNotice('Please fix the highlighted fields before continuing.');
      focusFirstError(validationErrors);
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmedPost = async () => {
    setSubmitting(true);
    setSubmitError('');
    setDuplicateMessage('');

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409 && data?.code === 'DUPLICATE_REGISTRATION') {
          const msg =
            data?.error ||
            'An account with this email or mobile number already exists. Please sign in to view your saved data.';
          setDuplicateMessage(msg);
          setDuplicateEmail(form.email.trim());
          setConfirmOpen(false);
          if (data?.errors && typeof data.errors === 'object') {
            setErrors((prev) => ({ ...prev, ...(data.errors as ValidationErrors) }));
            focusFirstError(data.errors as ValidationErrors);
          }
          setSubmitError(msg);
          return;
        }
        if (data?.errors && typeof data.errors === 'object') {
          setErrors(data.errors as ValidationErrors);
          setConfirmOpen(false);
          focusFirstError(data.errors as ValidationErrors);
        }
        setSubmitError(data?.error || 'Submission failed. Please check your details and try again.');
        return;
      }

      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }

      setConfirmOpen(false);
      onSuccess(data.registration as RegistrationRecord);
    } catch {
      setSubmitError('Unable to reach the registration server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (activeUser) {
    const activeCourse = findCourseByTitle(activeUser.course);
    return (
      <div className="mx-auto max-w-3xl px-5 pb-14 pt-10 sm:px-8">
        <div className="animate-fade-up text-center">
          <p className="text-sm font-semibold text-indigo-700">Already Registered · Signed In</p>
          <h1 className="mt-2 text-[clamp(2rem,3.6vw,2.6rem)] font-extrabold tracking-tight text-slate-950">
            Your Saved Application
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
            You are signed in, so we display your existing profile below instead of asking you to
            register again.
          </p>
        </div>

        <article className="glass-panel-strong animate-fade-up mt-8 overflow-hidden rounded-3xl">
          <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 px-6 py-5 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-blue-100">Registration ID</p>
                <p
                  className="mt-0.5 text-lg font-bold tracking-wide tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {activeUser.registrationId}
                </p>
              </div>
              <p className="text-sm font-semibold text-blue-50">
                {activeCourse ? (activeCourse.isFree ? 'Free Course' : activeCourse.feeLabel) : 'Enrolled'}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">Full Name</dt>
                <dd className="mt-0.5 text-[15px] font-bold text-slate-950">{activeUser.fullName}</dd>
              </div>
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">Course</dt>
                <dd className="mt-0.5 text-[15px] font-bold text-indigo-700">{activeUser.course}</dd>
              </div>
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">Email Address</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">{activeUser.email}</dd>
              </div>
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">Mobile Number</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                  {activeUser.mobile}
                </dd>
              </div>
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">Course Fee</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {activeCourse ? (activeCourse.isFree ? 'Free (No tuition fee)' : activeCourse.feeLabel) : 'Check catalog'}
                </dd>
              </div>
              <div className="border-b border-indigo-950/6 pb-3">
                <dt className="text-xs font-medium text-slate-500">City &amp; State</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {activeUser.city}, {activeUser.state}
                </dd>
              </div>
            </dl>

            {activeCourse && (
              <div className="mt-6">
                <CourseInfoCard course={activeCourse} />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-950/12 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out &amp; Register Another Person</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(`/confirmation/${encodeURIComponent(activeUser.registrationId)}`)}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>View Confirmation Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`/track/${encodeURIComponent(activeUser.registrationId)}`)}
                  className="btn-primary-gradient inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-5 text-sm font-semibold"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Track My Course</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 pb-12 pt-10 sm:px-8">
      <div className="animate-fade-up text-center">
        <p className="text-sm font-semibold text-indigo-700">Applicant Intake · Step-by-Step</p>
        <h1 className="mt-2 text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold tracking-tight text-slate-950">
          Online Application &amp; Registration
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600">
          Complete all required fields marked with an asterisk (*). You will review a summary before
          your application is submitted.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="mt-6 flex justify-center">
        <div
          role="tablist"
          aria-label="Registration or sign in"
          className="inline-flex items-center gap-1 rounded-xl border border-indigo-950/10 bg-white/80 p-1 backdrop-blur-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => setMode('register')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-all duration-150 ${
              mode === 'register'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-800'
            }`}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>New Registration</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => setMode('signin')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-all duration-150 ${
              mode === 'signin'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-800'
            }`}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </button>
        </div>
      </div>

      {mode === 'signin' ? (
        <div className="mx-auto mt-6 max-w-xl">
          <SignInPanel
            initialEmail={duplicateEmail || form.email}
            onSignedIn={onSignedIn}
            onSwitchToRegister={() => setMode('register')}
          />
        </div>
      ) : (
        <>
      {duplicateMessage && (
        <div
          role="alert"
          className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/95 px-5 py-4 text-amber-950 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{duplicateMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setMode('signin')}
            className="btn-primary-gradient inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign In to View Saved Data</span>
          </button>
        </div>
      )}

      {/* Progress indicator */}
      <div className="glass-panel mt-6 rounded-2xl px-6 py-4" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-slate-900">Application Completion</span>
          <span
            className="text-sm font-semibold text-indigo-700 tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {progress.overallPercent}% ({progress.completedFields}/{progress.totalFields})
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-indigo-950/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 transition-transform duration-300 ease-out"
            style={{
              width: '100%',
              transform: `scaleX(${progress.overallPercent / 100})`,
              transformOrigin: 'left center',
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="whitespace-nowrap">
            Personal <strong className="font-semibold text-slate-900 tabular-nums">{progress.personal.completed}/{progress.personal.total}</strong>
          </span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            Contact <strong className="font-semibold text-slate-900 tabular-nums">{progress.contact.completed}/{progress.contact.total}</strong>
          </span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            Academic &amp; Security <strong className="font-semibold text-slate-900 tabular-nums">{progress.academic.completed}/{progress.academic.total}</strong>
          </span>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-indigo-200 bg-white/90 px-4 py-2.5 text-center text-sm font-medium text-indigo-800 shadow-sm"
        >
          {notice}
        </div>
      )}

      <form onSubmit={handlePreviewSubmit} noValidate className="mt-6 space-y-6">
        {/* Section 1 */}
        <section className="glass-panel rounded-2xl p-6 sm:p-8" aria-labelledby="sec-personal">
          <div className="mb-6 border-b border-indigo-950/8 pb-4">
            <h2 id="sec-personal" className="text-lg font-bold text-slate-950">
              01. Personal Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your legal name, date of birth, gender, and optional profile photo.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FloatingTextInput
              id="fullName"
              label="Full Name"
              value={form.fullName}
              error={errors.fullName}
              required
              autoComplete="name"
              icon={<User className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('fullName', v)}
              onBlur={() => handleBlur('fullName')}
            />

            <FloatingTextInput
              id="dob"
              label="Date of Birth"
              type="date"
              value={form.dob}
              error={errors.dob}
              required
              autoComplete="bday"
              icon={<Calendar className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('dob', v)}
              onBlur={() => handleBlur('dob')}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
            <fieldset>
              <legend className="mb-2 text-xs font-semibold tracking-wide text-slate-600">
                Gender <span className="text-rose-500">*</span>
              </legend>
              <div className="grid grid-cols-3 gap-2.5">
                {GENDER_OPTIONS.map((option) => {
                  const selected = form.gender === option;
                  return (
                    <label
                      key={option}
                      className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold transition-all duration-150 ${
                        selected
                          ? 'border-indigo-600 bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-600/20'
                          : errors.gender
                          ? 'border-rose-300 bg-white/80 text-slate-700 hover:border-rose-400'
                          : 'border-indigo-950/12 bg-white/80 text-slate-700 hover:border-indigo-400/60 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={option}
                        checked={selected}
                        onChange={() => {
                          setTouched((prev) => ({ ...prev, gender: true }));
                          updateField('gender', option);
                          setErrors((prev) => ({ ...prev, gender: undefined }));
                        }}
                        className="sr-only"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
              {errors.gender && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.gender}
                </p>
              )}
            </fieldset>

            <PhotoUpload
              photoDataUrl={form.photoDataUrl}
              photoName={form.photoName}
              error={errors.photoDataUrl}
              onChange={(dataUrl, fileName, photoError) => {
                setForm((prev) => ({ ...prev, photoDataUrl: dataUrl, photoName: fileName }));
                setErrors((prev) => ({ ...prev, photoDataUrl: photoError }));
              }}
            />
          </div>
        </section>

        {/* Section 2 */}
        <section className="glass-panel rounded-2xl p-6 sm:p-8" aria-labelledby="sec-contact">
          <div className="mb-6 border-b border-indigo-950/8 pb-4">
            <h2 id="sec-contact" className="text-lg font-bold text-slate-950">
              02. Contact &amp; Address Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Active email and mobile number for application updates and confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FloatingTextInput
              id="email"
              label="Email Address"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={form.email}
              error={errors.email}
              required
              icon={<Mail className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('email', v)}
              onBlur={() => handleBlur('email')}
            />

            <FloatingTextInput
              id="mobile"
              label="Mobile Number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.mobile}
              error={errors.mobile}
              required
              icon={<Phone className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('mobile', v)}
              onBlur={() => handleBlur('mobile')}
            />
          </div>

          <div className="mt-5">
            <FloatingTextarea
              id="address"
              label="Street Address"
              value={form.address}
              error={errors.address}
              required
              rows={2}
              icon={<Home className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('address', v)}
              onBlur={() => handleBlur('address')}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <FloatingTextInput
              id="city"
              label="City"
              autoComplete="address-level2"
              value={form.city}
              error={errors.city}
              required
              icon={<Building2 className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('city', v)}
              onBlur={() => handleBlur('city')}
            />

            <FloatingTextInput
              id="state"
              label="State"
              autoComplete="address-level1"
              value={form.state}
              error={errors.state}
              required
              icon={<MapPin className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('state', v)}
              onBlur={() => handleBlur('state')}
            />

            <FloatingTextInput
              id="pinCode"
              label="PIN Code"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              value={form.pinCode}
              error={errors.pinCode}
              required
              icon={<Hash className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('pinCode', v.replace(/\D/g, '').slice(0, 6))}
              onBlur={() => handleBlur('pinCode')}
            />
          </div>
        </section>

        {/* Section 3 */}
        <section className="glass-panel rounded-2xl p-6 sm:p-8" aria-labelledby="sec-academic">
          <div className="mb-6 border-b border-indigo-950/8 pb-4">
            <h2 id="sec-academic" className="text-lg font-bold text-slate-950">
              03. Academic Selection &amp; Account Security
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your background qualification, desired program, and secure portal password.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FloatingSelect
              id="qualification"
              label="Educational Qualification"
              value={form.qualification}
              error={errors.qualification}
              required
              options={EDUCATIONAL_QUALIFICATIONS}
              icon={<GraduationCap className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('qualification', v)}
              onBlur={() => handleBlur('qualification')}
            />

            <FloatingSelect
              id="course"
              label="Course Selection"
              value={form.course}
              error={errors.course}
              required
              options={courseTitles}
              icon={<BookOpen className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('course', v)}
              onBlur={() => handleBlur('course')}
            />
          </div>

          {selectedCourse && (
            <div className="mt-5">
              <CourseInfoCard course={selectedCourse} />
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <FloatingTextInput
              id="password"
              label="Password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              error={errors.password}
              required
              icon={<Lock className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('password', v)}
              onBlur={() => handleBlur('password')}
              helper={
                form.password ? (
                  <div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full transition-colors duration-200 ${
                            passwordStrength.score >= step
                              ? STRENGTH_COLOR[passwordStrength.label]
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Password strength: <strong className="font-semibold text-slate-900">{passwordStrength.label}</strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Use 8+ characters with uppercase, lowercase, and a number.
                  </p>
                )
              }
            />

            <FloatingTextInput
              id="confirmPassword"
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              error={errors.confirmPassword}
              required
              icon={<Lock className="h-[18px] w-[18px]" />}
              onChange={(v) => updateField('confirmPassword', v)}
              onBlur={() => handleBlur('confirmPassword')}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="glass-panel flex flex-col-reverse items-stretch justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-indigo-950/12 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:flex-initial"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Form</span>
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 sm:flex-initial"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>

          <button
            type="submit"
            className="btn-primary-gradient inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl px-8 text-[15px] font-semibold"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Preview &amp; Submit</span>
          </button>
        </div>
      </form>

      <ConfirmModal
        open={confirmOpen}
        submitting={submitting}
        form={form}
        submitError={submitError}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedPost}
      />
        </>
      )}
    </div>
  );
}
