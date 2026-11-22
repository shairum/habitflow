import { z } from 'zod';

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

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Имя пользователя должно быть не короче 3 символов')
  .max(30, 'Имя пользователя должно быть не длиннее 30 символов')
  .regex(/^[A-Za-z0-9_]+$/, 'Используйте только латиницу, цифры и _')
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, 'Пароль должен быть не короче 8 символов')
  .max(72, 'Пароль должен быть не длиннее 72 символов')
  .regex(/^[\x21-\x7E]+$/, 'Пароль должен содержать только английские символы')
  .refine((value) => /[a-z]/.test(value), {
    message: 'Пароль должен содержать строчную букву',
  })
  .refine((value) => /[A-Z]/.test(value), {
    message: 'Пароль должен содержать заглавную букву',
  })
  .refine((value) => /\d/.test(value), {
    message: 'Пароль должен содержать цифру',
  });

export const registerSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
  displayName: z.string().trim().min(1, 'Укажите имя').max(50, 'Имя слишком длинное'),
  timezone: timezoneSchema.optional().default('Europe/Moscow'),
  language: z.enum(['ru', 'en']).optional().default('ru'),
});

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, 'Введите пароль').max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
