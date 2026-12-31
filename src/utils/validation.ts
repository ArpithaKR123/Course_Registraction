export interface RegistrationFormInput {
  fullName: string;
  dob: string;
  gender: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  qualification: string;
  course: string;
  password: string;
  confirmPassword: string;
  photoDataUrl: string;
  photoName: string;
}

export type ValidationErrors = Partial<Record<keyof RegistrationFormInput, string>>;

export interface RegistrationRecord {
  registrationId: string;
  fullName: string;
  dob: string;
  gender: string;
  email: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  qualification: string;
  course: string;
  photoDataUrl: string;
  photoName: string;
  submittedAt: string;
  passwordProtected: true;
}

export interface PasswordStrength {
  score: number;
  label: 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export interface SectionProgress {
  completed: number;
  total: number;
  percent: number;
}

export const INITIAL_FORM_STATE: RegistrationFormInput = {
  fullName: '',
  dob: '',
  gender: '',
  email: '',
  mobile: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  qualification: '',
  course: '',
  password: '',
  confirmPassword: '',
  photoDataUrl: '',
  photoName: '',
};

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PIN_REGEX = /^\d{5,6}$/;
const REG_ID_REGEX = /^SRP-\d{4}-[A-F0-9]{6}$/;

export function isValidRegistrationId(id: string): boolean {
  return REG_ID_REGEX.test(id);
}

export function normalizeMobileDigits(mobile: string): string {
  return mobile.replace(/[^\d]/g, '');
}

export function areMobileNumbersEqual(a: string, b: string): boolean {
  const digitsA = normalizeMobileDigits(a);
  const digitsB = normalizeMobileDigits(b);
  if (!digitsA || !digitsB) return false;
  if (digitsA === digitsB) return true;
  if (digitsA.length >= 10 && digitsB.length >= 10) {
    return digitsA.slice(-10) === digitsB.slice(-10);
  }
  return false;
}

export function getPasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Empty', checks };
  }

  const passed = Object.values(checks).filter(Boolean).length;
  if (passed <= 2) return { score: 1, label: 'Weak', checks };
  if (passed === 3) return { score: 2, label: 'Fair', checks };
  if (passed === 4) return { score: 3, label: 'Good', checks };
  return { score: 4, label: 'Strong', checks };
}

export function validatePhotoDataUrl(dataUrl: string): string | null {
  if (!dataUrl) {
    return null;
  }

  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) {
    return 'Please upload a valid PNG, JPG, or WEBP image file.';
  }

  const mime = match[1];
  const base64 = match[2];

  // Estimate decoded byte size strictly
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;
  if (bytes <= 0) {
    return 'The uploaded image appears to be empty.';
  }
  if (bytes > MAX_PHOTO_BYTES) {
    return 'Profile photo must be 2 MB or smaller.';
  }

  // Verify magic signature prefixes in base64 to guard against renamed non-image files
  if (mime === 'image/png' && !base64.startsWith('iVBORw0KGgo')) {
    return 'The selected file is not a valid PNG image.';
  }
  if (mime === 'image/jpeg' && !base64.startsWith('/9j/')) {
    return 'The selected file is not a valid JPG image.';
  }
  if (mime === 'image/webp' && !base64.startsWith('UklGR')) {
    return 'The selected file is not a valid WEBP image.';
  }

  return null;
}

