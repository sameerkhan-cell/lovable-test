import { Inbox, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/feedback/states';
import { formatDisplayDate, formatDisplayTime } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { CustomerPortalTicket } from '../api';
import {
  OPEN_STATUSES,
  type PortalTicketFilter,
  formatPortalStatus,
  portalFilterCountClass,
  portalFilterPillClass,
  portalStatusClass,
} from '../portal-theme';

const filters: { id: PortalTicketFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'resolved', label: 'Resolved' },
];

export function CustomerTicketListPanel({
  tickets,
  allTickets,
  selectedId,
  filter,
  search,
  onSearchChange,
  onFilterChange,
  onSelect,
  isLoading,
}: {
  tickets: CustomerPortalTicket[];
  allTickets: CustomerPortalTicket[];
  selectedId: string | null;
  filter: PortalTicketFilter;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: PortalTicketFilter) => void;
  onSelect: (ticketId: string) => void;
  isLoading?: boolean;
}) {
  const openCount = allTickets.filter((t) => OPEN_STATUSES.has(t.status)).length;
  const resolvedCount = allTickets.length - openCount;

  const counts: Record<PortalTicketFilter, number> = {
    all: allTickets.length,
    open: openCount,
    resolved: resolvedCount,
  };

  return (
    <div className="flex h-full w-84 shrink-0 flex-col border-r border-border bg-card/90">
      <div className="border-b border-border p-3.5 space-y-3">
        <div className="flex items-center gap-2.5">
          <Badge
            variant="warning"
            className="h-7 min-w-7 shrink-0 justify-center rounded-md border border-amber-500/40 px-2 text-sm font-bold tabular-nums"
          >
            {isLoading ? '…' : allTickets.length}
          </Badge>
          <h2 className="text-base font-bold text-foreground">My tickets</h2>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, #ID…"
            className="pl-9 h-9 text-xs rounded-lg border-border bg-background/80"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {filters.map((item) => {
            const isActive = filter === item.id;
            const count = counts[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterChange(item.id)}
                className={portalFilterPillClass(isActive)}
              >
                <span>{item.label}</span>
                <span className={portalFilterCountClass(isActive)}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="space-y-2.5 p-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        )}

        {!isLoading && tickets.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No tickets yet"
            description="When support opens a ticket for you, it will appear here."
          />
        )}

        <div className="p-2 space-y-2">
          {tickets.map((ticket) => {
            const isSelected = selectedId === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelect(ticket.id)}
                className={cn(
                  'group/card relative flex w-full min-h-[96px] flex-col rounded-xl border p-3 text-left transition-all cursor-pointer',
                  isSelected
                    ? 'border-amber-500/80 bg-amber-500/10 dark:bg-amber-500/15 shadow-2xs ring-1 ring-amber-500/40'
                    : 'border-border/70 bg-background/70 hover:bg-muted/60 hover:border-amber-500/30',
                )}
              >
                <span className="font-mono text-xs font-semibold text-foreground tracking-tight">
                  #{ticket.ticketNumber}
                </span>

                <div className="flex flex-1 items-center py-2 pl-2 pr-1">
                  <span
                    className="line-clamp-2 text-xs font-semibold text-foreground transition-colors group-hover/card:text-amber-600 dark:group-hover/card:text-amber-400"
                  >
                    {ticket.title}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2 border-t border-border/40 pt-2">
                  <span
                    className={cn(
                      'rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase shrink-0',
                      portalStatusClass(ticket.status),
                    )}
                  >
                    {formatPortalStatus(ticket.status)}
                  </span>
                  <div className="text-right text-[10px] leading-tight tabular-nums">
                    <span className="font-bold text-foreground">{formatDisplayDate(ticket.updatedAt)}</span>
                    <span className="mt-0.5 block font-semibold text-amber-700 dark:text-amber-400">
                      {formatDisplayTime(ticket.updatedAt)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
