import { apiRequest } from '@/lib/api/client';

export const slaApi = {
  listPolicies() {
    return apiRequest<unknown[]>('/sla/policies');
  },

  createPolicy(payload: Record<string, unknown>) {
    return apiRequest<unknown>('/sla/policies', { method: 'POST', body: payload });
  },

  listBreaches() {
    return apiRequest<unknown[]>('/sla/breaches');
  },
};
