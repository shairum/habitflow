import { api } from './api';
import type { AuthResponse, User } from '../types/auth';

export const devAuthEnabled = import.meta.env.VITE_DEV_AUTH === 'true';

export const authApi = {
  getMe() {
    return api.get<{ user: User }>('/auth/me');
  },
  loginDev() {
    return api.post<AuthResponse>('/auth/telegram', {});
  },
  logout() {
    return api.post<void>('/auth/logout');
  },
};
