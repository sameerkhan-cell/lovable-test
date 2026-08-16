import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ConfirmDialogProvider } from '@/components/feedback/ConfirmDialogProvider';
import { SocketProvider } from '@/lib/socket/SocketProvider';
import { FeatureFlagsProvider } from '@/lib/features/FeatureFlagsProvider';
import { WorkspaceProvider } from '@/lib/workspaces/WorkspaceProvider';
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
          <ConfirmDialogProvider>
          <SocketProvider>
            <FeatureFlagsProvider>
              <WorkspaceProvider>
                <LayoutPreferencesProvider>{children}</LayoutPreferencesProvider>
              </WorkspaceProvider>
            </FeatureFlagsProvider>
          </SocketProvider>
          </ConfirmDialogProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
