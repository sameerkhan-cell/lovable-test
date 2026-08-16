import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { EMPLOYEES_PAGE_SIZE, usersApi } from './api';
import type { CreateUserInput } from './types';

export const userKeys = {
  all: ['users'] as const,
  roles: ['roles'] as const,
};

export function useUsers(search?: string, page = 1) {
  return useQuery({
    queryKey: [...userKeys.all, search ?? '', page],
    queryFn: () => usersApi.list({ search, page, limit: EMPLOYEES_PAGE_SIZE }),
  });
}

export function useRoles() {
  return useQuery({
    queryKey: userKeys.roles,
    queryFn: () => usersApi.listRoles(),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateUserInput) => usersApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => usersApi.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateUserInput> & { status?: string } }) =>
      usersApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUploadUserAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => usersApi.uploadAvatar(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}
