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
  telegramLinked: boolean;
  telegramUsername: string | null;
  createdAt: string;
};

export type AuthResponse = {
  user: User;
  isNew: boolean;
};

export type RegisterPayload = {
  username: string;
  password: string;
  displayName: string;
  timezone: string;
  language: 'ru' | 'en';
};

export type LoginPayload = {
  username: string;
  password: string;
};
