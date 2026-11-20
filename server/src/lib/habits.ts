import type { Habit, HabitLog } from '@prisma/client';
import { addDays, dateInTimeZone, eachDate, startOfWeek, weekdayIndex } from './dates';

export const CATEGORY_IDS = [
  'health',
  'sport',
  'learning',
  'mindfulness',
  'nutrition',
  'sleep',
  'other',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type HabitWithLogs = Habit & { logs: HabitLog[] };

export type WeekProgress = {
  done: number;
  planned: number;
  percent: number | null;
};

export type HabitMetrics = {
  streak: number;
  bestStreak: number;
  doneToday: boolean;
  weekProgress: WeekProgress;
  totalDone: number;
};

export function parseDaysOfWeek(value: string): number[] {
  try {
    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return [
      ...new Set(
        parsed.filter((day): day is number => Number.isInteger(day) && day >= 0 && day <= 6),
      ),
    ].sort((left, right) => left - right);
  } catch {
    return [];
  }
}

export function serializeDaysOfWeek(days: number[]): string {
  return JSON.stringify([...new Set(days)].sort((left, right) => left - right));
}

export function isScheduledOn(days: number[], date: string): boolean {
  return days.includes(weekdayIndex(date));
}

export function computeHabitMetrics(
  habit: HabitWithLogs,
  timeZone: string,
  today = dateInTimeZone(new Date(), timeZone),
): HabitMetrics {
  const days = parseDaysOfWeek(habit.daysOfWeek);
  const createdAt = dateInTimeZone(habit.createdAt, timeZone);
  const doneDates = new Set(
    habit.logs.filter((log) => log.status === 'done').map((log) => log.date),
  );
  const totalDone = doneDates.size;
  const doneToday = isScheduledOn(days, today) && doneDates.has(today);

  let cursor = today;
  if (isScheduledOn(days, today) && !doneDates.has(today)) {
    cursor = addDays(today, -1);
  }

  let streak = 0;
  while (cursor >= createdAt) {
    if (!isScheduledOn(days, cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }

    if (!doneDates.has(cursor)) {
      break;
    }

    streak += 1;
    cursor = addDays(cursor, -1);
  }

  let bestStreak = 0;
  let currentRun = 0;
  for (const date of eachDate(createdAt, today)) {
    if (!isScheduledOn(days, date)) {
      continue;
    }

    if (doneDates.has(date)) {
      currentRun += 1;
      bestStreak = Math.max(bestStreak, currentRun);
    } else {
      currentRun = 0;
    }
  }

  const weekStart = startOfWeek(today);
  let planned = 0;
  let done = 0;

  for (const date of eachDate(weekStart, today)) {
    if (date < createdAt || !isScheduledOn(days, date)) {
      continue;
    }

    planned += 1;
    if (doneDates.has(date)) {
      done += 1;
    }
  }

  return {
    streak,
    bestStreak,
    doneToday,
    weekProgress: {
      done,
      planned,
      percent: planned === 0 ? null : Math.round((done / planned) * 100),
    },
    totalDone,
  };
}
