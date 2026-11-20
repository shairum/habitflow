import { createContext, useContext } from 'react';
import type { User } from '../types/auth';

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<unknown>;
  logout: () => Promise<unknown>;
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
