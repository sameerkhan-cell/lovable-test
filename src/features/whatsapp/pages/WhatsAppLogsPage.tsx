import { useState } from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { formatDateTime } from '@/lib/utils/format';
import {
  SettingsCard,
  SettingsEmpty,
  SettingsHeader,
  SettingsHelp,
  SettingsPage,
  SettingsTableWrap,
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
import { useWhatsAppMessageLogs } from '../logs-hooks';

export function WhatsAppLogsPage() {
  const [search, setSearch] = useState('');
  const [direction, setDirection] = useState<'INBOUND' | 'OUTBOUND' | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data, isLoading, isError, refetch } = useWhatsAppMessageLogs({
    search: search || undefined,
    direction: direction || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    limit: 100,
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <SettingsPage wide>
      <SettingsHeader
        icon={MessageCircle}
        title="WhatsApp Message Logs"
        description="Saari inbound aur outbound WhatsApp messages — customer, ticket, aur time ke sath."
      />

      <SettingsCard title="Filters">
        <div className="flex flex-wrap gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search message, customer, ticket..."
            className={`max-w-xs ${settingsInputClass}`}
          />
          <Select
            variant="settings"
            className="max-w-[200px]"
            value={direction}
            onValueChange={(value) => setDirection(value as typeof direction)}
            options={[
              { value: '', label: 'All directions' },
              { value: 'INBOUND', label: 'Inbound (customer)' },
              { value: 'OUTBOUND', label: 'Outbound (agent)' },
            ]}
          />
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className={`max-w-[160px] ${settingsInputClass}`}
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className={`max-w-[160px] ${settingsInputClass}`}
          />
        </div>
      </SettingsCard>

      {data.data.length === 0 ? (
        <SettingsEmpty
          icon={MessageCircle}
          title="Abhi koi WhatsApp message nahi"
          description="WhatsApp connect karein aur customers se baat karein — messages yahan log honge."
        />
      ) : (
        <SettingsCard title="Messages" description={`Showing ${data.data.length} of ${data.meta.total}`}>
          <SettingsTableWrap>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Direction</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-border/60">
                  {data.data.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-muted/20">
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 dark:text-muted-foreground">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={log.direction === 'INBOUND' ? 'secondary' : 'warning'}>
                          {log.direction === 'INBOUND' ? 'Customer →' : 'Agent →'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-foreground">{log.customer.displayName}</div>
                        <div className="text-xs font-medium text-slate-600 dark:text-muted-foreground">
                          {log.customer.phone ?? '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-foreground">#{log.ticket.ticketNumber}</div>
                        <div className="max-w-[160px] truncate text-xs font-medium text-slate-600 dark:text-muted-foreground">
                          {log.ticket.title}
                        </div>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <p className="line-clamp-2 font-medium text-slate-800 dark:text-foreground">{log.content}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsTableWrap>
        </SettingsCard>
      )}

      <SettingsHelp>Showing {data.data.length} of {data.meta.total} messages</SettingsHelp>
    </SettingsPage>
  );
}
