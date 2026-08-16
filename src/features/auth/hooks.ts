import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { tokenStorage } from '@/lib/auth/storage';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { getDefaultEmployeePath } from '@/app/router/route-access';
import { DEFAULT_FEATURE_FLAGS } from '@/lib/features/types';
import { authApi } from './api';
import type { LoginInput, UpdateProfileInput } from './types';

export const authKeys = {
  me: ['auth', 'me'] as const,
};

export function useAuthUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: () => authApi.me(),
    enabled: Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken()),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: (data) => {
      if (data.accountType === 'customer') {
        tokenStorage.clear();
        queryClient.clear();
        customerTokenStorage.setSession(data.accessToken, data.customer);
        navigate('/customer/portal', { replace: true });
        return;
      }

      customerTokenStorage.clear();
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      queryClient.setQueryData(authKeys.me, data.user);
      navigate(getDefaultEmployeePath(data.user, DEFAULT_FEATURE_FLAGS), { replace: true });
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: import('./api').RegisterInput) => authApi.register(input),
    onSuccess: (data) => {
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      queryClient.setQueryData(authKeys.me, data.user);
      navigate(getDefaultEmployeePath(data.user, DEFAULT_FEATURE_FLAGS), { replace: true });
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      tokenStorage.clear();
      customerTokenStorage.clear();
      queryClient.clear();
      navigate('/login', { replace: true });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => authApi.updateMe(input),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me, user);
      queryClient.invalidateQueries({ queryKey: ['organization'] });
    },
  });
}

export function useUploadMyAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => authApi.uploadMyAvatar(file),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me, user);
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function usePermissions() {
  const { data: user } = useAuthUser();
  const permissions = new Set(user?.permissions ?? []);
  const roles = new Set(user?.roles ?? []);
  const isAdmin = roles.has('admin');
  const isAgent = roles.has('agent');

  return {
    user,
    isAdmin,
    isAgent,
    hasPermission: (code: string) => isAdmin || permissions.has(code),
    hasRole: (role: string) => roles.has(role),
  };
}
