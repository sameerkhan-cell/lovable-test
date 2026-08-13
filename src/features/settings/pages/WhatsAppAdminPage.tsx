import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { whatsappApi } from '@/features/whatsapp/api';
import { getDisplayName } from '@/lib/utils/cn';

interface InstanceRow {
  instanceName?: string;
  status?: string;
  phoneNumber?: string | null;
  registered?: boolean;
  user?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
}

export function WhatsAppAdminPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['whatsapp-instances'],
    queryFn: () => whatsappApi.listInstances(),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  const rows = (data ?? []) as InstanceRow[];
  const connected = rows.filter((r) => String(r.status).toLowerCase() === 'connected');

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">WhatsApp Instances (Admin)</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Connected employees: <strong>{connected.length}</strong> / {rows.length} instances
      </p>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Total instances</p>
          <p className="text-2xl font-bold">{rows.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Connected</p>
          <p className="text-2xl font-bold text-emerald-600">{connected.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Disconnected</p>
          <p className="text-2xl font-bold">{rows.length - connected.length}</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Instance</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Phone</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  No WhatsApp instances yet
                </td>
              </tr>
            )}
            {rows.map((row, i) => {
              const isConnected = String(row.status).toLowerCase() === 'connected';
              const name = row.user
                ? getDisplayName(row.user.firstName, row.user.lastName, row.user.email)
                : '—';
              return (
                <tr key={i} className="border-b">
                  <td className="px-4 py-3">
                    <div className="font-medium">{name}</div>
                    <div className="text-xs text-muted-foreground">{row.user?.email ?? 'Unassigned'}</div>
                  </td>
                  <td className="px-4 py-3">{row.instanceName ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={isConnected ? 'success' : 'secondary'}>
                      {row.status ?? '—'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{row.phoneNumber ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
