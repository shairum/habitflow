import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AuthContext } from '../../context/auth';
import { authApi } from '../../services/auth';
import { useAuthStore } from '../../store/auth';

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

  const loginMutation = useMutation({
    mutationFn: authApi.loginDev,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: data.user });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      clearUser();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });

  const currentUser = user ?? meQuery.data?.user ?? null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading: meQuery.isLoading,
        isAuthenticated: Boolean(currentUser),
        login: loginMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        isLoggingIn: loginMutation.isPending,
        isLoggingOut: logoutMutation.isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
