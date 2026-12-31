import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areMobileNumbersEqual,
  buildPrintableReceiptHtml,
  calculateCompletionProgress,
  escapeHtml,
  generateRegistrationId,
  getPasswordStrength,
  INITIAL_FORM_STATE,
  isValidRegistrationId,
  validatePhotoDataUrl,
  validateRegistration,
  type RegistrationFormInput,
} from './validation';

const VALID_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function makeValidInput(): RegistrationFormInput {
  return {
    fullName: 'Ananya Sharma',
    dob: '2001-05-14',
    gender: 'Female',
    email: 'ananya.sharma@example.com',
    mobile: '+91 98765 43210',
    address: '42 MG Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
    qualification: "Bachelor's Degree (B.Tech / B.Sc / B.A / B.Com)",
    course: 'Computer Science & Artificial Intelligence',
    password: 'StrongPassword#2026',
    confirmPassword: 'StrongPassword#2026',
    photoDataUrl: VALID_PNG_DATA_URL,
    photoName: 'avatar.png',
  };
}

test('validateRegistration passes for complete valid applicant data', () => {
  const errors = validateRegistration(makeValidInput(), {
    referenceDate: new Date('2026-12-30T12:00:00Z'),
  });
  assert.deepEqual(errors, {});
});

test('validateRegistration flags all required empty fields', () => {
  const errors = validateRegistration(INITIAL_FORM_STATE, {
    referenceDate: new Date('2026-12-30T12:00:00Z'),
  });
  assert.ok(errors.fullName);
  assert.ok(errors.dob);
  assert.ok(errors.gender);
  assert.ok(errors.email);
  assert.ok(errors.mobile);
  assert.ok(errors.address);
  assert.ok(errors.city);
  assert.ok(errors.state);
  assert.ok(errors.pinCode);
  assert.ok(errors.qualification);
  assert.ok(errors.course);
  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
});

test('validateRegistration rejects invalid email, mobile, pin, underage DOB, and mismatched password', () => {
  const input = makeValidInput();
  input.email = 'not-an-email';
  input.mobile = '12345';
  input.pinCode = 'AB12';
  input.dob = '2020-01-01';
  input.confirmPassword = 'DifferentPassword1';

  const errors = validateRegistration(input, {
    referenceDate: new Date('2026-12-30T12:00:00Z'),
  });

  assert.ok(errors.email);
  assert.ok(errors.mobile);
  assert.ok(errors.pinCode);
  assert.ok(errors.dob);
  assert.ok(errors.confirmPassword);
});

test('validatePhotoDataUrl validates mime header and PNG magic bytes', () => {
  assert.equal(validatePhotoDataUrl(VALID_PNG_DATA_URL), null);
  assert.equal(validatePhotoDataUrl(''), null);
  assert.ok(validatePhotoDataUrl('data:image/svg+xml;base64,PHN2Zz4='));
  assert.ok(validatePhotoDataUrl('data:image/png;base64,AAAA'));
});

test('getPasswordStrength scores password complexity accurately', () => {
  assert.equal(getPasswordStrength('').label, 'Empty');
  assert.equal(getPasswordStrength('abc').label, 'Weak');
  assert.equal(getPasswordStrength('Abcdef12').label, 'Good');
  assert.equal(getPasswordStrength('Abcdef12!').label, 'Strong');
});

test('calculateCompletionProgress returns 0% empty and 100% complete', () => {
  const empty = calculateCompletionProgress(INITIAL_FORM_STATE);
  assert.equal(empty.overallPercent, 0);
  assert.equal(empty.completedFields, 0);

  const full = calculateCompletionProgress(makeValidInput());
  assert.equal(full.overallPercent, 100);
  assert.equal(full.completedFields, full.totalFields);
});

test('generateRegistrationId matches expected SRP format', () => {
  const id = generateRegistrationId(new Date('2026-06-01T00:00:00Z'), 'a1b2c3d4');
  assert.equal(id, 'SRP-2026-A1B2C3');
  assert.equal(isValidRegistrationId(id), true);
  assert.equal(isValidRegistrationId('../etc/passwd'), false);
});

test('escapeHtml and buildPrintableReceiptHtml neutralize XSS characters', () => {
  assert.equal(escapeHtml('<script>"test\'&</script>'), '&lt;script&gt;&quot;test&#39;&amp;&lt;/script&gt;');

  const html = buildPrintableReceiptHtml({
    registrationId: 'SRP-2026-AB12CD',
    fullName: '<img src=x onerror=alert(1)>',
    dob: '2001-05-14',
    gender: 'Female',
    email: 'safe@example.com',
    mobile: '9876543210',
    address: '12 Main St',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pinCode: '600001',
    qualification: "Bachelor's Degree",
    course: 'Full-Stack Web Engineering',
    photoDataUrl: VALID_PNG_DATA_URL,
    photoName: 'me.png',
    submittedAt: '2026-12-30T10:00:00Z',
    passwordProtected: true,
  });

  assert.equal(html.includes('<img src=x'), false);
  assert.equal(html.includes('&lt;img src=x onerror=alert(1)&gt;'), true);
  assert.equal(html.includes('Registration Completed Successfully!'), true);
});

test('areMobileNumbersEqual matches formatted and country-code mobile variants', () => {
  assert.equal(areMobileNumbersEqual('+91 98765 43210', '9876543210'), true);
  assert.equal(areMobileNumbersEqual('098765-43210', '+91-9876543210'), true);
  assert.equal(areMobileNumbersEqual('+91 98765 43210', '9876543211'), false);
  assert.equal(areMobileNumbersEqual('', '9876543210'), false);
});
