import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { User } from '@prisma/client';
import { prisma } from '../db/prisma';
import { env } from '../lib/env';
import { AppError, parseOrThrow } from '../lib/errors';
import { telegramAuthSchema } from '../schemas/auth';

type LoginResult = {
  user: User;
  isNew: boolean;
};

const DEV_USER = {
  tgId: 'dev-1001',
  username: 'SHA1RUM',
  firstName: 'Роман',
  lastName: 'Шаяпов',
  displayName: 'Роман Шаяпов',
  timezone: 'Europe/Moscow',
  language: 'ru',
};

export async function loginWithDev(): Promise<LoginResult> {
  if (!env.TELEGRAM_DEV_LOGIN) {
    throw new AppError(403, 'DEV_LOGIN_DISABLED', 'Dev-вход отключён');
  }

  const existing = await prisma.user.findUnique({ where: { tgId: DEV_USER.tgId } });

  if (existing) {
    return { user: existing, isNew: false };
  }

  const user = await prisma.user.create({ data: DEV_USER });

  return { user, isNew: true };
}

function verifyTelegramHash(
  body: Record<string, unknown>,
  botToken: string,
  hash: string,
): boolean {
  const dataCheckString = Object.keys(body)
    .filter((key) => key !== 'hash')
    .sort()
    .map((key) => `${key}=${String(body[key])}`)
    .join('\n');

  const secret = createHash('sha256').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(dataCheckString).digest('hex');

  const expectedBuffer = Buffer.from(expected, 'hex');
  const actualBuffer = Buffer.from(hash.toLowerCase(), 'hex');

  return (
    expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

export async function loginWithTelegram(body: unknown): Promise<LoginResult> {
  if (!env.TELEGRAM_BOT_TOKEN) {
    throw new AppError(500, 'INTERNAL', 'Telegram-авторизация не настроена');
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Некорректные данные Telegram');
  }

  const payload = parseOrThrow(telegramAuthSchema, body);
  const raw = body as Record<string, unknown>;

  if (!verifyTelegramHash(raw, env.TELEGRAM_BOT_TOKEN, payload.hash)) {
    throw new AppError(401, 'UNAUTHORIZED', 'Не удалось подтвердить Telegram-аккаунт');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);

  if (!Number.isFinite(payload.auth_date) || nowSeconds - payload.auth_date > 86_400) {
    throw new AppError(401, 'UNAUTHORIZED', 'Срок действия данных Telegram истёк');
  }

  const existing = await prisma.user.findUnique({ where: { tgId: payload.id } });
  const fullName =
    [payload.first_name, payload.last_name].filter(Boolean).join(' ') ||
    payload.username ||
    'Пользователь';

  if (existing) {
    const user = await prisma.user.update({
      where: { id: existing.id },
      data: {
        firstName: payload.first_name,
        lastName: payload.last_name ?? null,
        username: payload.username ?? null,
      },
    });

    return { user, isNew: false };
  }

  const user = await prisma.user.create({
    data: {
      tgId: payload.id,
      username: payload.username ?? null,
      firstName: payload.first_name,
      lastName: payload.last_name ?? null,
      displayName: fullName,
    },
  });

  return { user, isNew: true };
}
