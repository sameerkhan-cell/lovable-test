import { apiRequest } from '@/lib/api/client';

export interface RoleDetail {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: Array<{ id: string; code: string; name: string }>;
  createdAt: string;
  updatedAt: string;
}

export const rolesApi = {
  list() {
    return apiRequest<RoleDetail[]>('/roles');
  },

  getById(id: string) {
    return apiRequest<RoleDetail>(`/roles/${id}`);
  },

  create(payload: { name: string; description?: string; permissionIds: string[] }) {
    return apiRequest<RoleDetail>('/roles', { method: 'POST', body: payload });
  },

  update(id: string, payload: { name?: string; description?: string; permissionIds?: string[] }) {
    return apiRequest<RoleDetail>(`/roles/${id}`, { method: 'PATCH', body: payload });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/roles/${id}`, { method: 'DELETE' });
  },
};
