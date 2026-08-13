import { useState } from 'react';
import { Loader2, ScrollText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { getDisplayName } from '@/lib/utils/cn';
import { formatDateTime } from '@/lib/utils/format';
import { useAuditLogs } from '../hooks';
import { AUDIT_ACTION_LABELS } from '../types';

const ACTION_FILTERS = [
  { value: '', label: 'All actions' },
  { value: 'USER_LOGIN', label: 'Logins' },
  { value: 'USER_CREATED', label: 'Employee created' },
  { value: 'USER_UPDATED', label: 'Employee updated' },
  { value: 'USER_DEACTIVATED', label: 'Employee deactivated' },
  { value: 'ROLE_CREATED', label: 'Role created' },
  { value: 'INVITE_SENT', label: 'Invite sent' },
  { value: 'CUSTOMER_CREATED', label: 'Customer created' },
  { value: 'TICKET_CREATED', label: 'Ticket created' },
  { value: 'WHATSAPP_MESSAGE_SENT', label: 'WhatsApp sent' },
];

export function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data, isLoading, isError, refetch } = useAuditLogs({
    search: search || undefined,
    action: action || undefined,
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
          <h1 className="text-2xl font-bold">Employee Activity Logs</h1>
          <p className="text-sm text-muted-foreground">
            Har employee ne kya action liya — login, customer add, ticket, role, invite sab yahan.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search summary or email..."
            className="max-w-xs"
          />
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {ACTION_FILTERS.map((item) => (
              <option key={item.value || 'all'} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="max-w-[160px]" />
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="max-w-[160px]" />
        </div>

        {data.data.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 p-12 text-center">
            <ScrollText className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">Abhi koi activity log nahi</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Jab employees login karenge ya actions karenge (customer add, ticket, invite) to yahan dikhega.
            </p>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.data.map((log) => (
                    <tr key={log.id} className="hover:bg-muted/30">
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        {log.actor ? (
                          <div>
                            <div className="font-medium">
                              {getDisplayName(log.actor.firstName, log.actor.lastName, log.actor.email)}
                            </div>
                            <div className="text-xs text-muted-foreground">{log.actor.email}</div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">System</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary">
                          {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                        </Badge>
                      </td>
                      <td className="max-w-md px-4 py-3">{log.summary}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{log.ipAddress ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <p className="text-xs text-muted-foreground">
          Showing {data.data.length} of {data.meta.total} log entries
        </p>
      </div>
    </div>
  );
}
