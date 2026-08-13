import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { useAnalyticsDashboard } from '../hooks';

export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useAnalyticsDashboard();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  const tickets = (data?.tickets as Record<string, unknown>) ?? {};
  const ticketStats = (tickets.tickets as Record<string, number>) ?? {};
  const agents = (data?.agents as unknown[]) ?? [];

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Admin overview — tickets, agents, teams</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(ticketStats).map(([k, v]) => (
            <Card key={k} className="p-4">
              <p className="text-xs uppercase text-muted-foreground">{k}</p>
              <p className="mt-1 text-2xl font-bold">{v}</p>
            </Card>
          ))}
        </div>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Agent performance snapshot</h2>
          <div className="space-y-2">
            {(agents as Array<Record<string, unknown>>).map((a) => (
              <div key={String(a.agentId)} className="flex justify-between rounded-lg border p-3 text-sm">
                <span>{String(a.name)}</span>
                <span className="text-muted-foreground">
                  {String(a.ticketsHandled)} tickets · {String(a.ticketsOpen)} open
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
