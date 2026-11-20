import assert from 'node:assert/strict';
import test from 'node:test';
import { computeHabitMetrics, type HabitWithLogs } from '../src/lib/habits';

function habit(createdAt: string, days: number[], logDates: string[]): HabitWithLogs {
  return {
    id: 1,
    userId: 1,
    title: 'Test',
    category: 'health',
    daysOfWeek: JSON.stringify(days),
    reminderEnabled: false,
    reminderTime: null,
    isArchived: false,
    archivedAt: null,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
    logs: logDates.map((date, index) => ({
      id: index + 1,
      habitId: 1,
      date,
      status: 'done',
      completedAt: new Date(`${date}T10:00:00Z`),
      createdAt: new Date(`${date}T10:00:00Z`),
      updatedAt: new Date(`${date}T10:00:00Z`),
    })),
  };
}

test('streak counts only scheduled consecutive done days', () => {
  const result = computeHabitMetrics(
    habit(
      '2026-11-02T00:00:00+03:00',
      [0, 2, 4],
      ['2026-11-02', '2026-11-04', '2026-11-06', '2026-11-09', '2026-11-11', '2026-11-13'],
    ),
    'Europe/Moscow',
    '2026-11-13',
  );

  assert.equal(result.streak, 6);
  assert.equal(result.bestStreak, 6);
  assert.equal(result.doneToday, true);
  assert.deepEqual(result.weekProgress, { done: 3, planned: 3, percent: 100 });
});

test('today without a mark keeps the previous streak', () => {
  const result = computeHabitMetrics(
    habit(
      '2026-11-02T00:00:00+03:00',
      [0, 2, 4],
      ['2026-11-02', '2026-11-04', '2026-11-06', '2026-11-09', '2026-11-11'],
    ),
    'Europe/Moscow',
    '2026-11-13',
  );

  assert.equal(result.streak, 5);
  assert.equal(result.doneToday, false);
  assert.equal(result.weekProgress.percent, 67);
});

test('a missed scheduled day breaks the current streak', () => {
  const result = computeHabitMetrics(
    habit(
      '2026-11-02T00:00:00+03:00',
      [0, 2, 4],
      ['2026-11-02', '2026-11-04', '2026-11-06', '2026-11-09', '2026-11-13'],
    ),
    'Europe/Moscow',
    '2026-11-13',
  );

  assert.equal(result.streak, 1);
  assert.equal(result.bestStreak, 4);
});
