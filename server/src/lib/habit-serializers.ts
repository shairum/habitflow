import type { HabitLog, Note } from '@prisma/client';
import { computeHabitMetrics, parseDaysOfWeek, type HabitWithLogs } from './habits';

export type PublicHabit = {
  id: number;
  title: string;
  category: string;
  daysOfWeek: number[];
  reminderEnabled: boolean;
  reminderTime: string | null;
  isArchived: boolean;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  streak: number;
  bestStreak: number;
  doneToday: boolean;
  weekProgress: {
    done: number;
    planned: number;
    percent: number | null;
  };
  totalDone: number;
};

export type PublicHabitLog = {
  id: number;
  habitId: number;
  date: string;
  status: string;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicNote = {
  id: number;
  habitId: number;
  text: string;
  createdAt: Date;
};

export function toPublicHabit(habit: HabitWithLogs, timeZone: string): PublicHabit {
  const metrics = computeHabitMetrics(habit, timeZone);

  return {
    id: habit.id,
    title: habit.title,
    category: habit.category,
    daysOfWeek: parseDaysOfWeek(habit.daysOfWeek),
    reminderEnabled: habit.reminderEnabled,
    reminderTime: habit.reminderTime,
    isArchived: habit.isArchived,
    archivedAt: habit.archivedAt,
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
    ...metrics,
  };
}

export function toPublicHabitLog(log: HabitLog): PublicHabitLog {
  return {
    id: log.id,
    habitId: log.habitId,
    date: log.date,
    status: log.status,
    completedAt: log.completedAt,
    createdAt: log.createdAt,
    updatedAt: log.updatedAt,
  };
}

export function toPublicNote(note: Note): PublicNote {
  return {
    id: note.id,
    habitId: note.habitId,
    text: note.text,
    createdAt: note.createdAt,
  };
}
