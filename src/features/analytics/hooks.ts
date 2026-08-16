import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from './api';

export const analyticsKeys = {
  dashboard: ['analytics', 'dashboard'] as const,
  agentActivity: (filters?: { agentId?: string; dateFrom?: string; dateTo?: string }) =>
    ['analytics', 'agent-activity', filters ?? {}] as const,
  reportFilters: ['analytics', 'report-filters'] as const,
};

export function useAnalyticsDashboard() {
  return useQuery({
    queryKey: analyticsKeys.dashboard,
    queryFn: () => analyticsApi.dashboard(),
  });
}

export function useAgentActivityReport(filters?: {
  agentId?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  return useQuery({
    queryKey: analyticsKeys.agentActivity(filters),
    queryFn: () => analyticsApi.agentActivity(filters),
  });
}

export function useReportFilters() {
  return useQuery({
    queryKey: analyticsKeys.reportFilters,
    queryFn: () => analyticsApi.reportFilters(),
  });
}
