import { useQuery } from '@tanstack/react-query';
import { Loader2, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { whatsappApi } from '@/features/whatsapp/api';
import { getDisplayName } from '@/lib/utils/cn';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
  SettingsStatCard,
  SettingsTableWrap,
} from '@/features/settings/components/settings-ui';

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
      <div className="flex h-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  const rows = (data ?? []) as InstanceRow[];
  const connected = rows.filter((r) => String(r.status).toLowerCase() === 'connected');

  return (
    <SettingsPage wide>
      <SettingsHeader
        icon={MessageCircle}
        title="WhatsApp Instances (Admin)"
        description={`Connected employees: ${connected.length} / ${rows.length} instances`}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <SettingsStatCard label="Total instances" value={rows.length} />
        <SettingsStatCard
          label="Connected"
          value={connected.length}
          accent="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
        />
        <SettingsStatCard label="Disconnected" value={rows.length - connected.length} />
      </div>

      <SettingsCard title="All instances" description="Employee WhatsApp connections across the organization">
        <SettingsTableWrap>
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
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
                  <td colSpan={4} className="px-4 py-10 text-center font-medium text-slate-600 dark:text-muted-foreground">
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
                  <tr key={i} className="border-b border-slate-100 last:border-0 dark:border-border/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-foreground">{name}</div>
                      <div className="text-xs font-medium text-slate-600 dark:text-muted-foreground">
                        {row.user?.email ?? 'Unassigned'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-foreground">
                      {row.instanceName ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={isConnected ? 'success' : 'secondary'}>
                        {row.status ?? '—'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-foreground">
                      {row.phoneNumber ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </SettingsTableWrap>
      </SettingsCard>
    </SettingsPage>
  );
}
