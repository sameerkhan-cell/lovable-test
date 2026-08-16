import { apiFormRequest, apiListRequest, apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';
import type { CreateUserInput, RoleRecord, UserRecord } from './types';

export const EMPLOYEES_PAGE_SIZE = 24;

export const usersApi = {
  list(params?: { search?: string; page?: number; limit?: number }) {
    return apiListRequest<UserRecord>(`/users${toQuery(params ?? {})}`);
  },

  getById(id: string) {
    return apiRequest<UserRecord>(`/users/${id}`);
  },

  create(input: CreateUserInput) {
    return apiRequest<UserRecord>('/users', { method: 'POST', body: input });
  },

  update(id: string, input: Partial<CreateUserInput> & { status?: string }) {
    return apiRequest<UserRecord>(`/users/${id}`, { method: 'PATCH', body: input });
  },

  deactivate(id: string) {
    return apiRequest<{ deactivated: boolean }>(`/users/${id}`, { method: 'DELETE' });
  },

  uploadAvatar(id: string, file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiFormRequest<UserRecord>(`/users/${id}/avatar`, formData);
  },

  listRoles() {
    return apiRequest<RoleRecord[]>('/roles');
  },
};
