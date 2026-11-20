import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { dateInTimeZone, isDateString, todayInTimeZone } from '../lib/dates';
import {
  isScheduledOn,
  parseDaysOfWeek,
  serializeDaysOfWeek,
  type HabitWithLogs,
} from '../lib/habits';
import { toPublicHabit, toPublicHabitLog } from '../lib/habit-serializers';
import { AppError } from '../lib/errors';
import type {
  CreateHabitInput,
  ListHabitsQuery,
  LogRangeQuery,
  UpdateHabitInput,
  UpsertLogInput,
} from '../schemas/habits';

type UserContext = {
  id: number;
  timezone: string;
};

export async function getOwnedHabit(habitId: number, userId: number): Promise<HabitWithLogs> {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    include: { logs: true },
  });

  if (!habit) {
    throw new AppError(404, 'NOT_FOUND', 'Привычка не найдена');
  }

  return habit;
}

function unprocessable(message: string, fields?: Record<string, string[]>): never {
  throw new AppError(422, 'UNPROCESSABLE', message, fields);
}

function getToday(user: UserContext): string {
  return todayInTimeZone(user.timezone);
}

function getCreatedDate(habit: HabitWithLogs, timeZone: string): string {
  return dateInTimeZone(habit.createdAt, timeZone);
}

function assertValidLogDate(habit: HabitWithLogs, date: string, timeZone: string, today: string) {
  const days = parseDaysOfWeek(habit.daysOfWeek);

  if (date < getCreatedDate(habit, timeZone)) {
    unprocessable('Нельзя отметить день до создания привычки');
  }

  if (date > today) {
    unprocessable('Нельзя отметить будущую дату');
  }

  if (!isScheduledOn(days, date)) {
    unprocessable('Привычка не запланирована на этот день');
  }
}

function validateReminder(
  daysOfWeek: number[],
  reminderEnabled: boolean,
  reminderTime: string | null | undefined,
) {
  if (reminderEnabled && !reminderTime) {
    unprocessable('Укажите время напоминания', {
      reminderTime: ['Время обязательно при включённом напоминании'],
    });
  }

  if (daysOfWeek.length === 0) {
    unprocessable('Выберите хотя бы один день недели', {
      daysOfWeek: ['Нужен минимум один день'],
    });
  }
}

export async function listHabits(user: UserContext, query: ListHabitsQuery) {
  const habits = await prisma.habit.findMany({
    where: { userId: user.id },
    include: { logs: true },
  });
  const today = getToday(user);
  const search = query.search?.toLocaleLowerCase('ru');

  const filtered = habits
    .map((habit) => toPublicHabit(habit, user.timezone))
    .filter((habit) => {
      if (query.status === 'active' && habit.isArchived) return false;
      if (query.status === 'archived' && !habit.isArchived) return false;
      if (query.category && !query.category.some((category) => category === habit.category)) {
        return false;
      }
      if (search && !habit.title.toLocaleLowerCase('ru').includes(search)) return false;
      return true;
    })
    .sort((left, right) => {
      switch (query.sort) {
        case 'streak_asc':
          return left.streak - right.streak || right.id - left.id;
        case 'streak_desc':
          return right.streak - left.streak || right.id - left.id;
        case 'createdAt_asc':
          return left.createdAt.getTime() - right.createdAt.getTime() || left.id - right.id;
        case 'title_asc':
          return left.title.localeCompare(right.title, 'ru') || left.id - right.id;
        case 'title_desc':
          return right.title.localeCompare(left.title, 'ru') || right.id - left.id;
        case 'createdAt_desc':
        default:
          return right.createdAt.getTime() - left.createdAt.getTime() || right.id - left.id;
      }
    });

  const total = filtered.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);
  const start = (query.page - 1) * query.limit;
  const items = filtered.slice(start, start + query.limit);

  return {
    items,
    page: query.page,
    limit: query.limit,
    total,
    totalPages,
    today,
  };
}

export async function getHabit(user: UserContext, habitId: number) {
  const habit = await getOwnedHabit(habitId, user.id);
  return toPublicHabit(habit, user.timezone);
}

export async function createHabit(user: UserContext, input: CreateHabitInput) {
  validateReminder(input.daysOfWeek, input.reminderEnabled, input.reminderTime);

  const habit = await prisma.habit.create({
    data: {
      userId: user.id,
      title: input.title,
      category: input.category,
      daysOfWeek: serializeDaysOfWeek(input.daysOfWeek),
      reminderEnabled: input.reminderEnabled,
      reminderTime: input.reminderTime ?? null,
    },
    include: { logs: true },
  });

  return toPublicHabit(habit, user.timezone);
}

