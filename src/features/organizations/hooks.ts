import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { organizationsApi } from './api';

export const orgKeys = { current: ['organization', 'current'] as const };

export function useOrganization() {
  return useQuery({
    queryKey: orgKeys.current,
    queryFn: () => organizationsApi.getCurrent(),
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: organizationsApi.updateCurrent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orgKeys.current }),
  });
}
