import { prisma } from '../db/prisma';
import { todayInTimeZone } from '../lib/dates';
import {
  averagePercent,
  aggregateRange,
  calculateDynamics,
  type AggregateBucket,
} from '../lib/stats';
import {
  capRangeToDate,
  getPeriodRange,
  getPreviousPeriodRange,
  getSubperiods,
  isRangeEmpty,
  type StatsPeriod,
} from '../lib/periods';
import type { HabitWithLogs } from '../lib/habits';

type UserContext = {
  id: number;
  timezone: string;
};

async function getUserHabits(user: UserContext): Promise<HabitWithLogs[]> {
  return prisma.habit.findMany({
    where: { userId: user.id },
    include: { logs: true },
    orderBy: { createdAt: 'asc' },
  });
}

function activeHabits(habits: HabitWithLogs[]): HabitWithLogs[] {
  return habits.filter((habit) => !habit.isArchived);
}

function resolveDate(user: UserContext, date?: string): string {
  return date ?? todayInTimeZone(user.timezone);
}

export async function getKpi(user: UserContext) {
  const habits = await getUserHabits(user);
  const active = activeHabits(habits);
  const today = todayInTimeZone(user.timezone);
  const todayRange = { from: today, to: today };
  const todayAggregate = aggregateRange(active, user.timezone, todayRange.from, todayRange.to);
  const weekRange = getPeriodRange('week', today);
  const effectiveWeek = capRangeToDate(weekRange, today);
  const weekAggregate = aggregateRange(active, user.timezone, effectiveWeek.from, effectiveWeek.to);
  const previousWeek = getPreviousPeriodRange('week', today);
  const previousAggregate = aggregateRange(
    active,
    user.timezone,
    previousWeek.from,
    previousWeek.to,
  );

  return {
    today,
    totalHabits: habits.length,
    archivedHabits: habits.filter((habit) => habit.isArchived).length,
    activeHabits: active.length,
    doneToday: todayAggregate.done,
    remainingToday: Math.max(0, todayAggregate.planned - todayAggregate.done),
    todayProgress: {
      done: todayAggregate.done,
      planned: todayAggregate.planned,
      percent: todayAggregate.percent,
    },
    weekProgress: {
      from: effectiveWeek.from,
      to: effectiveWeek.to,
      done: weekAggregate.done,
      planned: weekAggregate.planned,
      percent: weekAggregate.percent,
    },
    weekDynamics: calculateDynamics(weekAggregate.percent, previousAggregate.percent),
  };
}

export async function getActivity(user: UserContext) {
  const habits = activeHabits(await getUserHabits(user));
  const today = todayInTimeZone(user.timezone);
  const week = getPeriodRange('week', today);
  const points = getSubperiods('week', today).map((subperiod) => {
    const effective = capRangeToDate(subperiod, today);
    const aggregate = isRangeEmpty(effective)
      ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
      : aggregateRange(habits, user.timezone, effective.from, effective.to);

    return {
      date: subperiod.from,
      label: subperiod.label,
      done: aggregate.done,
      planned: aggregate.planned,
      percent: aggregate.percent,
    };
  });

  return {
    from: week.from,
    to: week.to,
    average: averagePercent(points),
    points,
  };
}

export async function getOverview(user: UserContext, period: StatsPeriod, date?: string) {
  const habits = activeHabits(await getUserHabits(user));
  const today = todayInTimeZone(user.timezone);
  const selectedDate = resolveDate(user, date);
  const range = getPeriodRange(period, selectedDate);
  const effective = capRangeToDate(range, today);
  const current = isRangeEmpty(effective)
    ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
    : aggregateRange(habits, user.timezone, effective.from, effective.to);
  const previousRange = getPreviousPeriodRange(period, selectedDate);
  const previous = aggregateRange(habits, user.timezone, previousRange.from, previousRange.to);

  return {
    period,
    date: selectedDate,
    from: range.from,
    to: range.to,
    effectiveTo: effective.to,
    done: current.done,
    planned: current.planned,
    percent: current.percent,
    dynamics: calculateDynamics(current.percent, previous.percent),
    previous: {
      from: previousRange.from,
      to: previousRange.to,
      done: previous.done,
      planned: previous.planned,
      percent: previous.percent,
    },
  };
}

