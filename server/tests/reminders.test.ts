import assert from 'node:assert/strict';
import test from 'node:test';
import type { Habit } from '@prisma/client';

import { isQuietTime, selectDueHabits } from '../src/lib/reminders';

function habit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 1,
    userId: 1,
    title: 'Habit',
    category: 'health',
    daysOfWeek: JSON.stringify([0, 1, 2, 3, 4, 5, 6]),
    reminderEnabled: true,
    reminderTime: '09:00',
    isArchived: false,
    archivedAt: null,
    createdAt: new Date('2026-11-01T00:00:00Z'),
    updatedAt: new Date('2026-11-01T00:00:00Z'),
    ...overrides,
  };
}

test('quiet hours handle normal and overnight ranges', () => {
  assert.equal(isQuietTime('23:30', '23:00', '07:00'), true);
  assert.equal(isQuietTime('06:30', '23:00', '07:00'), true);
  assert.equal(isQuietTime('12:00', '23:00', '07:00'), false);
  assert.equal(isQuietTime('12:00', '09:00', '18:00'), true);
  assert.equal(isQuietTime('18:00', '09:00', '18:00'), false);
  assert.equal(isQuietTime('12:00', '10:00', '10:00'), false);
});

test('due habits require time, enabled reminder and scheduled weekday', () => {
  const monday = '2026-11-16';
  const due = selectDueHabits(
    [
      habit({ id: 1, reminderTime: '09:00' }),
      habit({ id: 2, reminderTime: '10:00' }),
      habit({ id: 3, daysOfWeek: JSON.stringify([1]) }),
      habit({ id: 4, reminderEnabled: false }),
      habit({ id: 5, isArchived: true }),
    ],
    '09:00',
    monday,
  );

  assert.deepEqual(
    due.map((item) => item.id),
    [1],
  );
});
