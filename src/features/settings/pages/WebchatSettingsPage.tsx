import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { webchatApi } from '@/features/webchat/api';

export function WebchatSettingsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['webchat-widgets'],
    queryFn: () => webchatApi.listWidgets(),
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">Web Chat Widgets</h1>
      <p className="mb-6 text-sm text-muted-foreground">Live chat widgets for your website customers</p>
      <Card className="p-5">
        <pre className="text-xs">{JSON.stringify(data, null, 2)}</pre>
      </Card>
      <p className="mt-4 text-sm text-muted-foreground">
        Public chat page: <a href="/chat" className="text-primary">/chat</a>
      </p>
    </div>
  );
}
