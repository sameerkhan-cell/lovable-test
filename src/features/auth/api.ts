import { apiFormRequest, apiRequest } from '@/lib/api/client';
import { tokenStorage } from '@/lib/auth/storage';
import type { AuthResponse, AuthUser, LoginInput, UnifiedLoginResponse, UpdateProfileInput } from './types';

export interface RegisterInput {
  organizationName: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export const authApi = {
  register(input: RegisterInput) {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: input,
      auth: false,
    });
  },

  login(input: LoginInput) {
    return apiRequest<UnifiedLoginResponse>('/auth/login', {
      method: 'POST',
      body: input,
      auth: false,
    });
  },

  me() {
    return apiRequest<AuthUser>('/auth/me');
  },

  updateMe(input: UpdateProfileInput) {
    return apiRequest<AuthUser>('/auth/me', { method: 'PATCH', body: input });
  },

  uploadMyAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiFormRequest<AuthUser>('/auth/me/avatar', formData);
  },

  logout() {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) return Promise.resolve({ loggedOut: true });
    return apiRequest<{ loggedOut: boolean }>('/auth/logout', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    });
  },
};
