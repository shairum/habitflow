import { env } from '../lib/env';
import { prisma } from '../db/prisma';

type TelegramUser = {
  id: number;
  first_name?: string;
  username?: string;
};

export type TelegramUpdate = {
  update_id?: number;
  message?: {
    message_id: number;
    from?: TelegramUser;
    chat: { id: number; type?: string };
    text?: string;
  };
};

const COPY = {
  ru: {
    started: 'Готово! Напоминания HabitFlow будут приходить в этот чат.',
    stopped: 'Напоминания HabitFlow отключены. Чтобы включить снова, отправьте /start.',
    notFound: 'Аккаунт HabitFlow не найден. Сначала войдите через Telegram на сайте HabitFlow.',
  },
  en: {
    started: 'Done! HabitFlow reminders will arrive in this chat.',
    stopped: 'HabitFlow reminders are disabled. Send /start to enable them again.',
    notFound: 'HabitFlow account not found. Sign in with Telegram on the HabitFlow website first.',
  },
} as const;

export async function sendTelegramMessage(chatId: string | number, text: string): Promise<boolean> {
  if (!env.TELEGRAM_BOT_TOKEN) {
    return false;
  }

  const response = await fetch(
    `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    },
  );

  if (!response.ok) {
    throw new Error(`Telegram API responded with ${response.status}`);
  }

  return true;
}

export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const message = update.message;
  const from = message?.from;
  const text = message?.text?.trim();

  if (!message || !from || !text) {
    return;
  }

  const command = text.split(/\s+/)[0].split('@')[0];
  if (command !== '/start' && command !== '/stop') {
    return;
  }

  const user = await prisma.user.findUnique({ where: { tgId: String(from.id) } });

  if (!user) {
    await sendTelegramMessage(message.chat.id, COPY.ru.notFound);
    return;
  }

  const copy = user.language === 'en' ? COPY.en : COPY.ru;

  if (command === '/start') {
    await prisma.user.update({
      where: { id: user.id },
      data: { chatId: String(message.chat.id) },
    });
    await sendTelegramMessage(message.chat.id, copy.started);
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { chatId: null },
  });
  await sendTelegramMessage(message.chat.id, copy.stopped);
}
