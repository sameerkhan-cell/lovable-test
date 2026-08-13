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
      return <MessageCircle className="h-3 w-3 text-emerald-400" />;
    case 'EMAIL':
      return <Mail className="h-3 w-3 text-amber-400" />;
    case 'WEBCHAT':
      return <Globe className="h-3 w-3 text-teal-400" />;
    default:
      return <Cpu className="h-3 w-3 text-slate-400" />;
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
      <div className="flex h-full w-12 shrink-0 flex-col items-center border-r border-slate-800 bg-slate-950 py-3">
        <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Expand inbox list" className="text-slate-400 hover:text-white">
          <PanelLeftOpen className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950/60 backdrop-blur-xs">
      {/* Top Header */}
      <div className="border-b border-slate-800/80 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold tracking-tight text-slate-100">Inbox</h2>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400 border border-slate-700/60">
              {tickets.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onCreateClick && (
              <Button size="sm" onClick={onCreateClick} className="h-7 text-xs gap-1.5 font-semibold">
                <Plus className="h-3.5 w-3.5" /> New
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={toggleTicketList} title="Collapse inbox list" className="h-7 w-7 text-slate-400 hover:text-white">
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets by ID, name..."
            className="pl-8 h-8 text-xs bg-slate-900/90 border-slate-800 placeholder:text-slate-500 focus:border-emerald-500/50"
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
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-xs'
                  : 'bg-slate-900/70 text-slate-400 border border-slate-800/80 hover:bg-slate-800 hover:text-slate-200',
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
            <Skeleton className="h-20 w-full rounded-lg bg-slate-900/70" />
            <Skeleton className="h-20 w-full rounded-lg bg-slate-900/70" />
            <Skeleton className="h-20 w-full rounded-lg bg-slate-900/70" />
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
        <div className="divide-y divide-slate-800/50">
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
                    ? 'bg-emerald-950/30 border-l-2 border-l-emerald-400 text-slate-100'
                    : 'hover:bg-slate-900/70 text-slate-300',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-400">
                      <SourceIcon source={ticket.source} />
                      <span>#{ticket.ticketNumber}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold text-slate-100 group-hover:text-emerald-200 transition">
                      {ticket.title}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant={statusVariant(ticket.status)}>{ticket.status}</Badge>
                  <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
                  <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider ml-auto">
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
