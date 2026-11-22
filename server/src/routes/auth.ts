import type { Response } from 'express';
import { Router } from 'express';
import type { User } from '@prisma/client';
import { env } from '../lib/env';
import { AppError, parseOrThrow } from '../lib/errors';
import { COOKIE_NAME, clearCookieOptions, cookieOptions, signToken } from '../lib/jwt';
import { toPublicUser } from '../lib/serializers';
import { authRequired } from '../middleware/auth';
import { loginSchema, registerSchema } from '../schemas/auth';
import { loginWithDev, loginWithPassword, registerWithPassword } from '../services/auth';

export const authRouter = Router();

function sendAuthResult(response: Response, result: { user: User; isNew: boolean }) {
  const token = signToken(result.user.id);
  response.cookie(COOKIE_NAME, token, cookieOptions);
  response.json({
    user: toPublicUser(result.user),
    isNew: result.isNew,
  });
}

authRouter.post('/register', async (request, response) => {
  const input = parseOrThrow(registerSchema, request.body);
  sendAuthResult(response, await registerWithPassword(input));
});

authRouter.post('/login', async (request, response) => {
  const input = parseOrThrow(loginSchema, request.body);
  sendAuthResult(response, await loginWithPassword(input));
});

authRouter.post('/dev-login', async (_request, response) => {
  if (!env.TELEGRAM_DEV_LOGIN) {
    throw new AppError(403, 'DEV_LOGIN_DISABLED', 'Dev-вход отключён');
  }

  sendAuthResult(response, await loginWithDev());
});

authRouter.get('/me', authRequired, (request, response) => {
  response.json({ user: toPublicUser(request.user!) });
});

authRouter.post('/logout', (_request, response) => {
  response.clearCookie(COOKIE_NAME, clearCookieOptions);
  response.status(204).end();
});
