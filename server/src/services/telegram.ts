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
    linked: 'Готово! Telegram привязан, напоминания HabitFlow будут приходить сюда.',
    already: 'Этот Telegram уже привязан к аккаунту HabitFlow.',
    invalidCode: 'Код не найден. Сгенерируйте новый код в настройках HabitFlow.',
    expiredCode: 'Код истёк. Сгенерируйте новый код в настройках HabitFlow.',
    promptCode:
      'Откройте настройки HabitFlow, нажмите «Привязать Telegram» и отправьте сюда 16-символьный код.',
    unlinked: 'Telegram отвязан. Чтобы привязать снова, сгенерируйте новый код в настройках.',
    notLinked: 'К этому Telegram не привязан аккаунт HabitFlow.',
  },
  en: {
    linked: 'Done! Telegram is linked; HabitFlow reminders will arrive here.',
    already: 'This Telegram is already linked to a HabitFlow account.',
    invalidCode: 'Code not found. Generate a new code in HabitFlow settings.',
    expiredCode: 'The code has expired. Generate a new code in HabitFlow settings.',
    promptCode: 'Open HabitFlow settings, tap “Link Telegram” and send the 16-character code here.',
    unlinked: 'Telegram is unlinked. Generate a new code in settings to link it again.',
    notLinked: 'No HabitFlow account is linked to this Telegram.',
  },
} as const;

function copyFor(language?: string) {
  return language === 'en' ? COPY.en : COPY.ru;
}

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

function parseCode(text: string): string | null {
  const direct = /^([A-Z0-9]{16})$/i.exec(text.trim());
  if (direct) {
    return direct[1].toUpperCase();
  }

  const start = /^\/start(?:@\w+)?\s+([A-Z0-9]{16})$/i.exec(text.trim());
  return start ? start[1].toUpperCase() : null;
}

export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const message = update.message;
  const from = message?.from;
  const text = message?.text?.trim();

  if (!message || !from || !text) {
    return;
  }

  const code = parseCode(text);
  const command = text.split(/\s+/)[0].split('@')[0].toLowerCase();

  if (code) {
    const user = await prisma.user.findUnique({ where: { telegramLinkCode: code } });
    const copy = copyFor(user?.language);

    if (!user || !user.telegramLinkExpiresAt || user.telegramLinkExpiresAt <= new Date()) {
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { telegramLinkCode: null, telegramLinkExpiresAt: null },
        });
      }
      await sendTelegramMessage(message.chat.id, user ? copy.expiredCode : COPY.ru.invalidCode);
      return;
    }

    if (user.chatId) {
      await sendTelegramMessage(message.chat.id, copy.already);
      return;
    }

    const other = await prisma.user.findFirst({
      where: {
        id: { not: user.id },
        OR: [{ tgId: String(from.id) }, { chatId: String(message.chat.id) }],
      },
      select: { id: true },
    });

    if (other) {
      await sendTelegramMessage(message.chat.id, copy.already);
      return;
    }

    try {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          tgId: String(from.id),
          chatId: String(message.chat.id),
          telegramUsername: from.username ?? null,
          telegramLinkCode: null,
          telegramLinkExpiresAt: null,
        },
      });
      await sendTelegramMessage(message.chat.id, copy.linked);
    } catch {
      await sendTelegramMessage(message.chat.id, COPY.ru.invalidCode);
    }
    return;
  }

  if (command === '/start') {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ tgId: String(from.id) }, { chatId: String(message.chat.id) }],
      },
    });
    const copy = copyFor(user?.language);
    if (user?.chatId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { telegramUsername: from.username ?? null },
      });
    }
    await sendTelegramMessage(message.chat.id, user?.chatId ? copy.already : copy.promptCode);
    return;
  }

  if (command === '/stop') {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ tgId: String(from.id) }, { chatId: String(message.chat.id) }],
      },
    });

    if (!user) {
      await sendTelegramMessage(message.chat.id, COPY.ru.notLinked);
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        tgId: null,
        chatId: null,
        telegramUsername: null,
        telegramLinkCode: null,
        telegramLinkExpiresAt: null,
      },
    });
    await sendTelegramMessage(message.chat.id, copyFor(user.language).unlinked);
  }
}
