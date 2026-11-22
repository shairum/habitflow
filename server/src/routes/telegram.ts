import { Router } from 'express';

import { env } from '../lib/env';
import { handleTelegramUpdate, type TelegramUpdate } from '../services/telegram';

export const telegramRouter = Router();

telegramRouter.post('/webhook', async (request, response) => {
  if (!env.TELEGRAM_BOT_TOKEN) {
    response.status(503).json({ ok: false, error: 'Telegram bot is not configured' });
    return;
  }

  if (
    env.TELEGRAM_WEBHOOK_SECRET &&
    request.header('x-telegram-bot-api-secret-token') !== env.TELEGRAM_WEBHOOK_SECRET
  ) {
    response.status(401).json({ ok: false, error: 'Invalid webhook secret' });
    return;
  }

  try {
    await handleTelegramUpdate(request.body as TelegramUpdate);
    response.status(200).json({ ok: true });
  } catch (error) {
    console.error(
      '[telegram] webhook error:',
      error instanceof Error ? error.message : 'unknown error',
    );
    response.status(500).json({ ok: false });
  }
});
