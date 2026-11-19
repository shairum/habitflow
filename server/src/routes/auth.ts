import { Router } from 'express';
import { env } from '../lib/env';
import { COOKIE_NAME, clearCookieOptions, cookieOptions, signToken } from '../lib/jwt';
import { toPublicUser } from '../lib/serializers';
import { authRequired } from '../middleware/auth';
import { loginWithDev, loginWithTelegram } from '../services/auth';

export const authRouter = Router();

authRouter.post('/telegram', async (request, response) => {
  const result = env.TELEGRAM_DEV_LOGIN
    ? await loginWithDev()
    : await loginWithTelegram(request.body);

  const token = signToken(result.user.id);
  response.cookie(COOKIE_NAME, token, cookieOptions);
  response.json({
    user: toPublicUser(result.user),
    isNew: result.isNew,
  });
});

authRouter.get('/me', authRequired, (request, response) => {
  response.json({ user: toPublicUser(request.user!) });
});

authRouter.post('/logout', (_request, response) => {
  response.clearCookie(COOKIE_NAME, clearCookieOptions);
  response.status(204).end();
});
