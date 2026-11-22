import { randomInt } from 'node:crypto';
import { prisma } from '../db/prisma';
import { env } from '../lib/env';
import { AppError } from '../lib/errors';

const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 16;
const CODE_TTL_MS = 15 * 60 * 1000;

function generateCode(): string {
  return Array.from(
    { length: CODE_LENGTH },
    () => CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)],
  ).join('');
}

export async function createTelegramLinkCode(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'Пользователь не найден');
  }
  if (user.chatId) {
    throw new AppError(409, 'CONFLICT', 'Telegram уже привязан');
  }

  const botUsername = env.TELEGRAM_BOT_USERNAME.replace(/^@/, '').trim();
  if (!botUsername) {
    throw new AppError(500, 'INTERNAL', 'Telegram-бот не настроен');
  }

  let code: string | null = null;
  for (let attempt = 0; attempt < 10 && !code; attempt += 1) {
    const candidate = generateCode();
    const existing = await prisma.user.findUnique({
      where: { telegramLinkCode: candidate },
      select: { id: true },
    });

    if (!existing) {
      code = candidate;
    }
  }

  if (!code) {
    throw new AppError(500, 'INTERNAL', 'Не удалось сгенерировать код привязки');
  }

  const expiresAt = new Date(Date.now() + CODE_TTL_MS);
  await prisma.user.update({
    where: { id: userId },
    data: {
      telegramLinkCode: code,
      telegramLinkExpiresAt: expiresAt,
    },
  });

  return {
    code,
    botUrl: `https://t.me/${botUsername}`,
    expiresAt,
  };
}
