import { api } from './api';
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/auth';

export const devAuthEnabled = import.meta.env.VITE_DEV_AUTH === 'true';
export const telegramBotUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME?.trim() ?? '';

export const authApi = {
  getMe() {
    return api.get<{ user: User }>('/auth/me');
  },
  register(payload: RegisterPayload) {
    return api.post<AuthResponse>('/auth/register', payload);
  },
  login(payload: LoginPayload) {
    return api.post<AuthResponse>('/auth/login', payload);
  },
  loginDev() {
    return api.post<AuthResponse>('/auth/dev-login', {});
  },
  logout() {
    return api.post<void>('/auth/logout');
  },
};
