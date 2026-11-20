import type { Habit, HabitLog, Note, User } from '@prisma/client';
import {
  addDays,
  dateInTimeZone,
  daysBetween,
  eachDate,
  startOfWeek,
  timeInTimeZone,
  todayInTimeZone,
} from './dates';
import { computeHabitMetrics, type HabitMetrics } from './habits';
import { aggregateRange } from './stats';

export type AchievementCategory = 'habits' | 'activity' | 'streaks' | 'notes' | 'profile';
export type AchievementRarity = 'common' | 'rare' | 'epic';

export type AchievementUser = User & {
  habits: Array<Habit & { logs: HabitLog[]; notes: Note[] }>;
};

export type AchievementProgress = {
  current: number;
  target: number;
};

export type AchievementContext = {
  today: string;
  timeZone: string;
  habits: AchievementUser['habits'];
  activeHabits: AchievementUser['habits'];
  activeMetrics: Map<number, HabitMetrics>;
  doneLogs: HabitLog[];
  notes: Note[];
  habitsCount: number;
  archivedCount: number;
  doneCount: number;
  notesCount: number;
  maxStreak: number;
  activeStreak7Count: number;
  perfectDay: boolean;
  perfectWeek: boolean;
  categoryMaster: number;
  noteWeekRun: number;
  daysSinceCreated: number;
  earlyBird: number;
  nightOwl: number;
  hasChat: boolean;
  reminderCount: number;
};

export type AchievementDefinition = {
  id: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  check: (context: AchievementContext) => boolean;
  progress: (context: AchievementContext) => AchievementProgress | undefined;
};

function capProgress(current: number, target: number): AchievementProgress {
  return { current: Math.min(current, target), target };
}

function threshold(
  id: string,
  category: AchievementCategory,
  rarity: AchievementRarity,
  current: (context: AchievementContext) => number,
  target: number,
): AchievementDefinition {
  return {
    id,
    category,
    rarity,
    check: (context) => current(context) >= target,
    progress: (context) => capProgress(current(context), target),
  };
}

function flag(
  id: string,
  category: AchievementCategory,
  rarity: AchievementRarity,
  value: (context: AchievementContext) => boolean,
  progress?: (context: AchievementContext) => AchievementProgress | undefined,
): AchievementDefinition {
  return {
    id,
    category,
    rarity,
    check: value,
    progress: (context) => (value(context) ? undefined : progress?.(context)),
  };
}

function countDistinctDoneByCategory(habits: AchievementUser['habits']): number {
  const categories = new Map<string, Set<number>>();

  for (const habit of habits) {
    if (!habit.logs.some((log) => log.status === 'done')) {
      continue;
    }

    const entries = categories.get(habit.category) ?? new Set<number>();
    entries.add(habit.id);
    categories.set(habit.category, entries);
  }

  return Math.max(0, ...[...categories.values()].map((entries) => entries.size));
}

function noteWeekRun(notes: Note[], timeZone: string): number {
  const dates = [...new Set(notes.map((note) => dateInTimeZone(note.createdAt, timeZone)))].sort();
  let best = 0;
  let run = 0;
  let previous: string | null = null;

  for (const date of dates) {
    run = previous !== null && date === addDays(previous, 1) ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }

  return best;
}

function hasPerfectDay(
  activeHabits: AchievementUser['habits'],
  timeZone: string,
  created: string,
  today: string,
): boolean {
  for (const date of eachDate(created, today)) {
    const aggregate = aggregateRange(activeHabits, timeZone, date, date);

    if (aggregate.planned > 0 && aggregate.done === aggregate.planned) {
      return true;
    }
  }

  return false;
}

function hasPerfectWeek(
  activeHabits: AchievementUser['habits'],
  timeZone: string,
  created: string,
  today: string,
): boolean {
  let start = startOfWeek(created);

  while (addDays(start, 6) <= today) {
    const end = addDays(start, 6);
    const aggregate = aggregateRange(activeHabits, timeZone, start, end);

    if (aggregate.planned > 0 && aggregate.done === aggregate.planned) {
      return true;
    }

    start = addDays(start, 7);
  }

  return false;
}

