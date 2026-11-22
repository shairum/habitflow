import { Router } from 'express';
import { prisma } from '../db/prisma';
import { parseOrThrow } from '../lib/errors';
import { COOKIE_NAME, clearCookieOptions } from '../lib/jwt';
import { toPublicUser } from '../lib/serializers';
import { authRequired } from '../middleware/auth';
import { createTelegramLinkCode } from '../services/telegram-link';
import { deleteUserSchema, updateUserSchema } from '../schemas/users';

export const usersRouter = Router();

usersRouter.post('/me/telegram-link', authRequired, async (request, response) => {
  response.json(await createTelegramLinkCode(request.user!.id));
});

usersRouter.get('/me', authRequired, (request, response) => {
  response.json({ user: toPublicUser(request.user!) });
});

usersRouter.patch('/me', authRequired, async (request, response) => {
  const input = parseOrThrow(updateUserSchema, request.body);
  const data: {
    displayName?: string;
    timezone?: string;
    language?: string;
    notificationsEnabled?: boolean;
    quietHoursStart?: string | null;
    quietHoursEnd?: string | null;
  } = {};

  if (input.displayName !== undefined) data.displayName = input.displayName;
  if (input.timezone !== undefined) data.timezone = input.timezone;
  if (input.language !== undefined) data.language = input.language;
  if (input.notificationsEnabled !== undefined) {
    data.notificationsEnabled = input.notificationsEnabled;
  }
  if (input.quietHoursStart !== undefined) data.quietHoursStart = input.quietHoursStart;
  if (input.quietHoursEnd !== undefined) data.quietHoursEnd = input.quietHoursEnd;

  const user = await prisma.user.update({
    where: { id: request.user!.id },
    data,
  });

  response.json({ user: toPublicUser(user) });
});

usersRouter.delete('/me', authRequired, async (request, response) => {
  parseOrThrow(deleteUserSchema, request.body);

  await prisma.user.delete({ where: { id: request.user!.id } });

  response.clearCookie(COOKIE_NAME, clearCookieOptions);
  response.status(204).end();
});
