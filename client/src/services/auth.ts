import { api } from './api';
import type { AuthResponse, TelegramAuthPayload, User } from '../types/auth';

export const devAuthEnabled = import.meta.env.VITE_DEV_AUTH === 'true';
export const telegramBotUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME?.trim() ?? '';

export const authApi = {
  getMe() {
    return api.get<{ user: User }>('/auth/me');
  },
  loginDev() {
    return api.post<AuthResponse>('/auth/telegram', {});
  },
  loginTelegram(payload: TelegramAuthPayload) {
    return api.post<AuthResponse>('/auth/telegram', payload);
  },
  logout() {
    return api.post<void>('/auth/logout');
  },
};