export async function getTimeline(user: UserContext, period: StatsPeriod, date?: string) {
  const habits = activeHabits(await getUserHabits(user));
  const today = todayInTimeZone(user.timezone);
  const selectedDate = resolveDate(user, date);
  const range = getPeriodRange(period, selectedDate);
  const points = getSubperiods(period, selectedDate).map((subperiod) => {
    const effective = capRangeToDate(subperiod, today);
    const aggregate = isRangeEmpty(effective)
      ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
      : aggregateRange(habits, user.timezone, effective.from, effective.to);

    return {
      label: subperiod.label,
      from: subperiod.from,
      to: subperiod.to,
      effectiveTo: effective.to,
      done: aggregate.done,
      planned: aggregate.planned,
      percent: aggregate.percent,
    };
  });
  const effective = capRangeToDate(range, today);
  const total = isRangeEmpty(effective)
    ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
    : aggregateRange(habits, user.timezone, effective.from, effective.to);

  return {
    period,
    date: selectedDate,
    from: range.from,
    to: range.to,
    effectiveTo: effective.to,
    average: total.percent,
    points,
  };
}

export async function getCategories(user: UserContext, period: StatsPeriod, date?: string) {
  const habits = activeHabits(await getUserHabits(user));
  const today = todayInTimeZone(user.timezone);
  const selectedDate = resolveDate(user, date);
  const range = getPeriodRange(period, selectedDate);
  const effective = capRangeToDate(range, today);
  const aggregate = isRangeEmpty(effective)
    ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
    : aggregateRange(habits, user.timezone, effective.from, effective.to);

  const items = [...aggregate.byCategory.entries()]
    .filter(([, bucket]) => bucket.planned > 0)
    .map(([category, bucket]) => ({
      category,
      planned: bucket.planned,
      done: bucket.done,
      percent: 0,
      progress: bucket.percent,
    }));

  if (aggregate.done > 0) {
    const raw = items.map((item) => (item.done / aggregate.done) * 100);
    const floors = raw.map((value) => Math.floor(value));
    let remainder = 100 - floors.reduce((sum, value) => sum + value, 0);
    const order = raw
      .map((value, index) => ({ index, fraction: value - floors[index] }))
      .sort((left, right) => right.fraction - left.fraction);

    for (const [index, item] of items.entries()) {
      item.percent = floors[index] ?? 0;
    }

    for (const entry of order) {
      if (remainder <= 0) {
        break;
      }
      items[entry.index].percent += 1;
      remainder -= 1;
    }
  }

  items.sort((left, right) => right.percent - left.percent || right.planned - left.planned);

  return {
    period,
    date: selectedDate,
    from: range.from,
    to: range.to,
    effectiveTo: effective.to,
    totalDone: aggregate.done,
    planned: aggregate.planned,
    items,
  };
}

export async function getTopHabits(
  user: UserContext,
  period: StatsPeriod,
  date?: string,
  limit = 5,
) {
  const habits = activeHabits(await getUserHabits(user));
  const today = todayInTimeZone(user.timezone);
  const selectedDate = resolveDate(user, date);
  const range = getPeriodRange(period, selectedDate);
  const effective = capRangeToDate(range, today);
  const aggregate = isRangeEmpty(effective)
    ? aggregateRange(habits, user.timezone, '9999-12-31', '0000-01-01')
    : aggregateRange(habits, user.timezone, effective.from, effective.to);

  const items = habits
    .map((habit) => {
      const bucket: AggregateBucket = aggregate.byHabit.get(habit.id) ?? {
        done: 0,
        planned: 0,
        percent: null,
      };
      return {
        id: habit.id,
        title: habit.title,
        category: habit.category,
        done: bucket.done,
        planned: bucket.planned,
        percent: bucket.percent,
      };
    })
    .filter((habit) => habit.planned > 0)
    .sort((left, right) => (right.percent ?? 0) - (left.percent ?? 0) || right.done - left.done)
    .slice(0, limit);

  return {
    period,
    date: selectedDate,
    from: range.from,
    to: range.to,
    effectiveTo: effective.to,
    items,
  };
}
