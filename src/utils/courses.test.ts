import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_CATALOG, isSafeExternalUrl, toMailtoHref, toTelHref } from './courses';

test('every course defines pricing (free or fee), valid contact info, and safe HTTPS video reference', () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  assert.ok(COURSE_CATALOG.some((c) => c.isFree && c.feeLabel === 'Free'));
  assert.ok(COURSE_CATALOG.some((c) => !c.isFree && c.feeLabel.includes('$')));

  for (const course of COURSE_CATALOG) {
    assert.ok(course.feeLabel.trim().length > 0, `Missing feeLabel for ${course.id}`);
    assert.equal(
      emailRegex.test(course.contactEmail),
      true,
      `Invalid contactEmail for ${course.id}: ${course.contactEmail}`
    );
    const digits = course.contactPhone.replace(/\D/g, '');
    assert.ok(
      digits.length >= 10 && digits.length <= 15,
      `Invalid contactPhone for ${course.id}: ${course.contactPhone}`
    );
    assert.equal(
      isSafeExternalUrl(course.video.url),
      true,
      `Unsafe video URL for ${course.id}: ${course.video.url}`
    );
    assert.ok(course.video.title.trim().length > 0);
  }
});

test('contact and external URL helpers block unsafe schemes and format cleanly', () => {
  assert.equal(isSafeExternalUrl('https://www.youtube.com/@cs50'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('http://example.com'), false);
  assert.equal(toTelHref('+1 (555) 204-8100'), 'tel:+15552048100');
  assert.equal(
    toMailtoHref('cs-admissions@smartportal.edu', 'Course Inquiry'),
    'mailto:cs-admissions@smartportal.edu?subject=Course%20Inquiry'
  );
});
