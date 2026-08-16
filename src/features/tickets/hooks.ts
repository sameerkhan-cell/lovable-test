import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError } from '@/lib/api/errors';
import { buildOptimisticAttachments } from '@/lib/optimistic/attachments';
import { createOptimisticId } from '@/lib/optimistic/ids';
import { ticketsApi } from './api';
import type { InboxFilter, ListTicketsParams, TicketTimelineItem } from './types';

export const ticketKeys = {
  all: ['tickets'] as const,
  list: (params: ListTicketsParams) => ['tickets', 'list', params] as const,
  detail: (id: string) => ['tickets', 'detail', id] as const,
  timeline: (id: string) => ['tickets', 'timeline', id] as const,
};

export { parseInboxFilter } from './types';

const OPEN_STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'REOPENED'];
const PENDING_STATUSES = ['WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL'];
const RESOLVED_STATUSES = ['RESOLVED', 'CLOSED'];

export function inboxFilterToParams(
  filter: InboxFilter,
  workspaceId?: string | null,
): ListTicketsParams {
  const base: ListTicketsParams = {
    limit: 500,
    ...(workspaceId ? { workspaceId } : {}),
  };
  switch (filter) {
    case 'my':
    case 'unassigned':
    case 'open':
    case 'pending':
    case 'resolved':
      return base;
    case 'team':
    default:
      return base;
  }
}

export function filterTicketsClientSide(
  tickets: Awaited<ReturnType<typeof ticketsApi.list>>['data'],
  filter: InboxFilter,
  userId?: string,
  search?: string,
) {
  let result = tickets;

  switch (filter) {
    case 'my':
      result = result.filter(
        (t) =>
          t.assignedUserId === userId ||
          t.createdBy?.id === userId ||
          t.participants?.some((p) => p.userId === userId),
      );
      break;
    case 'unassigned':
      result = result.filter((t) => !t.assignedUserId);
      break;
    case 'open':
      result = result.filter((t) => OPEN_STATUSES.includes(t.status));
      break;
    case 'pending':
      result = result.filter((t) => PENDING_STATUSES.includes(t.status));
      break;
    case 'resolved':
      result = result.filter((t) => RESOLVED_STATUSES.includes(t.status));
      break;
  }

  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.ticketNumber.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q),
    );
  }

  return result;
}

export function useTickets(params: ListTicketsParams) {
  return useQuery({
    queryKey: ticketKeys.list(params),
    queryFn: () => ticketsApi.list(params),
  });
}

export function useInboxTickets(filter: InboxFilter, search?: string, workspaceId?: string | null) {
  const { data: user } = useAuthUser();
  const params = inboxFilterToParams(filter, workspaceId);
  const query = useTickets(params);

  return {
    ...query,
    tickets: query.data
      ? filterTicketsClientSide(query.data.data, filter, user?.id, search)
      : [],
    allTickets: query.data?.data ?? [],
    meta: query.data?.meta,
  };
}

export function getInboxFilterCounts(
  allTickets: Awaited<ReturnType<typeof ticketsApi.list>>['data'],
  userId?: string,
) {
  return {
    team: allTickets.length,
    my: filterTicketsClientSide(allTickets, 'my', userId).length,
    unassigned: filterTicketsClientSide(allTickets, 'unassigned').length,
    open: filterTicketsClientSide(allTickets, 'open').length,
    pending: filterTicketsClientSide(allTickets, 'pending').length,
    resolved: filterTicketsClientSide(allTickets, 'resolved').length,
  };
}

export function useTicket(id: string | null) {
  return useQuery({
    queryKey: ticketKeys.detail(id ?? ''),
    queryFn: () => ticketsApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useTicketTimeline(id: string | null) {
  return useQuery({
    queryKey: ticketKeys.timeline(id ?? ''),
    queryFn: () => ticketsApi.getTimeline(id!),
    enabled: Boolean(id),
    refetchInterval: id ? 8000 : false,
  });
}

function useTicketMutationHandlers(ticketId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    queryClient.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) });
    queryClient.invalidateQueries({ queryKey: ticketKeys.timeline(ticketId) });
  };

  const onError = (error: unknown) => {
    const friendly = getFriendlyApiError(error);
    toast.error(friendly.title, friendly.description);
  };

  return { invalidate, onError, toast };
}

