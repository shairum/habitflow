import { Prisma } from '@prisma/client';
import type { ErrorRequestHandler } from 'express';
import { AppError } from '../lib/errors';

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {}),
      },
    });
    return;
  }

  const httpError = error as { status?: number; statusCode?: number };
  const httpStatus = httpError.status ?? httpError.statusCode;

  if (typeof httpStatus === 'number' && httpStatus >= 400 && httpStatus < 500) {
    response.status(httpStatus).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: httpStatus === 413 ? 'Слишком большой запрос' : 'Некорректный запрос',
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      response.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'Запись с такими данными уже существует',
        },
      });
      return;
    }

    if (error.code === 'P2025') {
      response.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Запись не найдена',
        },
      });
      return;
    }
  }

  console.error(error);
  response.status(500).json({
    error: {
      code: 'INTERNAL',
      message: 'Внутренняя ошибка сервера',
    },
  });
};
