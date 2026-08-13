import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError } from '@/lib/api/errors';
import { ticketsApi } from './api';
import type { InboxFilter, ListTicketsParams } from './types';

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
  _userId?: string,
): ListTicketsParams {
  switch (filter) {
    case 'my':
    case 'unassigned':
    case 'open':
    case 'pending':
    case 'resolved':
      // Org-wide list; status/assignee filters applied client-side so every employee sees the same pool.
      return { limit: 100 };
    case 'team':
    default:
      return { limit: 100 };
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
        (t) => t.assignedUserId === userId || t.createdBy?.id === userId,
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

export function useInboxTickets(filter: InboxFilter, search?: string) {
  const { data: user } = useAuthUser();
  const params = inboxFilterToParams(filter, user?.id);
  const query = useTickets(params);

  return {
    ...query,
    tickets: query.data
      ? filterTicketsClientSide(query.data.data, filter, user?.id, search)
      : [],
    meta: query.data?.meta,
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

export function useAddComment(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (content: string) => ticketsApi.addComment(ticketId, content),
    onSuccess: () => {
      invalidate();
      toast.success('Comment added');
    },
    onError,
  });
}

export function useAddInternalNote(ticketId: string) {
  const { invalidate, onError, toast } = useTicketMutationHandlers(ticketId);
  return useMutation({
    mutationFn: (content: string) => ticketsApi.addInternalNote(ticketId, content),
    onSuccess: () => {
      invalidate();
      toast.success('Internal note added');
    },
    onError,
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