function buildOptimisticTimelineItem(
  eventType: string,
  content: string,
  files: File[] | undefined,
  actor: TicketTimelineItem['actor'],
): TicketTimelineItem {
  return {
    id: createOptimisticId(),
    eventType,
    actor,
    metadata: {
      content,
      attachments: buildOptimisticAttachments(files ?? []),
    },
    createdAt: new Date().toISOString(),
  };
}

export function useAddComment(ticketId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: user } = useAuthUser();

  return useMutation({
    mutationFn: (payload: { content: string; files?: File[] }) =>
      ticketsApi.addComment(ticketId, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ticketKeys.timeline(ticketId) });
      const previous = queryClient.getQueryData<TicketTimelineItem[]>(ticketKeys.timeline(ticketId));

      const actor = user
        ? {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl ?? null,
          }
        : null;

      const optimistic = buildOptimisticTimelineItem(
        'COMMENT_ADDED',
        payload.content,
        payload.files,
        actor,
      );

      queryClient.setQueryData<TicketTimelineItem[]>(ticketKeys.timeline(ticketId), [
        ...(previous ?? []),
        optimistic,
      ]);

      return { previous };
    },
    onError: (error, _payload, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ticketKeys.timeline(ticketId), context.previous);
      }
      const friendly = getFriendlyApiError(error);
      toast.error(friendly.title, friendly.description ?? 'Message could not be sent.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.timeline(ticketId) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
}

export function useAddInternalNote(ticketId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: user } = useAuthUser();

  return useMutation({
    mutationFn: (payload: { content: string; files?: File[] }) =>
      ticketsApi.addInternalNote(ticketId, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ticketKeys.timeline(ticketId) });
      const previous = queryClient.getQueryData<TicketTimelineItem[]>(ticketKeys.timeline(ticketId));

      const actor = user
        ? {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl ?? null,
          }
        : null;

      const optimistic = buildOptimisticTimelineItem(
        'INTERNAL_NOTE_ADDED',
        payload.content,
        payload.files,
        actor,
      );

      queryClient.setQueryData<TicketTimelineItem[]>(ticketKeys.timeline(ticketId), [
        ...(previous ?? []),
        optimistic,
      ]);

      return { previous };
    },
    onError: (error, _payload, context) => {
      if (context?.previous) {
        queryClient.setQueryData(ticketKeys.timeline(ticketId), context.previous);
      }
      const friendly = getFriendlyApiError(error);
      toast.error(friendly.title, friendly.description ?? 'Note could not be saved.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.timeline(ticketId) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.detail(ticketId) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
}

export function useResolveTicket(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: () => ticketsApi.resolve(ticketId),
    onSuccess: () => {
      invalidate();
      toast.success('Ticket resolved');
    },
    onError,
  });
}

export function useReopenTicket(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: () => ticketsApi.reopen(ticketId),
    onSuccess: () => {
      invalidate();
      toast.success('Ticket reopened');
    },
    onError,
  });
}

export function useUpdateTicket(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (payload: { status?: string; priority?: string; title?: string }) =>
      ticketsApi.update(ticketId, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Ticket updated');
    },
    onError,
  });
}

export function useDeleteTicket(ticketId: string) {
  const queryClient = useQueryClient();
  const { onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: () => ticketsApi.remove(ticketId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      toast.success('Ticket deleted');
    },
    onError,
  });
}

export function useAssignTicket(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (payload: { userId?: string; teamId?: string }) =>
      ticketsApi.assign(ticketId, payload),
    onSuccess: () => {
      invalidate();
      toast.success('Ticket assigned');
    },
    onError,
  });
}

export function useAddParticipant(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (userId: string) => ticketsApi.addParticipant(ticketId, userId),
    onSuccess: () => {
      invalidate();
      toast.success('Employee added to chat');
    },
    onError,
  });
}

export function useRemoveParticipant(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (userId: string) => ticketsApi.removeParticipant(ticketId, userId),
    onSuccess: () => {
      invalidate();
      toast.success('Employee removed from chat');
    },
    onError,
  });
}

export function useAssignToMe(ticketId: string) {
  const { data: user } = useAuthUser();
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: () => ticketsApi.assign(ticketId, { userId: user!.id }),
    onSuccess: () => {
      invalidate();
      toast.success('Ticket assigned to you');
    },
    onError,
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ticketsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      toast.success('Ticket created');
    },
    onError: (error: unknown) => {
      const friendly = getFriendlyApiError(error);
      toast.error(friendly.title, friendly.description);
    },
  });
}
