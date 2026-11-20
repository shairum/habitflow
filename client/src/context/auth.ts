import { createContext, useContext } from 'react';
import type { AuthResponse, TelegramAuthPayload, User } from '../types/auth';

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isNewUser: boolean;
  login: () => Promise<AuthResponse>;
  loginWithTelegram: (payload: TelegramAuthPayload) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  completeProfile: () => void;
  updateUser: (user: User) => void;
  isLoggingIn: boolean;
  isLoggingOut: boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
