import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { SocketProvider } from '@/lib/socket/SocketProvider';
import { FeatureFlagsProvider } from '@/lib/features/FeatureFlagsProvider';
import { LayoutPreferencesProvider } from '@/lib/layout/LayoutPreferencesProvider';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <SocketProvider>
            <FeatureFlagsProvider>
              <LayoutPreferencesProvider>{children}</LayoutPreferencesProvider>
            </FeatureFlagsProvider>
          </SocketProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