export function validateRegistration(
  input: RegistrationFormInput,
  options: { referenceDate?: Date; requirePhoto?: boolean } = {}
): ValidationErrors {
  const errors: ValidationErrors = {};
  const now = options.referenceDate ?? new Date();

  const fullName = input.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full name cannot exceed 100 characters.';
  } else if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(fullName)) {
    errors.fullName = 'Please use letters, spaces, hyphens, or apostrophes.';
  }

  if (!input.dob.trim()) {
    errors.dob = 'Please select your date of birth.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dob)) {
    errors.dob = 'Please enter a valid date of birth (YYYY-MM-DD).';
  } else {
    const [year, month, day] = input.dob.split('-').map(Number);
    const dobDate = new Date(year, month - 1, day);
    const isRealDate =
      dobDate.getFullYear() === year &&
      dobDate.getMonth() === month - 1 &&
      dobDate.getDate() === day;

    if (!isRealDate) {
      errors.dob = 'Please enter a valid calendar date.';
    } else if (dobDate > now) {
      errors.dob = 'Date of birth cannot be in the future.';
    } else {
      let age = now.getFullYear() - dobDate.getFullYear();
      const monthDiff = now.getMonth() - dobDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dobDate.getDate())) {
        age -= 1;
      }
      if (age < 13) {
        errors.dob = 'Applicants must be at least 13 years old.';
      } else if (age > 120) {
        errors.dob = 'Please check the birth year entered.';
      }
    }
  }

  if (!ALLOWED_GENDERS.has(input.gender)) {
    errors.gender = 'Please choose your gender.';
  }

  const email = input.email.trim();
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address (for example, name@domain.com).';
  }

  const mobileDigits = normalizeMobileDigits(input.mobile);
  if (!input.mobile.trim()) {
    errors.mobile = 'Please enter your mobile number.';
  } else if (!/^[+\d\s\-()]+$/.test(input.mobile.trim())) {
    errors.mobile = 'Mobile number may only include digits, spaces, hyphens, or a leading +.';
  } else if (mobileDigits.length < 10 || mobileDigits.length > 15) {
    errors.mobile = 'Please enter a valid 10 to 15 digit mobile number.';
  }

  const address = input.address.trim();
  if (!address) {
    errors.address = 'Please enter your street address.';
  } else if (address.length < 5) {
    errors.address = 'Please provide a complete street address (at least 5 characters).';
  } else if (address.length > 260) {
    errors.address = 'Address cannot exceed 260 characters.';
  }

  const city = input.city.trim();
  if (!city) {
    errors.city = 'Please enter your city.';
  } else if (city.length < 2 || city.length > 80) {
    errors.city = 'Please enter a valid city name.';
  }

  const state = input.state.trim();
  if (!state) {
    errors.state = 'Please enter your state or province.';
  } else if (state.length < 2 || state.length > 80) {
    errors.state = 'Please enter a valid state name.';
  }

  const pinCode = input.pinCode.trim();
  if (!pinCode) {
    errors.pinCode = 'Please enter your PIN / postal code.';
  } else if (!PIN_REGEX.test(pinCode)) {
    errors.pinCode = 'PIN code must be 5 or 6 digits.';
  }

  if (!input.qualification.trim()) {
    errors.qualification = 'Please select your educational qualification.';
  }

  if (!input.course.trim()) {
    errors.course = 'Please choose a course to apply for.';
  }

  const strength = getPasswordStrength(input.password);
  if (!input.password) {
    errors.password = 'Please create an account password.';
  } else if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!strength.checks.upper || !strength.checks.lower || !strength.checks.number) {
    errors.password = 'Include uppercase, lowercase letters, and at least one number.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match. Please re-enter carefully.';
  }

  if (options.requirePhoto && !input.photoDataUrl) {
    errors.photoDataUrl = 'Please upload a profile photo.';
  } else if (input.photoDataUrl) {
    const photoError = validatePhotoDataUrl(input.photoDataUrl);
    if (photoError) {
      errors.photoDataUrl = photoError;
    }
  }

  return errors;
}

export function calculateCompletionProgress(input: RegistrationFormInput): {
  overallPercent: number;
  completedFields: number;
  totalFields: number;
  personal: SectionProgress;
  contact: SectionProgress;
  academic: SectionProgress;
} {
  const personalFields = [
    input.fullName.trim().length >= 2,
    Boolean(input.dob.trim()),
    ALLOWED_GENDERS.has(input.gender),
    Boolean(input.photoDataUrl),
  ];

  const contactFields = [
    EMAIL_REGEX.test(input.email.trim()),
    normalizeMobileDigits(input.mobile).length >= 10,
    input.address.trim().length >= 5,
    input.city.trim().length >= 2,
    input.state.trim().length >= 2,
    PIN_REGEX.test(input.pinCode.trim()),
  ];

  const academicFields = [
    Boolean(input.qualification.trim()),
    Boolean(input.course.trim()),
    input.password.length >= 8 && /[A-Z]/.test(input.password) && /[a-z]/.test(input.password) && /\d/.test(input.password),
    Boolean(input.confirmPassword) && input.confirmPassword === input.password,
  ];

  const toProgress = (flags: boolean[]): SectionProgress => {
    const completed = flags.filter(Boolean).length;
    const total = flags.length;
    return { completed, total, percent: Math.round((completed / total) * 100) };
  };

  const completedFields =
    personalFields.filter(Boolean).length +
    contactFields.filter(Boolean).length +
    academicFields.filter(Boolean).length;
  const totalFields = personalFields.length + contactFields.length + academicFields.length;

  return {
    overallPercent: Math.round((completedFields / totalFields) * 100),
    completedFields,
    totalFields,
    personal: toProgress(personalFields),
    contact: toProgress(contactFields),
    academic: toProgress(academicFields),
  };
}

