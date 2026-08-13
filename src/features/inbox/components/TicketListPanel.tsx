import type { Ticket, InboxFilter } from '@/features/tickets/types';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { Search, Inbox, Plus, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { Button } from '@/components/ui/button';

const filters: { id: InboxFilter; label: string; hint?: string }[] = [
  { id: 'team', label: 'All tickets', hint: 'Visible to all employees and admins' },
  { id: 'my', label: 'My tickets' },
  { id: 'unassigned', label: 'Unassigned' },
  { id: 'open', label: 'Open' },
  { id: 'pending', label: 'Pending' },
  { id: 'resolved', label: 'Resolved' },
];

function statusVariant(status: string) {
  if (['RESOLVED', 'CLOSED'].includes(status)) return 'success' as const;
  if (['WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL'].includes(status)) return 'warning' as const;
  return 'secondary' as const;
}

function priorityVariant(priority: string) {
  if (priority === 'URGENT') return 'danger' as const;
  if (priority === 'HIGH') return 'warning' as const;
  return 'secondary' as const;
}

export function TicketListPanel({
  tickets,
  selectedId,
  filter,
  search,
  onSearchChange,
  onFilterChange,
  onSelect,
  isLoading,
  isError,
  onRetry,
  onCreateClick,
  collapsed = false,
}: {
  tickets: Ticket[];
  selectedId: string | null;
  filter: InboxFilter;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: InboxFilter) => void;
  onSelect: (ticketId: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onCreateClick?: () => void;
  collapsed?: boolean;
}) {
  const { toggleTicketList } = useLayoutPreferences();

  if (collapsed) {
    return (
      <div className="flex h-full w-10 shrink-0 flex-col items-center border-r border-border bg-card py-2">
        <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Expand inbox">
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-border bg-card">
      <div className="border-b border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Inbox</h2>
          <div className="flex items-center gap-1">
            {onCreateClick && (
              <Button size="sm" onClick={onCreateClick}>
                <Plus className="h-4 w-4" /> New
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Collapse inbox">
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets..."
            className="pl-8"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.hint}
              onClick={() => onFilterChange(item.id)}
              className={cn(
                'rounded-md px-2 py-1 text-xs transition',
                filter === item.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {filter !== 'team' && (
          <p className="mt-2 text-[10px] text-muted-foreground">
            Filtered view — select <strong>All tickets</strong> to see every team ticket.
          </p>
        )}
      </div>
      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="space-y-2 p-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {isError && !isLoading && (
          <ErrorState
            title="Unable to load inbox"
            description="Check your connection and try again."
            onRetry={onRetry}
          />
        )}
        {!isLoading && !isError && tickets.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No tickets found"
            description="Try a different filter or wait for new customer messages."
          />
        )}
        <div className="divide-y divide-border">
          {tickets.map((ticket) => (
            <button
              key={ticket.id}
              type="button"
              onClick={() => onSelect(ticket.id)}
              className={cn(
                'w-full px-3 py-3 text-left transition hover:bg-muted/60',
                selectedId === ticket.id && 'bg-accent',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-primary">#{ticket.ticketNumber}</div>
                  <div className="truncate text-sm font-medium">{ticket.title}</div>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatRelativeTime(ticket.updatedAt)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant={statusVariant(ticket.status)}>{ticket.status}</Badge>
                <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
                <Badge variant="secondary">{ticket.source}</Badge>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
