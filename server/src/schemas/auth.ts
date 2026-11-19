import { z } from 'zod';

export const telegramAuthSchema = z.object({
  id: z.union([z.string(), z.number()]).transform((value) => String(value)),
  first_name: z.string().min(1).max(64),
  last_name: z.string().max(64).optional(),
  username: z.string().max(64).optional(),
  photo_url: z.string().optional(),
  auth_date: z.union([z.string(), z.number()]).transform((value) => Number(value)),
  hash: z.string().min(1),
});

export type TelegramAuthData = z.infer<typeof telegramAuthSchema>;
