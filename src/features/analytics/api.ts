import { apiRequest } from '@/lib/api/client';
import { toQuery } from '@/lib/api/query';
import type { DashboardData, ReportFilters } from './types';

export const analyticsApi = {
  dashboard() {
    return apiRequest<DashboardData>('/analytics/dashboard');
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

  reportFilters() {
    return apiRequest<ReportFilters>('/analytics/report-filters');
  },
};
