import type { User } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../lib/errors';
import { hashPassword, verifyPassword } from '../lib/passwords';
import type { LoginInput, RegisterInput } from '../schemas/auth';

type LoginResult = {
  user: User;
  isNew: boolean;
};

const DEV_USER = {
  tgId: 'dev-1001',
  username: 'dev_user',
  firstName: 'Роман',
  lastName: 'Шаяпов',
  displayName: 'Роман Шаяпов',
  timezone: 'Europe/Moscow',
  language: 'ru',
};

export async function registerWithPassword(input: RegisterInput): Promise<LoginResult> {
  const existing = await prisma.user.findUnique({ where: { username: input.username } });

  if (existing) {
    throw new AppError(409, 'CONFLICT', 'Имя пользователя уже занято');
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const user = await prisma.user.create({
      data: {
        username: input.username,
        passwordHash,
        firstName: input.displayName,
        displayName: input.displayName,
        timezone: input.timezone,
        language: input.language,
      },
    });

    return { user, isNew: true };
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      throw new AppError(409, 'CONFLICT', 'Имя пользователя уже занято');
    }
    throw error;
  }
}

export async function loginWithPassword(input: LoginInput): Promise<LoginResult> {
  const user = await prisma.user.findUnique({ where: { username: input.username } });
  const valid = user ? await verifyPassword(input.password, user.passwordHash) : false;

  if (!user || !valid) {
    throw new AppError(401, 'UNAUTHORIZED', 'Неверное имя пользователя или пароль');
  }

  return { user, isNew: false };
}

export async function loginWithDev(): Promise<LoginResult> {
  const existing = await prisma.user.findUnique({ where: { tgId: DEV_USER.tgId } });

  if (existing) {
    return { user: existing, isNew: false };
  }

  const user = await prisma.user.create({
    data: {
      ...DEV_USER,
      passwordHash: await hashPassword('dev-only-password'),
    },
  });

  return { user, isNew: true };
}
