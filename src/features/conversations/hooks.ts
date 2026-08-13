import { ApiError } from '@/lib/api/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError, getSendMessageError } from '@/lib/api/errors';
import { conversationsApi } from './api';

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

  return useMutation({
    mutationFn: (input: { text: string; visibility?: 'CUSTOMER' | 'INTERNAL' }) =>
      conversationsApi.sendMessage(conversationId, {
        conversationId,
        text: input.text,
        visibility: input.visibility,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationKeys.messages(conversationId) });
      queryClient.invalidateQueries({ queryKey: conversationKeys.all });
      toast.success('Message sent');
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'WHATSAPP_NOT_CONNECTED') {
        toast.error('WhatsApp not connected', 'Connect your WhatsApp in Settings to reply to customers.');
        return;
      }
      const friendly = getFriendlyApiError(error);
      const sendErr = getSendMessageError();
      toast.error(sendErr.title, sendErr.description || friendly.description);
    },
  });
}
