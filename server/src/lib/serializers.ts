import type { User } from '@prisma/client';

export type PublicUser = {
  id: number;
  username: string | null;
  firstName: string;
  lastName: string | null;
  displayName: string;
  timezone: string;
  language: string;
  notificationsEnabled: boolean;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  telegramLinked: boolean;
  telegramUsername: string | null;
  createdAt: Date;
};

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: user.displayName,
    timezone: user.timezone,
    language: user.language,
    notificationsEnabled: user.notificationsEnabled,
    quietHoursStart: user.quietHoursStart,
    quietHoursEnd: user.quietHoursEnd,
    telegramLinked: Boolean(user.chatId),
    telegramUsername: user.telegramUsername,
    createdAt: user.createdAt,
  };
}
