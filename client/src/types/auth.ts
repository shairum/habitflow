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

export type AuthResponse = {
  user: User;
  isNew: boolean;
};
