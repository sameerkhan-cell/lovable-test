import { useState } from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { formatDateTime } from '@/lib/utils/format';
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
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">WhatsApp Message Logs</h1>
          <p className="text-sm text-muted-foreground">
            Saari inbound aur outbound WhatsApp messages — customer, ticket, aur time ke sath.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search message, customer, ticket..."
            className="max-w-xs"
          />
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as typeof direction)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All directions</option>
            <option value="INBOUND">Inbound (customer)</option>
            <option value="OUTBOUND">Outbound (agent)</option>
          </select>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="max-w-[160px]" />
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="max-w-[160px]" />
        </div>

        {data.data.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 p-12 text-center">
            <MessageCircle className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">Abhi koi WhatsApp message nahi</p>
            <p className="max-w-md text-sm text-muted-foreground">
              WhatsApp connect karein aur customers se baat karein — messages yahan log honge.
            </p>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Direction</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.data.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/30">
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={log.direction === 'INBOUND' ? 'secondary' : 'default'}>
                          {log.direction === 'INBOUND' ? 'Customer →' : 'Agent →'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{log.customer.displayName}</div>
                        <div className="text-xs text-muted-foreground">{log.customer.phone ?? '—'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">#{log.ticket.ticketNumber}</div>
                        <div className="max-w-[160px] truncate text-xs text-muted-foreground">
                          {log.ticket.title}
                        </div>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <p className="line-clamp-2">{log.content}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <p className="text-xs text-muted-foreground">
          Showing {data.data.length} of {data.meta.total} messages
        </p>
      </div>
    </div>
  );
}
