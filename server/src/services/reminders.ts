import { schedule } from 'node-cron';

import { prisma } from '../db/prisma';
import { env } from '../lib/env';
import { isQuietTime, selectDueHabits } from '../lib/reminders';
import { timeInTimeZone, todayInTimeZone } from '../lib/dates';
import { sendTelegramMessage } from './telegram';

let running = false;

export async function runReminders(now = new Date()): Promise<number> {
  if (running) {
    return 0;
  }

  running = true;

  try {
    if (!env.TELEGRAM_BOT_TOKEN) {
      return 0;
    }

    const users = await prisma.user.findMany({
      where: {
        notificationsEnabled: true,
        chatId: { not: null },
      },
      include: {
        habits: {
          where: {
            reminderEnabled: true,
            isArchived: false,
          },
        },
      },
    });
    let sent = 0;

    for (const user of users) {
      if (!user.chatId) {
        continue;
      }

      const time = timeInTimeZone(now, user.timezone);
      const today = todayInTimeZone(user.timezone, now);

      if (isQuietTime(time, user.quietHoursStart, user.quietHoursEnd)) {
        continue;
      }

      const due = selectDueHabits(user.habits, time, today);
      if (due.length === 0) {
        continue;
      }

      const heading = user.language === 'en' ? 'HabitFlow reminder' : 'Напоминание HabitFlow';
      const body = due.map((habit) => `• ${habit.title}`).join('\n');

      try {
        await sendTelegramMessage(user.chatId, `${heading}\n\n${body}`);
        sent += 1;
      } catch (error) {
        console.error(
          `[reminders] failed to send to user ${user.id}:`,
          error instanceof Error ? error.message : 'unknown error',
        );
      }
    }

    return sent;
  } finally {
    running = false;
  }
}

export function startReminderScheduler() {
  if (!env.TELEGRAM_BOT_TOKEN) {
    console.warn('[reminders] TELEGRAM_BOT_TOKEN is empty; scheduler is disabled');
    return null;
  }

  return schedule('* * * * *', () => {
    void runReminders().catch((error) => {
      console.error('[reminders] scheduler error:', error instanceof Error ? error.message : error);
    });
  });
}
