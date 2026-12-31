import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRegistrationPdf, pdfSafeText } from './pdf';
import { findCourseByTitle } from './courses';
import type { RegistrationRecord } from './validation';

const SAMPLE_RECORD: RegistrationRecord = {
  registrationId: 'SRP-2026-E7D946',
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
  photoDataUrl: '',
  photoName: '',
  submittedAt: '2026-12-30T10:00:00Z',
  passwordProtected: true,
};

test('pdfSafeText normalizes typography and strips unsupported glyphs', () => {
  assert.equal(pdfSafeText('CS-204 \u00B7 Fall \u2014 Track'), 'CS-204 | Fall - Track');
  assert.equal(pdfSafeText('It\u2019s \u201Cready\u201D\u2026'), 'It\'s "ready"...');
});

test('buildRegistrationPdf generates a valid PDF containing registration and course details', () => {
  const course = findCourseByTitle(SAMPLE_RECORD.course);
  const doc = buildRegistrationPdf(SAMPLE_RECORD, course);
  const output = doc.output('datauristring');

  assert.ok(output.startsWith('data:application/pdf;'));
  const raw = doc.output();
  assert.ok(raw.startsWith('%PDF-'));
  assert.ok(raw.length > 1000);
  assert.ok(raw.includes('SRP-2026-E7D946'));
  assert.ok(raw.includes('Ananya Sharma'));
  assert.ok(raw.includes('$1,250 / semester'));
});

test('buildRegistrationPdf supports free courses cleanly', () => {
  const freeRecord: RegistrationRecord = {
    ...SAMPLE_RECORD,
    registrationId: 'SRP-2026-FREE01',
    course: 'Full-Stack Web Engineering',
  };
  const course = findCourseByTitle(freeRecord.course);
  const doc = buildRegistrationPdf(freeRecord, course);
  const raw = doc.output();

  assert.ok(raw.startsWith('%PDF-'));
  assert.ok(raw.includes('Free \\(No tuition fee\\)'));
});
