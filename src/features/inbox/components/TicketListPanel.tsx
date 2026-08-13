import type { Ticket, InboxFilter } from '@/features/tickets/types';
import { Input } from '@/components/ui/input';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { Search, Inbox, Plus, PanelLeftClose, PanelLeftOpen, MessageSquare, Mail, Globe, Ticket as TicketIcon } from 'lucide-react';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { Button } from '@/components/ui/button';

const filters: { id: InboxFilter; label: string; hint?: string }[] = [
  { id: 'team', label: 'All', hint: 'Visible to all employees and admins' },
  { id: 'my', label: 'Mine' },
  { id: 'unassigned', label: 'Unassigned' },
  { id: 'open', label: 'Open' },
  { id: 'pending', label: 'Pending' },
  { id: 'resolved', label: 'Resolved' },
];

function statusColor(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'IN_PROGRESS':
      return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20';
    default:
      return 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/20';
  }
}

function priorityBorder(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'border-l-rose-500';
    case 'HIGH':
      return 'border-l-amber-500';
    case 'MEDIUM':
      return 'border-l-blue-500';
    default:
      return 'border-l-slate-300 dark:border-l-slate-700';
  }
}

function sourceIcon(source: string) {
  switch (source?.toUpperCase()) {
    case 'WHATSAPP':
      return <MessageSquare className="h-3 w-3 text-emerald-500" />;
    case 'EMAIL':
      return <Mail className="h-3 w-3 text-indigo-500" />;
    case 'WEBCHAT':
      return <Globe className="h-3 w-3 text-cyan-500" />;
    default:
      return <TicketIcon className="h-3 w-3 text-slate-400" />;
  }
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
      <div className="flex h-full w-12 shrink-0 flex-col items-center border-r border-border bg-card/70 backdrop-blur-md py-3">
        <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Expand inbox">
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-84 shrink-0 flex-col border-r border-border bg-card/80 backdrop-blur-md">
      {/* Header & Controls */}
      <div className="border-b border-border p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xs">
              {tickets.length}
            </div>
            <h2 className="text-base font-bold tracking-tight">Inbox</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {onCreateClick && (
              <Button size="sm" className="h-8 gap-1 rounded-lg shadow-sm" onClick={onCreateClick}>
                <Plus className="h-3.5 w-3.5" /> New Ticket
              </Button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleTicketList} title="Collapse inbox">
              <PanelLeftClose className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, #ID..."
            className="pl-9 h-9 text-xs rounded-lg border-border/80 bg-background/60 focus:bg-background"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.hint}
              onClick={() => onFilterChange(item.id)}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11px] font-medium transition-all',
                filter === item.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List */}
      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="space-y-2.5 p-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        )}

        {isError && !isLoading && (
          <ErrorState
            title="Unable to load inbox"
            description="Check connection and retry."
            onRetry={onRetry}
          />
        )}

        {!isLoading && !isError && tickets.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No tickets found"
            description="Try changing your filters or search."
          />
        )}

        <div className="p-2 space-y-1.5">
          {tickets.map((ticket) => {
            const isSelected = selectedId === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelect(ticket.id)}
                className={cn(
                  'group relative w-full rounded-xl border p-3 text-left transition-all border-l-4',
                  priorityBorder(ticket.priority),
                  isSelected
                    ? 'border-primary/50 bg-primary/10 shadow-sm dark:bg-primary/15'
                    : 'border-border/60 bg-background/50 hover:bg-muted/80 hover:border-border',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-primary">
                      #{ticket.ticketNumber}
                    </span>
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground/80 flex items-center gap-1">
                      {sourceIcon(ticket.source)}
                      {ticket.source}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
                    {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>

                <div className="mt-1 truncate text-xs font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                  {ticket.title}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-medium', statusColor(ticket.status))}>
                      {ticket.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  {ticket.assignedUserId ? (
                    <span className="truncate text-[10px] text-muted-foreground">
                      Assigned
                    </span>
                  ) : (
                    <span className="text-[10px] italic text-amber-500/90 font-medium">Unassigned</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
