import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { SocketProvider } from '@/lib/socket/SocketProvider';
import { FeatureFlagsProvider } from '@/lib/features/FeatureFlagsProvider';
import { LayoutPreferencesProvider } from '@/lib/layout/LayoutPreferencesProvider';
import { ApiError } from '@/lib/api/client';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && (error.status === 429 || error.code === 'RATE_LIMIT_EXCEEDED')) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <SocketProvider>
          <FeatureFlagsProvider>
            <LayoutPreferencesProvider>{children}</LayoutPreferencesProvider>
          </FeatureFlagsProvider>
        </SocketProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
