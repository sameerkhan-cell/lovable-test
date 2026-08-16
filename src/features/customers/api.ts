import { apiListRequest, apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';
import type { Customer360, CustomerConversation } from './types';

export interface Customer {
  id: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  status: string;
  tags: string[];
  hasPortalAccess?: boolean;
  portalPassword?: string | null;
  passwordGeneratedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerCreateResponse extends Customer {
  portalPassword: string;
  portalLoginPassword: string;
}

export const customersApi = {
  list(params?: {
    search?: string;
    page?: number;
    limit?: number;
    workspaceId?: string;
    withoutDedicatedWorkspace?: boolean;
  }) {
    return apiListRequest<Customer>(`/customers${toQuery(params ?? {})}`);
  },

  getById(id: string) {
    return apiRequest<Customer>(`/customers/${id}`);
  },

  create(payload: {
    displayName: string;
    email?: string;
    phone?: string;
    company?: string;
    tags?: string[];
    password?: string;
  }) {
    return apiRequest<CustomerCreateResponse>('/customers', { method: 'POST', body: payload });
  },

  update(id: string, payload: Partial<Customer>) {
    return apiRequest<Customer>(`/customers/${id}`, { method: 'PATCH', body: payload });
  },

  remove(id: string) {
    return apiRequest<{ deactivated: boolean }>(`/customers/${id}`, { method: 'DELETE' });
  },

  get360(customerId: string) {
    return apiRequest<Customer360>(`/customers/${customerId}/360`);
  },

  getConversations(customerId: string) {
    return apiRequest<CustomerConversation[]>(`/customers/${customerId}/conversations`);
  },

  addNote(customerId: string, content: string) {
    return apiRequest<unknown>(`/customers/${customerId}/notes`, {
      method: 'POST',
      body: { content },
    });
  },

  getNotes(customerId: string) {
    return apiRequest<unknown[]>(`/customers/${customerId}/notes`);
  },

  getTickets(customerId: string) {
    return apiRequest<unknown[]>(`/customers/${customerId}/tickets`);
  },

  getActivity(customerId: string) {
    return apiRequest<unknown[]>(`/customers/${customerId}/activity`);
  },

  regeneratePortalPassword(customerId: string) {
    return apiRequest<{ portalPassword: string; passwordGeneratedAt: string }>(
      `/customers/${customerId}/regenerate-portal-password`,
      { method: 'POST' },
    );
  },
};
