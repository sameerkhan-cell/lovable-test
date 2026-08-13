import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { whatsappApi } from './api';

export const whatsappKeys = {
  myInstance: ['whatsapp', 'my-instance'] as const,
};

export function useMyWhatsAppInstance() {
  return useQuery({
    queryKey: whatsappKeys.myInstance,
    queryFn: () => whatsappApi.getMyInstance(),
    refetchInterval: (query) => {
      const status = query.state.data?.status?.toLowerCase();
      if (!status || status === 'connected') return false;
      return 5000;
    },
  });
}

export function useConnectWhatsApp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => whatsappApi.connect(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whatsappKeys.myInstance });
    },
  });
}

export function useRefreshWhatsAppQr() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => whatsappApi.refreshQr(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whatsappKeys.myInstance });
    },
  });
}

export function useDisconnectWhatsApp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => whatsappApi.disconnect(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whatsappKeys.myInstance });
    },
  });
}
