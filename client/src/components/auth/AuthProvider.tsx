import type { ReactNode } from 'react';
import { useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AuthContext } from '../../context/auth';
import { authApi } from '../../services/auth';
import { useAuthStore } from '../../store/auth';
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../../types/auth';

const AUTH_QUERY_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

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

  const handleAuthSuccess = useCallback(
    (data: AuthResponse) => {
      setUser(data.user);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: data.user });
    },
    [queryClient, setUser],
  );

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: handleAuthSuccess,
  });

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: handleAuthSuccess,
  });

  const devMutation = useMutation({
    mutationFn: authApi.loginDev,
    onSuccess: handleAuthSuccess,
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearUser();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });

  const updateUser = useCallback(
    (nextUser: User) => {
      setUser(nextUser);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: nextUser });
    },
    [queryClient, setUser],
  );

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  }, [queryClient]);

  const currentUser = user ?? meQuery.data?.user ?? null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading: meQuery.isLoading,
        isAuthenticated: Boolean(currentUser),
        login: loginMutation.mutateAsync,
        register: registerMutation.mutateAsync,
        loginDev: devMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        updateUser,
        refreshUser,
        isLoggingIn: loginMutation.isPending || registerMutation.isPending || devMutation.isPending,
        isLoggingOut: logoutMutation.isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
