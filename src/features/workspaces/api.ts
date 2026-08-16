import { apiListRequest, apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isDefault: boolean;
  customerId: string | null;
  customerName: string | null;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  ticketCount: number;
  openTicketCount: number;
  customerCount: number;
}

export const workspacesApi = {
  list(params?: { search?: string; page?: number; limit?: number }) {
    return apiListRequest<Workspace>(`/workspaces${toQuery(params ?? {})}`);
  },

  getById(id: string) {
    return apiRequest<Workspace>(`/workspaces/${id}`);
  },

  create(payload: { name: string; customerId: string; description?: string; memberIds?: string[] }) {
    return apiRequest<Workspace>('/workspaces', { method: 'POST', body: payload });
  },

  update(id: string, payload: { name?: string; description?: string }) {
    return apiRequest<Workspace>(`/workspaces/${id}`, { method: 'PATCH', body: payload });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/workspaces/${id}`, { method: 'DELETE' });
  },

  addMembers(id: string, userIds: string[]) {
    return apiRequest<Workspace>(`/workspaces/${id}/members`, {
      method: 'POST',
      body: { userIds },
    });
  },

  removeMember(id: string, userId: string) {
    return apiRequest<{ removed: boolean }>(`/workspaces/${id}/members/${userId}`, {
      method: 'DELETE',
    });
  },
};
