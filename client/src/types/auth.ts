export type User = {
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
  createdAt: string;
};

export type TelegramAuthPayload = {
  id: number | string;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

export type AuthResponse = {
  user: User;
  isNew: boolean;
};
