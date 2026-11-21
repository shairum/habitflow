import { z } from 'zod';

export const HABIT_CATEGORIES = [
  'health',
  'sport',
  'learning',
  'mindfulness',
  'nutrition',
  'sleep',
  'other',
] as const;

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export const habitFormSchema = z
  .object({
    title: z.string().trim().min(1, 'title').max(100, 'title'),
    category: z.enum(HABIT_CATEGORIES),
    daysOfWeek: z
      .array(z.number().int().min(0).max(6))
      .min(1, 'days')
      .refine((days) => new Set(days).size === days.length, 'days'),
    reminderEnabled: z.boolean(),
    reminderTime: z.string().regex(timePattern, 'reminder').nullable().optional(),
  })
  .superRefine((value, context) => {
    if (value.reminderEnabled && !value.reminderTime) {
      context.addIssue({
        code: 'custom',
        message: 'reminder',
        path: ['reminderTime'],
      });
    }
  });

export type HabitFormValues = z.infer<typeof habitFormSchema>;
