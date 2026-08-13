import type { Ticket, InboxFilter } from '@/features/tickets/types';
import { Input } from '@/components/ui/input';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { Search, Inbox, Plus, PanelLeftClose, PanelLeftOpen, MessageSquare, Mail, Globe, Cpu, User } from 'lucide-react';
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

function statusStyle(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
    case 'PENDING':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
    case 'IN_PROGRESS':
    case 'OPEN':
    case 'NEW':
      return 'bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

function priorityIndicator(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'bg-amber-600 dark:bg-amber-500';
    case 'HIGH':
      return 'bg-amber-500 dark:bg-amber-400';
    case 'MEDIUM':
      return 'bg-teal-500';
    default:
      return 'bg-slate-400 dark:bg-slate-600';
  }
}

function sourceIcon(source: string) {
  switch (source?.toUpperCase()) {
    case 'WHATSAPP':
      return <MessageSquare className="h-3 w-3 text-teal-600 dark:text-teal-400" />;
    case 'EMAIL':
      return <Mail className="h-3 w-3 text-amber-600 dark:text-amber-400" />;
    case 'WEBCHAT':
      return <Globe className="h-3 w-3 text-teal-500" />;
    case 'API':
      return <Cpu className="h-3 w-3 text-slate-500" />;
    default:
      return <MessageSquare className="h-3 w-3 text-slate-400" />;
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
      <div className="flex h-full w-12 shrink-0 flex-col items-center border-r border-border bg-card/90 py-3">
        <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Expand inbox">
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-84 shrink-0 flex-col border-r border-border bg-card/90">
      {/* Top Header */}
      <div className="border-b border-border p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-xs font-bold border border-amber-500/20">
              {tickets.length}
            </span>
            <h2 className="text-base font-bold tracking-tight text-foreground">Inbox</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {onCreateClick && (
              <Button
                size="sm"
                className="h-8 gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm text-xs font-medium"
                onClick={onCreateClick}
              >
                <Plus className="h-3.5 w-3.5" /> New Ticket
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={toggleTicketList}
              title="Collapse inbox"
            >
              <PanelLeftClose className="h-4 w-4" />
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
            className="pl-9 h-9 text-xs rounded-lg border-border bg-background/80 focus:bg-background focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {filters.map((item) => {
            const isActive = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.hint}
                onClick={() => onFilterChange(item.id)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all border',
                  isActive
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-muted/50 border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ticket Cards List */}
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
            description="Try changing your filters or search query."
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
                  'group relative w-full rounded-xl border p-3.5 text-left transition-all',
                  isSelected
                    ? 'border-amber-500/70 bg-amber-500/10 dark:bg-amber-500/15 shadow-sm ring-1 ring-amber-500/30'
                    : 'border-border/70 bg-background/60 hover:bg-muted/60 hover:border-border',
                )}
              >
                {/* Header Row: ID, Source, Timestamp */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={cn("h-2 w-2 rounded-full shrink-0", priorityIndicator(ticket.priority))} />
                    <span className="font-mono text-xs font-extrabold text-amber-900 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded">
                      #{ticket.ticketNumber}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-semibold uppercase text-muted-foreground">
                      {sourceIcon(ticket.source)}
                      {ticket.source}
                    </span>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
                    {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>

                {/* Title */}
                <div className="mt-1.5 line-clamp-2 text-xs font-semibold tracking-tight text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {ticket.title}
                </div>

                {/* Footer Row: Status Pill & Assignee */}
                <div className="mt-2.5 flex items-center justify-between gap-2 pt-1 border-t border-border/30">
                  <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide', statusStyle(ticket.status))}>
                    {ticket.status.replace(/_/g, ' ')}
                  </span>
                  <div className="flex items-center gap-1 text-[10px]">
                    <User className="h-3 w-3 text-muted-foreground" />
                    {ticket.assignedUserId ? (
                      <span className="font-medium text-foreground">Assigned</span>
                    ) : (
                      <span className="font-semibold italic text-amber-600 dark:text-amber-400">Unassigned</span>
                    )}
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
