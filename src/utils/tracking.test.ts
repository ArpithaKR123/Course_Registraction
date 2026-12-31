import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTrackingSummary,
  createInitialTracking,
  getCourseModules,
  sanitizeCompletedModuleIds,
} from './tracking';

test('getCourseModules returns structured curriculum for catalog courses', () => {
  const { courseId, modules } = getCourseModules('Computer Science & Artificial Intelligence');
  assert.equal(courseId, 'bsc-computer-science-ai');
  assert.equal(modules.length, 4);
  assert.equal(modules[0].order, 1);
});

test('sanitizeCompletedModuleIds filters out unknown or duplicate module IDs', () => {
  const sanitized = sanitizeCompletedModuleIds('Full-Stack Web Engineering', [
    'se-mod-1',
    'se-mod-1',
    'fake-module',
    42,
    'se-mod-3',
  ]);
  assert.deepEqual(sanitized, ['se-mod-1', 'se-mod-3']);
});

test('computeTrackingSummary calculates percentages, remaining weeks, stage, and next module', () => {
  const course = 'Full-Stack Web Engineering';
  const empty = computeTrackingSummary(course, []);
  assert.equal(empty.percent, 0);
  assert.equal(empty.stage, 'Seat Verified');
  assert.equal(empty.nextModule?.id, 'se-mod-1');
  assert.equal(empty.remainingWeeks, empty.totalWeeks);

  const partial = computeTrackingSummary(course, ['se-mod-1', 'se-mod-2']);
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.percent, 50);
  assert.equal(partial.stage, 'In Progress');
  assert.equal(partial.nextModule?.id, 'se-mod-3');
  assert.equal(partial.remainingWeeks, partial.totalWeeks - partial.completedWeeks);

  const full = computeTrackingSummary(course, ['se-mod-1', 'se-mod-2', 'se-mod-3', 'se-mod-4']);
  assert.equal(full.percent, 100);
  assert.equal(full.stage, 'Course Completed');
  assert.equal(full.remainingWeeks, 0);
  assert.equal(full.nextModule, null);
});

test('createInitialTracking starts empty with ISO timestamp', () => {
  const fixed = new Date('2026-12-30T10:00:00.000Z');
  const record = createInitialTracking(fixed);
  assert.deepEqual(record.completedModuleIds, []);
  assert.equal(record.notes, '');
  assert.equal(record.lastUpdatedAt, fixed.toISOString());
});
