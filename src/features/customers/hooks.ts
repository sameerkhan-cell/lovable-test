import { useQuery } from '@tanstack/react-query';
import { customersApi } from './api';

export const customerKeys = {
  list: (search?: string) => ['customers', 'list', search ?? ''] as const,
  detail360: (id: string) => ['customers', '360', id] as const,
  conversations: (id: string) => ['customers', 'conversations', id] as const,
};

export function useCustomers(search?: string) {
  return useQuery({
    queryKey: customerKeys.list(search),
    queryFn: () => customersApi.list({ search, limit: 50 }),
  });
}

export function useCustomer360(customerId: string | null) {
  return useQuery({
    queryKey: customerKeys.detail360(customerId ?? ''),
    queryFn: () => customersApi.get360(customerId!),
    enabled: Boolean(customerId),
  });
}

export function useCustomerConversations(customerId: string | null) {
  return useQuery({
    queryKey: customerKeys.conversations(customerId ?? ''),
    queryFn: () => customersApi.getConversations(customerId!),
    enabled: Boolean(customerId),
  });
}
