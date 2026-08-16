import { useQuery } from '@tanstack/react-query';
import { customersApi } from './api';

export const customerKeys = {
  list: (search?: string, page?: number) => ['customers', 'list', search ?? '', page ?? 1] as const,
  detail360: (id: string) => ['customers', '360', id] as const,
  conversations: (id: string) => ['customers', 'conversations', id] as const,
};

export function useCustomers(search?: string, page = 1) {
  return useQuery({
    queryKey: customerKeys.list(search, page),
    queryFn: () => customersApi.list({ search, page, limit: 24 }),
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
