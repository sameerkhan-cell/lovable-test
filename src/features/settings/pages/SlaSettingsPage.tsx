import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { slaApi } from '@/features/sla/api';

export function SlaSettingsPage() {
  const policies = useQuery({ queryKey: ['sla-policies'], queryFn: () => slaApi.listPolicies() });
  const breaches = useQuery({ queryKey: ['sla-breaches'], queryFn: () => slaApi.listBreaches() });

  if (policies.isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">SLA Policies</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Policies</h2>
          {policies.isError ? <ErrorState onRetry={() => policies.refetch()} /> : (
            <pre className="text-xs">{JSON.stringify(policies.data, null, 2)}</pre>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Breaches</h2>
          {breaches.isError ? <ErrorState onRetry={() => breaches.refetch()} /> : (
            <pre className="text-xs">{JSON.stringify(breaches.data, null, 2)}</pre>
          )}
        </Card>
      </div>
    </div>
  );
}
