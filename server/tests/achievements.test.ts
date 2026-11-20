import assert from 'node:assert/strict';
import test from 'node:test';
import { ACHIEVEMENTS, type AchievementContext } from '../src/lib/achievements';

function context(overrides: Partial<AchievementContext> = {}): AchievementContext {
  return {
    today: '2026-11-20',
    timeZone: 'Europe/Moscow',
    habits: [],
    activeHabits: [],
    activeMetrics: new Map(),
    doneLogs: [],
    notes: [],
    habitsCount: 0,
    archivedCount: 0,
    doneCount: 0,
    notesCount: 0,
    maxStreak: 0,
    activeStreak7Count: 0,
    perfectDay: false,
    perfectWeek: false,
    categoryMaster: 0,
    noteWeekRun: 0,
    daysSinceCreated: 0,
    earlyBird: 0,
    nightOwl: 0,
    hasChat: false,
    reminderCount: 0,
    ...overrides,
  };
}

test('achievement catalog has 37 unique rules', () => {
  assert.equal(ACHIEVEMENTS.length, 37);
  assert.equal(new Set(ACHIEVEMENTS.map((item) => item.id)).size, 37);
});

test('achievement thresholds and progress use aggregate counters', () => {
  const byId = Object.fromEntries(ACHIEVEMENTS.map((item) => [item.id, item]));
  const base = context();
  const tenDone = context({ doneCount: 7, maxStreak: 3, notesCount: 2 });

  assert.equal(byId.streak_3.check(tenDone), true);
  assert.equal(byId.streak_7.check(tenDone), false);
  assert.deepEqual(byId.streak_7.progress(tenDone), { current: 3, target: 7 });
  assert.equal(byId.done_10.check({ ...base, doneCount: 10 }), true);
  assert.equal(byId.notes_10.check({ ...base, notesCount: 10 }), true);
  assert.equal(byId.first_habit.check({ ...base, habitsCount: 1 }), true);
});

test('perfect flags and streak-all rule respect their context', () => {
  const byId = Object.fromEntries(ACHIEVEMENTS.map((item) => [item.id, item]));
  const base = context({
    activeHabits: [],
    activeStreak7Count: 0,
    perfectDay: true,
    perfectWeek: false,
  });

  assert.equal(byId.perfect_day.check(base), true);
  assert.equal(byId.perfect_week.check(base), false);
  assert.deepEqual(byId.perfect_week.progress(base), { current: 0, target: 1 });
  assert.equal(byId.all_streaks_7.check(base), false);
});
