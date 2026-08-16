import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  ScrollText,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { DateRangePicker } from '@/features/analytics/components/DateRangePicker';
import { getDisplayName } from '@/lib/utils/cn';
import { formatDateTime, formatClientIp, formatDeviceLabel } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { usePermissions } from '@/features/auth/hooks';
import {
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
import {
  appCardClass,
  appHeaderClass,
  appPageBg,
} from '@/features/analytics/utils/styles';
import { AUDIT_LOGS_PAGE_SIZE } from '../api';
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
  const { hasPermission, isAdmin } = usePermissions();
  const canViewAll = isAdmin || hasPermission('reports:read');

  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch, isFetching } = useAuditLogs({
    search: search || undefined,
    action: action || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    page,
    limit: AUDIT_LOGS_PAGE_SIZE,
  });

  const logs = data?.data ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(meta?.totalPages ?? 1, 1);

  if (isLoading) {
    return (
      <div className={cn('flex h-full items-center justify-center', appPageBg)}>
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className={cn('flex h-full min-h-0 flex-col', appPageBg)}>
      <div className={appHeaderClass}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 min-w-0">
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
              <ScrollText className="h-5 w-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                {canViewAll ? 'Activity Logs' : 'My Activity'}
              </h1>
              <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
                {canViewAll
                  ? `${total} log${total !== 1 ? 's' : ''}`
                  : `Your activity · ${total} log${total !== 1 ? 's' : ''}`}
                {isFetching && !isLoading ? ' · updating…' : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 min-w-0">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search summary or email…"
                className={cn('h-10 w-full pl-9', settingsInputClass)}
              />
            </div>
            <Select
              size="default"
              variant="settings"
              className="w-[120px] max-w-[120px] shrink-0"
              value={action}
              onValueChange={(value) => {
                setAction(value);
                setPage(1);
              }}
              options={ACTION_FILTERS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
            />
            <DateRangePicker
              from={dateFrom}
              to={dateTo}
              onChange={(f, t) => {
                setDateFrom(f);
                setDateTo(t);
                setPage(1);
              }}
              className="shrink-0"
            />
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-6xl p-4 md:p-6">
          {logs.length === 0 ? (
            <EmptyState
              icon={ScrollText}
              title={canViewAll ? 'Abhi koi activity log nahi' : 'Abhi koi activity nahi'}
              description={
                canViewAll
                  ? 'Jab employees login karenge ya actions karenge to yahan dikhega.'
                  : 'Jab aap login karenge ya actions karenge to yahan dikhega.'
              }
            />
          ) : (
            <div className={cn(appCardClass, 'overflow-hidden')}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      {canViewAll && <th className="px-4 py-3">Employee</th>}
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Details</th>
                      <th className="px-4 py-3">Device / IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-border/60">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-muted/20">
                        <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600 dark:text-muted-foreground">
                          {formatDateTime(log.createdAt)}
                        </td>
                        {canViewAll && (
                          <td className="px-4 py-3">
                            {log.actor ? (
                              <div>
                                <div className="font-bold text-slate-900 dark:text-foreground">
                                  {getDisplayName(log.actor.firstName, log.actor.lastName, log.actor.email)}
                                </div>
                                <div className="text-xs font-medium text-slate-600 dark:text-muted-foreground">
                                  {log.actor.email}
                                </div>
                              </div>
                            ) : (
                              <span className="font-medium text-slate-600 dark:text-muted-foreground">System</span>
                            )}
                          </td>
                        )}
                        <td className="px-4 py-3">
                          <Badge variant="secondary">
                            {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                          </Badge>
                        </td>
                        <td className="max-w-md px-4 py-3 font-medium text-slate-800 dark:text-foreground">
                          {log.summary}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono text-xs font-bold text-slate-800 dark:text-foreground">
                            {formatClientIp(log.ipAddress)}
                          </div>
                          <div className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-muted-foreground">
                            {formatDeviceLabel(log.userAgent)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {total > 0 && (
        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 md:px-6 dark:border-border dark:bg-card/95">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <span className="text-xs font-bold text-slate-800 tabular-nums dark:text-foreground">
              Page {page} of {totalPages}
              <span className="text-slate-500 font-semibold dark:text-foreground/55"> · {total} logs</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next page
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
