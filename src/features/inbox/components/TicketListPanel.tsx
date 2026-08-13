import type { Ticket, InboxFilter } from '@/features/tickets/types';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { Search, Inbox, Plus, PanelLeftClose, PanelLeftOpen, MessageCircle, Mail, Globe, Cpu } from 'lucide-react';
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
  if (priority === 'URGENT' || priority === 'HIGH') return 'danger' as const;
  if (priority === 'MEDIUM') return 'warning' as const;
  return 'secondary' as const;
}

function SourceIcon({ source }: { source?: string }) {
  switch (source?.toUpperCase()) {
    case 'WHATSAPP':
      return <MessageCircle className="h-3 w-3 text-emerald-500 dark:text-emerald-400" />;
    case 'EMAIL':
      return <Mail className="h-3 w-3 text-amber-500 dark:text-amber-400" />;
    case 'WEBCHAT':
      return <Globe className="h-3 w-3 text-teal-500 dark:text-teal-400" />;
    default:
      return <Cpu className="h-3 w-3 text-muted-foreground" />;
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
      <div className="flex h-full w-12 shrink-0 flex-col items-center border-r border-border bg-card dark:bg-slate-950 py-3">
        <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Expand inbox list" className="text-muted-foreground hover:text-foreground">
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-border bg-card/60 dark:bg-slate-950/60 backdrop-blur-xs transition-colors">
      {/* Top Header */}
      <div className="border-b border-border dark:border-slate-800/80 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold tracking-tight text-foreground dark:text-slate-100">Inbox</h2>
            <span className="rounded-full bg-muted dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-border dark:border-slate-700/60">
              {tickets.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onCreateClick && (
              <Button size="sm" onClick={onCreateClick} className="h-7 text-xs gap-1.5 font-semibold">
                <Plus className="h-3.5 w-3.5" /> New
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Collapse inbox list" className="h-7 w-7 text-muted-foreground hover:text-foreground">
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets by ID, name..."
            className="pl-8 h-8 text-xs bg-background dark:bg-slate-900/90 border-border dark:border-slate-800 placeholder:text-muted-foreground focus:border-emerald-500/50"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.hint}
              onClick={() => onFilterChange(item.id)}
              className={cn(
                'rounded-md px-2 py-1 text-[11px] font-medium transition-all duration-150',
                filter === item.id
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold shadow-xs'
                  : 'bg-muted/60 text-muted-foreground dark:bg-slate-900/70 dark:text-slate-400 border border-border dark:border-slate-800/80 hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List Items */}
      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="space-y-2 p-3">
            <Skeleton className="h-20 w-full rounded-lg bg-muted dark:bg-slate-900/70" />
            <Skeleton className="h-20 w-full rounded-lg bg-muted dark:bg-slate-900/70" />
            <Skeleton className="h-20 w-full rounded-lg bg-muted dark:bg-slate-900/70" />
          </div>
        )}
        {isError && !isLoading && (
          <ErrorState
            title="Unable to load tickets"
            description="Please check your connection and retry."
            onRetry={onRetry}
          />
        )}
        {!isLoading && !isError && tickets.length === 0 && (
          <EmptyState
            icon={Inbox}
            title="No tickets found"
            description="No tickets match your filter criteria."
          />
        )}
        <div className="divide-y divide-border dark:divide-slate-800/50">
          {tickets.map((ticket) => {
            const isSelected = selectedId === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelect(ticket.id)}
                className={cn(
                  'relative w-full px-3.5 py-3 text-left transition-all duration-150 group',
                  isSelected
                    ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-l-2 border-l-emerald-500 text-foreground dark:text-slate-100 font-medium'
                    : 'hover:bg-muted/60 dark:hover:bg-slate-900/70 text-foreground/80 dark:text-slate-300',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <SourceIcon source={ticket.source} />
                      <span>#{ticket.ticketNumber}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold text-foreground dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-200 transition">
                      {ticket.title}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant={statusVariant(ticket.status)}>{ticket.status}</Badge>
                  <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider ml-auto">
                    {ticket.source}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
