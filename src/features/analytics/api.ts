import { apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';

export const analyticsApi = {
  dashboard() {
    return apiRequest<Record<string, unknown>>('/analytics/dashboard');
  },

  tickets(dateFrom?: string, dateTo?: string) {
    return apiRequest<Record<string, unknown>>(
      `/analytics/tickets${toQuery({ dateFrom, dateTo })}`,
    );
  },

  agents() {
    return apiRequest<unknown[]>('/analytics/agents');
  },

  teams() {
    return apiRequest<unknown[]>('/analytics/teams');
  },

  agentActivity(params?: { agentId?: string; dateFrom?: string; dateTo?: string }) {
    return apiRequest<import('./types').AgentClientActivityReport>(
      `/analytics/agent-activity${toQuery(params ?? {})}`,
    );
  },
};
