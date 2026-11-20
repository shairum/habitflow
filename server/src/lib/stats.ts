import type { HabitLog } from '@prisma/client';
import { dateInTimeZone, eachDate } from './dates';
import { isScheduledOn, parseDaysOfWeek, type HabitWithLogs } from './habits';

export type AggregateBucket = {
  done: number;
  planned: number;
  percent: number | null;
};

export type RangeAggregate = {
  from: string;
  to: string;
  done: number;
  planned: number;
  percent: number | null;
  byCategory: Map<string, AggregateBucket>;
  byHabit: Map<number, AggregateBucket>;
  byDate: Map<string, AggregateBucket>;
};

function emptyBucket(): AggregateBucket {
  return { done: 0, planned: 0, percent: null };
}

function finalizeBucket(bucket: AggregateBucket): AggregateBucket {
  return {
    ...bucket,
    percent: bucket.planned === 0 ? null : Math.round((bucket.done / bucket.planned) * 100),
  };
}

function incrementBucket(bucket: AggregateBucket, done: boolean) {
  bucket.planned += 1;
  if (done) {
    bucket.done += 1;
  }
}

function doneDates(logs: HabitLog[]): Set<string> {
  return new Set(logs.filter((log) => log.status === 'done').map((log) => log.date));
}

export function aggregateRange(
  habits: HabitWithLogs[],
  timeZone: string,
  from: string,
  to: string,
): RangeAggregate {
  const byCategory = new Map<string, AggregateBucket>();
  const byHabit = new Map<number, AggregateBucket>();
  const byDate = new Map<string, AggregateBucket>();
  let done = 0;
  let planned = 0;

  if (from > to) {
    return { from, to, done, planned, percent: null, byCategory, byHabit, byDate };
  }

  for (const habit of habits) {
    const created = dateInTimeZone(habit.createdAt, timeZone);
    const start = from > created ? from : created;

    if (start > to) {
      continue;
    }

    const days = parseDaysOfWeek(habit.daysOfWeek);
    const completed = doneDates(habit.logs);
    const habitBucket = byHabit.get(habit.id) ?? emptyBucket();
    const categoryBucket = byCategory.get(habit.category) ?? emptyBucket();

    for (const date of eachDate(start, to)) {
      if (!isScheduledOn(days, date)) {
        continue;
      }

      const isDone = completed.has(date);
      const dateBucket = byDate.get(date) ?? emptyBucket();

      incrementBucket(habitBucket, isDone);
      incrementBucket(categoryBucket, isDone);
      incrementBucket(dateBucket, isDone);

      planned += 1;
      if (isDone) {
        done += 1;
      }

      byDate.set(date, dateBucket);
    }

    if (habitBucket.planned > 0) {
      byHabit.set(habit.id, habitBucket);
    }
    if (categoryBucket.planned > 0) {
      byCategory.set(habit.category, categoryBucket);
    }
  }

  for (const bucket of byCategory.values()) {
    Object.assign(bucket, finalizeBucket(bucket));
  }
  for (const bucket of byHabit.values()) {
    Object.assign(bucket, finalizeBucket(bucket));
  }
  for (const bucket of byDate.values()) {
    Object.assign(bucket, finalizeBucket(bucket));
  }

  return {
    from,
    to,
    done,
    planned,
    percent: planned === 0 ? null : Math.round((done / planned) * 100),
    byCategory,
    byHabit,
    byDate,
  };
}

export function averagePercent(points: Array<{ percent: number | null }>): number | null {
  const values = points
    .map((point) => point.percent)
    .filter((value): value is number => value !== null);

  if (values.length === 0) {
    return null;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function calculateDynamics(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null) {
    return null;
  }

  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }

  return Math.round(((current - previous) / previous) * 100);
}
