import { useState, type ReactNode, type RefObject } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

interface BaseProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  icon: ReactNode;
  required?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  helper?: ReactNode;
}

interface InputProps extends BaseProps {
  type?: 'text' | 'email' | 'tel' | 'date' | 'password';
  autoComplete?: string;
  maxLength?: number;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function FloatingTextInput({
  id,
  label,
  value,
  error,
  icon,
  required,
  type = 'text',
  autoComplete,
  maxLength,
  inputMode,
  inputRef,
  onChange,
  onBlur,
  helper,
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const isDate = type === 'date';
  const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const floated = focused || Boolean(value) || isDate;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col">
      <div className="relative">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
            error
              ? 'text-rose-500'
              : focused
              ? 'text-indigo-600'
              : 'text-slate-400'
          }`}
        >
          {icon}
        </span>

        <input
          ref={inputRef}
          id={id}
          name={id}
          type={actualType}
          value={value}
          required={required}
          autoComplete={autoComplete}
          maxLength={maxLength}
          inputMode={inputMode}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          placeholder=" "
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          onChange={(e) => onChange(e.target.value)}
          className={`peer h-[56px] w-full rounded-xl border bg-white/88 pl-11 ${
            isPassword ? 'pr-11' : 'pr-4'
          } pb-1.5 pt-5 text-[15px] text-slate-900 shadow-sm shadow-indigo-950/[0.02] transition-all duration-150 focus:bg-white focus:outline-none focus:ring-4 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/12'
              : 'border-indigo-950/12 hover:border-indigo-400/50 focus:border-indigo-600 focus:ring-indigo-600/12'
          }`}
        />

        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-11 origin-left transition-all duration-150 ${
            floated
              ? 'top-2 text-[11px] font-semibold tracking-wide'
              : 'top-1/2 -translate-y-1/2 text-[14px] font-medium'
          } ${
            error
              ? 'text-rose-600'
              : floated
              ? 'text-indigo-700'
              : 'text-slate-500'
          }`}
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {helper && <div className="mt-1.5">{helper}</div>}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

interface SelectProps extends BaseProps {
  options: readonly string[];
  selectRef?: RefObject<HTMLSelectElement | null>;
}

export function FloatingSelect({
  id,
  label,
  value,
  error,
  icon,
  required,
  options,
  selectRef,
  onChange,
  onBlur,
}: SelectProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || Boolean(value);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col">
      <div className="relative">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
            error
              ? 'text-rose-500'
              : focused
              ? 'text-indigo-600'
              : 'text-slate-400'
          }`}
        >
          {icon}
        </span>

        <select
          ref={selectRef}
          id={id}
          name={id}
          value={value}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          onChange={(e) => onChange(e.target.value)}
          className={`h-[56px] w-full cursor-pointer appearance-none rounded-xl border bg-white/88 pl-11 pr-9 pb-1.5 pt-5 text-[15px] text-slate-900 shadow-sm shadow-indigo-950/[0.02] transition-all duration-150 focus:bg-white focus:outline-none focus:ring-4 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/12'
              : 'border-indigo-950/12 hover:border-indigo-400/50 focus:border-indigo-600 focus:ring-indigo-600/12'
          }`}
        >
          <option value="" />
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-11 origin-left transition-all duration-150 ${
            floated
              ? 'top-2 text-[11px] font-semibold tracking-wide'
              : 'top-1/2 -translate-y-1/2 text-[14px] font-medium'
          } ${
            error
              ? 'text-rose-600'
              : floated
              ? 'text-indigo-700'
              : 'text-slate-500'
          }`}
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>

        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

interface TextareaProps extends BaseProps {
  rows?: number;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
}

export function FloatingTextarea({
  id,
  label,
  value,
  error,
  icon,
  required,
  rows = 2,
  textareaRef,
  onChange,
  onBlur,
}: TextareaProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || Boolean(value);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col">
      <div className="relative">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-3.5 top-4 transition-colors duration-150 ${
            error
              ? 'text-rose-500'
              : focused
              ? 'text-indigo-600'
              : 'text-slate-400'
          }`}
        >
          {icon}
        </span>

        <textarea
          ref={textareaRef}
          id={id}
          name={id}
          rows={rows}
          value={value}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          placeholder=" "
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full resize-none rounded-xl border bg-white/88 pl-11 pr-4 pb-2.5 pt-6 text-[15px] leading-relaxed text-slate-900 shadow-sm shadow-indigo-950/[0.02] transition-all duration-150 focus:bg-white focus:outline-none focus:ring-4 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/12'
              : 'border-indigo-950/12 hover:border-indigo-400/50 focus:border-indigo-600 focus:ring-indigo-600/12'
          }`}
        />

        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-11 origin-left transition-all duration-150 ${
            floated
              ? 'top-2 text-[11px] font-semibold tracking-wide'
              : 'top-4 text-[14px] font-medium'
          } ${
            error
              ? 'text-rose-600'
              : floated
              ? 'text-indigo-700'
              : 'text-slate-500'
          }`}
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
