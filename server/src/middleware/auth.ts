import type { RequestHandler } from 'express';
import { prisma } from '../db/prisma';
import { AppError } from '../lib/errors';
import { COOKIE_NAME, verifyToken } from '../lib/jwt';

export const authRequired: RequestHandler = async (request, _response, next) => {
  try {
    const token = request.cookies?.[COOKIE_NAME];

    if (typeof token !== 'string') {
      throw new AppError(401, 'UNAUTHORIZED', 'Требуется авторизация');
    }

    const payload = verifyToken(token);

    if (!payload) {
      throw new AppError(401, 'UNAUTHORIZED', 'Сессия истекла, войдите снова');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });

    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Пользователь не найден');
    }

    request.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
