import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { workspacesApi } from './api';

export const workspaceKeys = {
  all: ['workspaces'] as const,
  list: (search?: string) => ['workspaces', 'list', search ?? ''] as const,
  detail: (id: string) => ['workspaces', 'detail', id] as const,
};

export function useWorkspaces(search?: string) {
  return useQuery({
    queryKey: workspaceKeys.list(search),
    queryFn: () => workspacesApi.list({ search, limit: 100 }),
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: workspacesApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.all }),
  });
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string; name?: string; description?: string }) =>
      workspacesApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.all }),
  });
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: workspacesApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.all }),
  });
}

export function useAddWorkspaceMembers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userIds }: { id: string; userIds: string[] }) =>
      workspacesApi.addMembers(id, userIds),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.all }),
  });
}
