import type { Habit } from '@prisma/client';
import { isScheduledOn, parseDaysOfWeek } from './habits';

export function isQuietTime(time: string, start: string | null, end: string | null): boolean {
  if (!start || !end || start === end) {
    return false;
  }

  if (start < end) {
    return time >= start && time < end;
  }

  return time >= start || time < end;
}

export function selectDueHabits(habits: Habit[], time: string, today: string): Habit[] {
  return habits.filter(
    (habit) =>
      habit.reminderEnabled &&
      !habit.isArchived &&
      habit.reminderTime === time &&
      isScheduledOn(parseDaysOfWeek(habit.daysOfWeek), today),
  );
}
