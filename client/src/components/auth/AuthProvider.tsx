import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AuthContext } from '../../context/auth';
import { authApi } from '../../services/auth';
import { useAuthStore } from '../../store/auth';
import type { AuthResponse, TelegramAuthPayload, User } from '../../types/auth';

const AUTH_QUERY_KEY = ['auth', 'me'] as const;
const PENDING_PROFILE_KEY = 'habitflow-pending-profile';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const [isNewUser, setIsNewUser] = useState(
    () => sessionStorage.getItem(PENDING_PROFILE_KEY) === '1',
  );

  const meQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authApi.getMe,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (meQuery.data?.user) {
      setUser(meQuery.data.user);
    } else if (meQuery.isError) {
      clearUser();
    }
  }, [meQuery.data, meQuery.isError, setUser, clearUser]);

  const handleLoginSuccess = useCallback(
    (data: AuthResponse) => {
      setUser(data.user);
      setIsNewUser(data.isNew);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: data.user });
      if (data.isNew) {
        sessionStorage.setItem(PENDING_PROFILE_KEY, '1');
      } else {
        sessionStorage.removeItem(PENDING_PROFILE_KEY);
      }
    },
    [queryClient, setUser],
  );

  const loginMutation = useMutation({
    mutationFn: authApi.loginDev,
    onSuccess: handleLoginSuccess,
  });

  const telegramLoginMutation = useMutation({
    mutationFn: (payload: TelegramAuthPayload) => authApi.loginTelegram(payload),
    onSuccess: handleLoginSuccess,
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearUser();
      setIsNewUser(false);
      sessionStorage.removeItem(PENDING_PROFILE_KEY);
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });

  const completeProfile = useCallback(() => {
    setIsNewUser(false);
    sessionStorage.removeItem(PENDING_PROFILE_KEY);
  }, []);

  const updateUser = useCallback(
    (nextUser: User) => {
      setUser(nextUser);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: nextUser });
    },
    [queryClient, setUser],
  );

  const currentUser = user ?? meQuery.data?.user ?? null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading: meQuery.isLoading,
        isAuthenticated: Boolean(currentUser),
        isNewUser,
        login: loginMutation.mutateAsync,
        loginWithTelegram: telegramLoginMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        completeProfile,
        updateUser,
        isLoggingIn: loginMutation.isPending || telegramLoginMutation.isPending,
        isLoggingOut: logoutMutation.isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
