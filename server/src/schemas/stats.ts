import { z } from 'zod';
import { dateStringSchema } from './habits';

export const statsQuerySchema = z.object({
  period: z.enum(['week', 'month', 'year']).default('week'),
  date: dateStringSchema.optional(),
});

export const topHabitsQuerySchema = statsQuerySchema.extend({
  limit: z.coerce.number().int().min(1).max(50).default(5),
});