export function generateRegistrationId(date: Date, randomHex: string): string {
  const year = date.getFullYear();
  const suffix = randomHex.toUpperCase().replace(/[^A-F0-9]/g, '').slice(0, 6).padEnd(6, '0');
  return `SRP-${year}-${suffix}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatReadableDate(isoOrDate: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate);
  const parsed = dateOnly
    ? (() => {
        const [y, m, d] = isoOrDate.split('-').map(Number);
        return new Date(y, m - 1, d);
      })()
    : new Date(isoOrDate);

  if (Number.isNaN(parsed.getTime())) {
    return isoOrDate;
  }

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function buildPrintableReceiptHtml(record: RegistrationRecord): string {
  const safePhoto =
    record.photoDataUrl && validatePhotoDataUrl(record.photoDataUrl) === null
      ? `<img src="${escapeHtml(record.photoDataUrl)}" alt="Applicant Photo" style="width:92px;height:92px;border-radius:18px;object-fit:cover;border:3px solid #ffffff;box-shadow:0 8px 20px rgba(37,99,235,0.18);" />`
      : `<div style="width:92px;height:92px;border-radius:18px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;">${escapeHtml(
          record.fullName
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || 'SR'
        )}</div>`;

  const row = (label: string, value: string) =>
    `<div style="padding:12px 0;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:16px;">
      <span style="color:#64748b;font-size:13px;font-weight:500;">${escapeHtml(label)}</span>
      <span style="color:#0f172a;font-size:14px;font-weight:600;text-align:right;max-width:65%;">${escapeHtml(value)}</span>
    </div>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Registration Confirmation — ${escapeHtml(record.registrationId)}</title>
</head>
<body style="margin:0;padding:36px 20px;background:#f4f7ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <div style="max-width:720px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 16px 40px -16px rgba(30,58,138,0.16);">
    <div style="padding:28px 32px;background:linear-gradient(135deg,#1d4ed8 0%,#4f46e5 55%,#7c3aed 100%);color:#ffffff;">
      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.88;margin-bottom:6px;">Smart Registration Portal</div>
      <h1 style="margin:0;font-size:24px;font-weight:700;">Registration Completed Successfully!</h1>
      <p style="margin:8px 0 0;font-size:14px;opacity:0.92;">Official Application Confirmation &amp; Summary Receipt</p>
    </div>
    <div style="padding:28px 32px;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;padding-bottom:24px;border-bottom:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;gap:18px;">
          ${safePhoto}
          <div>
            <div style="font-size:20px;font-weight:700;color:#0f172a;">${escapeHtml(record.fullName)}</div>
            <div style="margin-top:4px;font-size:14px;color:#475569;">${escapeHtml(record.course)}</div>
            <div style="margin-top:6px;font-size:13px;color:#4f46e5;font-family:monospace;font-weight:600;">ID: ${escapeHtml(record.registrationId)}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:12px;color:#64748b;">Submitted On</div>
          <div style="font-size:14px;font-weight:600;color:#0f172a;margin-top:2px;">${escapeHtml(formatReadableDate(record.submittedAt))}</div>
        </div>
      </div>
      <div style="margin-top:16px;">
        ${row('Full Name', record.fullName)}
        ${row('Date of Birth', formatReadableDate(record.dob))}
        ${row('Gender', record.gender)}
        ${row('Email Address', record.email)}
        ${row('Mobile Number', record.mobile)}
        ${row('Street Address', record.address)}
        ${row('City & State', `${record.city}, ${record.state}`)}
        ${row('PIN Code', record.pinCode)}
        ${row('Educational Qualification', record.qualification)}
        ${row('Selected Course', record.course)}
        ${row('Account Security', 'Password encrypted and stored securely')}
      </div>
      <p style="margin:24px 0 0;font-size:12px;color:#64748b;text-align:center;">
        Keep your Registration ID (${escapeHtml(record.registrationId)}) for future reference.
      </p>
    </div>
  </div>
</body>
</html>`;
}
