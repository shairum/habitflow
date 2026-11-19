import { z } from 'zod';

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const timezoneSchema = z.string().refine(
  (value) => {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value }).format();
      return true;
    } catch {
      return false;
    }
  },
  { message: 'Некорректный часовой пояс' },
);

const timeSchema = z.string().regex(timePattern, 'Время должно быть в формате HH:MM');

export const updateUserSchema = z
  .object({
    displayName: z.string().trim().min(1).max(50).optional(),
    timezone: timezoneSchema.optional(),
    language: z.enum(['ru', 'en']).optional(),
    notificationsEnabled: z.boolean().optional(),
    quietHoursStart: timeSchema.nullable().optional(),
    quietHoursEnd: timeSchema.nullable().optional(),
  })
  .superRefine((value, context) => {
    const hasStart = value.quietHoursStart !== undefined;
    const hasEnd = value.quietHoursEnd !== undefined;

    if (hasStart !== hasEnd) {
      context.addIssue({
        code: 'custom',
        message: 'Укажите начало и конец тихих часов',
        path: ['quietHoursStart'],
      });
      return;
    }

    if (hasStart && hasEnd && (value.quietHoursStart === null) !== (value.quietHoursEnd === null)) {
      context.addIssue({
        code: 'custom',
        message: 'Тихие часы должны быть заполнены или очищены полностью',
        path: ['quietHoursStart'],
      });
    }
  });

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const deleteUserSchema = z.object({
  confirm: z.string().refine((value) => value === 'подтверждаю', {
    message: 'Введите слово «подтверждаю»',
  }),
});