export async function updateHabit(user: UserContext, habitId: number, input: UpdateHabitInput) {
  const existing = await getOwnedHabit(habitId, user.id);
  const daysOfWeek = input.daysOfWeek ?? parseDaysOfWeek(existing.daysOfWeek);
  const reminderEnabled = input.reminderEnabled ?? existing.reminderEnabled;
  const reminderTime =
    input.reminderTime !== undefined ? input.reminderTime : existing.reminderTime;

  validateReminder(daysOfWeek, reminderEnabled, reminderTime);

  const data: Prisma.HabitUpdateInput = {};

  if (input.title !== undefined) data.title = input.title;
  if (input.category !== undefined) data.category = input.category;
  if (input.daysOfWeek !== undefined) data.daysOfWeek = serializeDaysOfWeek(input.daysOfWeek);
  if (input.reminderEnabled !== undefined) data.reminderEnabled = input.reminderEnabled;
  if (input.reminderTime !== undefined) data.reminderTime = input.reminderTime;

  if (Object.keys(data).length === 0) {
    return toPublicHabit(existing, user.timezone);
  }

  const habit = await prisma.habit.update({
    where: { id: existing.id },
    data,
    include: { logs: true },
  });

  return toPublicHabit(habit, user.timezone);
}

export async function archiveHabit(user: UserContext, habitId: number, archived: boolean) {
  await getOwnedHabit(habitId, user.id);

  const habit = await prisma.habit.update({
    where: { id: habitId },
    data: {
      isArchived: archived,
      archivedAt: archived ? new Date() : null,
    },
    include: { logs: true },
  });

  return toPublicHabit(habit, user.timezone);
}

export async function deleteHabit(user: UserContext, habitId: number): Promise<void> {
  const habit = await getOwnedHabit(habitId, user.id);
  await prisma.habit.delete({ where: { id: habit.id } });
}

export async function getTodayHabits(user: UserContext) {
  const today = getToday(user);
  const habits = await prisma.habit.findMany({
    where: { userId: user.id, isArchived: false },
    include: { logs: true },
    orderBy: { createdAt: 'asc' },
  });

  const items = habits
    .filter((habit) => isScheduledOn(parseDaysOfWeek(habit.daysOfWeek), today))
    .map((habit) => {
      const publicHabit = toPublicHabit(habit, user.timezone);
      const log = habit.logs.find((item) => item.date === today);

      return {
        ...publicHabit,
        log: log ? toPublicHabitLog(log) : null,
      };
    });

  return { date: today, items };
}

export async function listLogs(user: UserContext, habitId: number, query: LogRangeQuery) {
  const habit = await getOwnedHabit(habitId, user.id);
  const where: Prisma.HabitLogWhereInput = { habitId: habit.id };

  if (query.from || query.to) {
    where.date = {
      ...(query.from ? { gte: query.from } : {}),
      ...(query.to ? { lte: query.to } : {}),
    };
  }

  const logs = await prisma.habitLog.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return logs.map(toPublicHabitLog);
}

export async function upsertLog(
  user: UserContext,
  habitId: number,
  date: string,
  input: UpsertLogInput,
) {
  const habit = await getOwnedHabit(habitId, user.id);
  const today = getToday(user);

  if (!isDateString(date)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Дата должна быть в формате YYYY-MM-DD');
  }

  assertValidLogDate(habit, date, user.timezone, today);

  const log = await prisma.habitLog.upsert({
    where: { habitId_date: { habitId: habit.id, date } },
    create: {
      habitId: habit.id,
      date,
      status: input.status,
      completedAt: input.status === 'done' ? new Date() : null,
    },
    update: {
      status: input.status,
      completedAt: input.status === 'done' ? new Date() : null,
    },
  });

  return toPublicHabitLog(log);
}

export async function deleteLog(user: UserContext, habitId: number, date: string): Promise<void> {
  const habit = await getOwnedHabit(habitId, user.id);

  if (!isDateString(date)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Дата должна быть в формате YYYY-MM-DD');
  }

  await prisma.habitLog.deleteMany({
    where: { habitId: habit.id, date },
  });
}

export async function listNotes(user: UserContext, habitId: number) {
  const habit = await getOwnedHabit(habitId, user.id);
  const notes = await prisma.note.findMany({
    where: { habitId: habit.id },
    orderBy: { createdAt: 'desc' },
  });

  return notes;
}

export async function createNote(user: UserContext, habitId: number, text: string) {
  const habit = await getOwnedHabit(habitId, user.id);
  return prisma.note.create({
    data: { habitId: habit.id, text },
  });
}

export async function deleteNote(user: UserContext, noteId: number): Promise<void> {
  const note = await prisma.note.findFirst({
    where: {
      id: noteId,
      habit: { userId: user.id },
    },
  });

  if (!note) {
    throw new AppError(404, 'NOT_FOUND', 'Заметка не найдена');
  }

  await prisma.note.delete({ where: { id: note.id } });
}
