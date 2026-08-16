import { ApiError } from '@/lib/api/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError, getSendMessageError } from '@/lib/api/errors';
import { createOptimisticId } from '@/lib/optimistic/ids';
import { conversationsApi } from './api';
import type { Message } from './types';

export const conversationKeys = {
  all: ['conversations'] as const,
  messages: (conversationId: string) => ['conversations', conversationId, 'messages'] as const,
};

export function useConversations(search?: string, assignedToMe = true) {
  return useQuery({
    queryKey: [...conversationKeys.all, search ?? '', assignedToMe],
    queryFn: () => conversationsApi.list({ search, assignedToMe }),
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: conversationKeys.messages(conversationId ?? ''),
    queryFn: () => conversationsApi.getMessages(conversationId!),
    enabled: Boolean(conversationId),
  });
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: user } = useAuthUser();

  return useMutation({
    mutationFn: (input: { text: string; visibility?: 'CUSTOMER' | 'INTERNAL' }) =>
      conversationsApi.sendMessage(conversationId, {
        conversationId,
        text: input.text,
        visibility: input.visibility,
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: conversationKeys.messages(conversationId) });
      const previous = queryClient.getQueryData<Message[]>(conversationKeys.messages(conversationId));

      const optimistic: Message = {
        id: createOptimisticId(),
        conversationId,
        direction: 'OUTBOUND',
        senderType: 'AGENT',
        senderId: user?.id ?? null,
        content: input.text,
        contentType: 'text',
        visibility: input.visibility ?? 'CUSTOMER',
        externalId: null,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Message[]>(conversationKeys.messages(conversationId), [
        ...(previous ?? []),
        optimistic,
      ]);

      return { previous };
    },
    onError: (error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(conversationKeys.messages(conversationId), context.previous);
      }
      if (error instanceof ApiError && error.code === 'WHATSAPP_NOT_CONNECTED') {
        toast.error('WhatsApp not connected', 'Connect your WhatsApp in Settings to reply to customers.');
        return;
      }
      const friendly = getFriendlyApiError(error);
      const sendErr = getSendMessageError();
      toast.error(sendErr.title, sendErr.description || friendly.description);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: conversationKeys.messages(conversationId) });
      queryClient.invalidateQueries({ queryKey: conversationKeys.all });
    },
  });
}
