import { useQuery } from '@tanstack/react-query';
import { workflowsApi } from './api';

export const workflowKeys = { all: ['workflows'] as const };

export function useWorkflows() {
  return useQuery({ queryKey: workflowKeys.all, queryFn: () => workflowsApi.list() });
}