export function buildAchievementContext(user: AchievementUser): AchievementContext {
  const timeZone = user.timezone;
  const today = todayInTimeZone(timeZone);
  const activeHabits = user.habits.filter((habit) => !habit.isArchived);
  const activeMetrics = new Map(
    activeHabits.map((habit) => [habit.id, computeHabitMetrics(habit, timeZone, today)]),
  );
  const allMetrics = user.habits.map((habit) => computeHabitMetrics(habit, timeZone, today));
  const doneLogs = user.habits.flatMap((habit) =>
    habit.logs.filter((log) => log.status === 'done'),
  );
  const notes = user.habits.flatMap((habit) => habit.notes);
  const created = dateInTimeZone(user.createdAt, timeZone);
  const earliestActive = activeHabits
    .map((habit) => dateInTimeZone(habit.createdAt, timeZone))
    .sort()[0];
  let earlyBird = 0;
  let nightOwl = 0;

  for (const log of doneLogs) {
    if (!log.completedAt) {
      continue;
    }

    const time = timeInTimeZone(log.completedAt, timeZone);
    if (time < '09:00') {
      earlyBird += 1;
    }
    if (time > '22:00') {
      nightOwl += 1;
    }
  }

  return {
    today,
    timeZone,
    habits: user.habits,
    activeHabits,
    activeMetrics,
    doneLogs,
    notes,
    habitsCount: user.habits.length,
    archivedCount: user.habits.filter((habit) => habit.isArchived).length,
    doneCount: doneLogs.length,
    notesCount: notes.length,
    maxStreak: Math.max(0, ...allMetrics.map((metrics) => metrics.bestStreak)),
    activeStreak7Count: [...activeMetrics.values()].filter((metrics) => metrics.streak >= 7).length,
    perfectDay:
      earliestActive !== undefined && hasPerfectDay(activeHabits, timeZone, earliestActive, today),
    perfectWeek:
      earliestActive !== undefined && hasPerfectWeek(activeHabits, timeZone, earliestActive, today),
    categoryMaster: countDistinctDoneByCategory(user.habits),
    noteWeekRun: noteWeekRun(notes, timeZone),
    daysSinceCreated: Math.max(0, daysBetween(created, today)),
    earlyBird,
    nightOwl,
    hasChat: user.chatId !== null,
    reminderCount: user.habits.filter((habit) => habit.reminderEnabled).length,
  };
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  threshold('first_habit', 'habits', 'common', (context) => context.habitsCount, 1),
  threshold('first_check', 'activity', 'common', (context) => context.doneCount, 1),
  threshold('first_note', 'notes', 'common', (context) => context.notesCount, 1),
  threshold('first_week', 'profile', 'common', (context) => context.daysSinceCreated, 7),
  threshold('streak_3', 'streaks', 'common', (context) => context.maxStreak, 3),
  threshold('streak_7', 'streaks', 'common', (context) => context.maxStreak, 7),
  threshold('streak_14', 'streaks', 'rare', (context) => context.maxStreak, 14),
  threshold('streak_30', 'streaks', 'rare', (context) => context.maxStreak, 30),
  threshold('streak_60', 'streaks', 'epic', (context) => context.maxStreak, 60),
  threshold('streak_100', 'streaks', 'epic', (context) => context.maxStreak, 100),
  threshold('streak_365', 'streaks', 'epic', (context) => context.maxStreak, 365),
  {
    id: 'all_streaks_7',
    category: 'streaks',
    rarity: 'rare',
    check: (context) =>
      context.activeHabits.length > 0 && context.activeStreak7Count === context.activeHabits.length,
    progress: (context) =>
      context.activeHabits.length === 0
        ? undefined
        : capProgress(context.activeStreak7Count, context.activeHabits.length),
  },
  threshold('done_10', 'activity', 'common', (context) => context.doneCount, 10),
  threshold('done_50', 'activity', 'common', (context) => context.doneCount, 50),
  threshold('done_100', 'activity', 'rare', (context) => context.doneCount, 100),
  threshold('done_500', 'activity', 'epic', (context) => context.doneCount, 500),
  threshold('done_1000', 'activity', 'epic', (context) => context.doneCount, 1000),
  flag(
    'perfect_day',
    'activity',
    'rare',
    (context) => context.perfectDay,
    (context) => (context.perfectDay ? undefined : { current: 0, target: 1 }),
  ),
  flag(
    'perfect_week',
    'activity',
    'epic',
    (context) => context.perfectWeek,
    (context) => (context.perfectWeek ? undefined : { current: 0, target: 1 }),
  ),
  threshold('habits_3', 'habits', 'common', (context) => context.habitsCount, 3),
  threshold('habits_5', 'habits', 'common', (context) => context.habitsCount, 5),
  threshold('habits_10', 'habits', 'rare', (context) => context.habitsCount, 10),
  threshold('habits_20', 'habits', 'epic', (context) => context.habitsCount, 20),
  threshold('category_master', 'habits', 'rare', (context) => context.categoryMaster, 5),
  threshold('notes_10', 'notes', 'common', (context) => context.notesCount, 10),
  threshold('notes_50', 'notes', 'rare', (context) => context.notesCount, 50),
  threshold('notes_100', 'notes', 'epic', (context) => context.notesCount, 100),
  threshold('note_week', 'notes', 'rare', (context) => context.noteWeekRun, 7),
  threshold('month_1', 'profile', 'common', (context) => context.daysSinceCreated, 30),
  threshold('month_3', 'profile', 'rare', (context) => context.daysSinceCreated, 90),
  threshold('month_6', 'profile', 'rare', (context) => context.daysSinceCreated, 180),
  threshold('year_1', 'profile', 'epic', (context) => context.daysSinceCreated, 365),
  threshold('early_bird', 'activity', 'rare', (context) => context.earlyBird, 10),
  threshold('night_owl', 'activity', 'rare', (context) => context.nightOwl, 10),
  flag(
    'tg_connected',
    'profile',
    'common',
    (context) => context.hasChat,
    (context) => (context.hasChat ? undefined : { current: 0, target: 1 }),
  ),
  threshold('reminder_set', 'activity', 'common', (context) => context.reminderCount, 1),
  threshold('archive_clean', 'habits', 'common', (context) => context.archivedCount, 5),
];
