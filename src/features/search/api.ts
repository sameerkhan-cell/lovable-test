import { apiRequest } from '@/lib/api/client';

export interface SearchResults {
  tickets: Array<{
    id: string;
    ticketNumber: string;
    title: string;
    status: string;
    customerName: string;
  }>;
  customers: Array<{
    id: string;
    displayName: string;
    email: string | null;
    phone: string | null;
  }>;
  users: Array<{
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  }>;
}

export const searchApi = {
  global(q: string, limit = 8) {
    const params = new URLSearchParams({ q, limit: String(limit) });
    return apiRequest<SearchResults>(`/search?${params}`);
  },
};
