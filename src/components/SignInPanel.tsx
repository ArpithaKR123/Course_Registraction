import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Lock, LogIn, Mail } from 'lucide-react';
import { FloatingTextInput } from './FloatingInput';
import type { RegistrationRecord } from '../utils/validation';

interface SignInPanelProps {
  initialEmail?: string;
  heading?: string;
  subtitle?: string;
  onSignedIn: (record: RegistrationRecord) => void;
  onSwitchToRegister?: () => void;
}

export default function SignInPanel({
  initialEmail = '',
  heading = 'Sign In to Your Saved Application',
  subtitle = 'Use the email address and password from your registration to view your existing details and track your course — no need to register again.',
  onSignedIn,
  onSwitchToRegister,
}: SignInPanelProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your registered email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Invalid email address or password.');
        return;
      }

      onSignedIn(data.registration as RegistrationRecord);
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-panel-strong rounded-3xl p-6 sm:p-8">
      <h2 className="text-xl font-bold text-slate-950">{heading}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subtitle}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FloatingTextInput
          id="signInEmail"
          label="Registered Email Address"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          required
          icon={<Mail className="h-[18px] w-[18px]" />}
          onChange={(v) => {
            setEmail(v);
            if (error) setError('');
          }}
        />

        <FloatingTextInput
          id="signInPassword"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          required
          icon={<Lock className="h-[18px] w-[18px]" />}
          onChange={(v) => {
            setPassword(v);
            if (error) setError('');
          }}
        />

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          {onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="cursor-pointer text-left text-sm font-semibold text-indigo-700 hover:text-indigo-900"
            >
              Need to create a new registration?
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-gradient inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl px-7 text-sm font-semibold disabled:opacity-75"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In &amp; View Data</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
