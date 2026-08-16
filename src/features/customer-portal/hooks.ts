import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError } from '@/lib/api/errors';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { buildOptimisticAttachments } from '@/lib/optimistic/attachments';
import { createOptimisticId } from '@/lib/optimistic/ids';
import { customerPortalApi, type CustomerPortalComment } from './api';

export const customerPortalKeys = {
  all: ['customer-portal'] as const,
  profile: ['customer-portal', 'profile'] as const,
  tickets: ['customer-portal', 'tickets'] as const,
  ticket: (id: string) => ['customer-portal', 'ticket', id] as const,
};

export function useCustomerLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: customerPortalApi.login,
    onSuccess: (data) => {
      customerTokenStorage.setSession(data.accessToken, data.customer);
      navigate('/customer/portal');
    },
  });
}

export function useCustomerLogout() {
  const navigate = useNavigate();

  return () => {
    customerTokenStorage.clear();
    navigate('/login');
  };
}

export function useCustomerProfile() {
  return useQuery({
    queryKey: customerPortalKeys.profile,
    queryFn: () => customerPortalApi.me(),
    enabled: Boolean(customerTokenStorage.getAccessToken()),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateCustomerTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: customerPortalApi.createTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerPortalKeys.tickets });
    },
  });
}

type CustomerTicketCache = Awaited<ReturnType<typeof customerPortalApi.getTicket>>;

export function useSendCustomerComment(ticketId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: { content: string; files?: File[] }) =>
      customerPortalApi.addComment(ticketId, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: customerPortalKeys.ticket(ticketId) });

      const previous = queryClient.getQueryData<CustomerTicketCache>(
        customerPortalKeys.ticket(ticketId),
      );

      const profile = customerTokenStorage.getProfile();
      const optimisticComment: CustomerPortalComment = {
        id: createOptimisticId(),
        type: 'CUSTOMER',
        content: payload.content,
        attachments: buildOptimisticAttachments(payload.files ?? []),
        author: {
          id: profile?.id ?? 'customer',
          name: profile?.displayName ?? 'Customer',
        },
        createdAt: new Date().toISOString(),
      };

      if (previous) {
        queryClient.setQueryData<CustomerTicketCache>(customerPortalKeys.ticket(ticketId), {
          ...previous,
          comments: [...previous.comments, optimisticComment],
        });
      }

      return { previous };
    },
    onError: (error, _payload, context) => {
      if (context?.previous) {
        queryClient.setQueryData(customerPortalKeys.ticket(ticketId), context.previous);
      }
      const friendly = getFriendlyApiError(error);
      toast.error(friendly.title, friendly.description ?? 'Message could not be sent. Please try again.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: customerPortalKeys.ticket(ticketId) });
      queryClient.invalidateQueries({ queryKey: customerPortalKeys.tickets });
    },
  });
}
