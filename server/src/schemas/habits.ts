import { z } from 'zod';
import { isDateString } from '../lib/dates';
import { CATEGORY_IDS } from '../lib/habits';

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const categorySchema = z.enum(CATEGORY_IDS);

const daysOfWeekSchema = z
  .array(z.number().int().min(0).max(6))
  .min(1, 'Выберите хотя бы один день')
  .max(7)
  .refine((days) => new Set(days).size === days.length, {
    message: 'Дни недели не должны повторяться',
  })
  .transform((days) => [...new Set(days)].sort((left, right) => left - right));

export const dateStringSchema = z
  .string()
  .refine(isDateString, { message: 'Дата должна быть в формате YYYY-MM-DD' });

export const idSchema = z.coerce.number().int().positive();

export const habitFieldsSchema = z.object({
  title: z.string().trim().min(1, 'Название не должно быть пустым').max(100),
  category: categorySchema,
  daysOfWeek: daysOfWeekSchema,
  reminderEnabled: z.boolean(),
  reminderTime: z
    .string()
    .regex(timePattern, 'Время должно быть в формате HH:MM')
    .nullable()
    .optional(),
});

export const createHabitSchema = habitFieldsSchema.extend({
  reminderEnabled: z.boolean().default(false),
});
export const updateHabitSchema = habitFieldsSchema.partial();

const categoryQuerySchema = z.preprocess((value) => {
  if (value === undefined) {
    return undefined;
  }

  const values = (Array.isArray(value) ? value : [value])
    .flatMap((item) => String(item).split(','))
    .map((item) => item.trim())
    .filter(Boolean);

  return values.length > 0 ? values : undefined;
}, z.array(categorySchema).optional());

export const listHabitsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(5),
  search: z.string().trim().max(100).optional(),
  category: categoryQuerySchema,
  status: z.enum(['active', 'archived', 'all']).default('active'),
  sort: z
    .enum([
      'createdAt_desc',
      'createdAt_asc',
      'streak_desc',
      'streak_asc',
      'title_asc',
      'title_desc',
    ])
    .default('createdAt_desc'),
});

export const logRangeQuerySchema = z
  .object({
    from: dateStringSchema.optional(),
    to: dateStringSchema.optional(),
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    message: 'from не может быть больше to',
    path: ['from'],
  });

export const upsertLogSchema = z.object({
  status: z.enum(['done', 'skipped']).default('done'),
});

export const createNoteSchema = z.object({
  text: z.string().trim().min(1, 'Заметка не должна быть пустой').max(1000),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
export type ListHabitsQuery = z.infer<typeof listHabitsQuerySchema>;
export type LogRangeQuery = z.infer<typeof logRangeQuerySchema>;
export type UpsertLogInput = z.infer<typeof upsertLogSchema>;
