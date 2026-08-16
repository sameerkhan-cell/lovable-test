import { useState, useEffect } from 'react';
import type { Ticket, InboxFilter } from '@/features/tickets/types';
import { useDeleteTicket, useUpdateTicket } from '@/features/tickets/hooks';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea, Skeleton } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { channelLabel } from '@/lib/utils/format';
import { Search, Inbox, Plus, PanelLeftClose, PanelLeftOpen, MessageSquare, Mail, Globe, Cpu, Edit3, X, Trash2 } from 'lucide-react';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { useWorkspace } from '@/lib/workspaces/WorkspaceProvider';
import { usePermissions } from '@/features/auth/hooks';
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog';
import { AssignedAgentsBadge } from '@/features/tickets/components/AssignedAgentsBadge';
import { buildAssignedPeople } from '@/features/tickets/utils/assigned-people';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { Select } from '@/components/ui/select';

const STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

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
      return 'bg-white text-slate-900 border-slate-400 font-semibold shadow-2xs dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
    case 'PENDING':
      return 'bg-slate-600 text-white border-slate-600 font-semibold shadow-2xs';
    case 'IN_PROGRESS':
    case 'OPEN':
      return 'bg-amber-600 text-white font-semibold border-amber-600 shadow-2xs';
    case 'NEW':
      return 'bg-amber-500 text-white border-amber-500 font-semibold shadow-2xs';
    case 'REOPENED':
      return 'bg-orange-600 text-white border-orange-600 font-semibold shadow-2xs';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

function sourceIcon(source: string) {
  switch (source?.toUpperCase()) {
    case 'WHATSAPP':
      return <MessageSquare className="h-3 w-3 text-muted-foreground shrink-0" />;
    case 'EMAIL':
      return <Mail className="h-3 w-3 text-muted-foreground shrink-0" />;
    case 'WEBCHAT':
      return <Globe className="h-3 w-3 text-muted-foreground shrink-0" />;
    case 'API':
    case 'DIRECT':
      return <Cpu className="h-3 w-3 text-muted-foreground shrink-0" />;
    default:
      return <MessageSquare className="h-3 w-3 text-muted-foreground shrink-0" />;
  }
}

{/* Quick Edit Ticket Card Modal */}
function QuickEditTicketModal({
  ticket,
  onClose,
  onDeleted,
}: {
  ticket: Ticket | null;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const update = useUpdateTicket(ticket?.id ?? '');
  const deleteTicket = useDeleteTicket(ticket?.id ?? '');
  const confirm = useConfirm();
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('OPEN');
  const [priority, setPriority] = useState('MEDIUM');

  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title);
      setStatus(ticket.status);
      setPriority(ticket.priority);
    }
  }, [ticket]);

  if (!ticket) return null;

  const handleSave = () => {
    if (!title.trim()) return;
    update.mutate(
      { title: title.trim(), status, priority },
      { onSuccess: () => onClose() },
    );
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Delete ticket?',
      description: 'This ticket and its history will be permanently deleted.',
      confirmLabel: 'Delete ticket',
    });
    if (!ok) return;
    deleteTicket.mutate(undefined, {
      onSuccess: () => {
        onClose();
        onDeleted?.();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={onClose}>
      <Card
        className="w-full max-w-md p-5 bg-card border-border shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-muted/80 text-foreground border border-border/80 font-mono text-xs font-semibold px-2.5 py-1">
              #{ticket.ticketNumber}
            </span>
            <h3 className="font-semibold text-sm text-foreground">Quick Edit Ticket</h3>
          </div>
          <button type="button" className="text-muted-foreground hover:text-foreground cursor-pointer" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-foreground block mb-1">Ticket Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-xs font-normal"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-foreground block mb-1">Status</label>
              <Select
                size="sm"
                value={status}
                onValueChange={setStatus}
                options={STATUSES.map((s) => ({
                  value: s,
                  label: s.replace(/_/g, ' '),
                }))}
              />
            </div>

            <div>
              <label className="font-semibold text-foreground block mb-1">Priority</label>
              <Select
                size="sm"
                value={priority}
                onValueChange={setPriority}
                options={PRIORITIES.map((p) => ({ value: p, label: p }))}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={handleDelete}
            disabled={deleteTicket.isPending}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleteTicket.isPending ? 'Deleting...' : 'Delete'}
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs font-medium" onClick={onClose}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="h-8 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
              onClick={handleSave}
              disabled={update.isPending}
            >
              {update.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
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
  onTicketDeleted,
  collapsed = false,
  filterCounts,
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
  onTicketDeleted?: () => void;
  collapsed?: boolean;
  filterCounts?: Record<InboxFilter, number>;
}) {
  const { toggleTicketList } = useLayoutPreferences();
  const { workspaces, activeWorkspace, activeWorkspaceId, setActiveWorkspaceId } = useWorkspace();
  const { hasPermission, isAdmin } = usePermissions();
  const canCreateWorkspace = isAdmin || hasPermission('workspaces:create');
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const ticketCount = tickets.length;
  const workspaceTitle = activeWorkspace
    ? activeWorkspace.customerName
      ? `${activeWorkspace.customerName} — ${activeWorkspace.name}`
      : activeWorkspace.name
    : 'Inbox';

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
    <>
      <div className="flex h-full w-84 shrink-0 flex-col border-r border-border bg-card/90">
        {/* Top Header */}
        <div className="border-b border-border p-3.5 space-y-3">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Client workspace
            </label>
            <Select
              size="sm"
              className="w-full"
              value={activeWorkspaceId ?? ''}
              onValueChange={setActiveWorkspaceId}
              searchable
              searchPlaceholder="Search workspace…"
              options={workspaces.map((ws) => ({
                value: ws.id,
                label: `${ws.customerName ? `${ws.customerName} — ${ws.name}` : ws.name} (${ws.openTicketCount} open)`,
              }))}
            />
            {canCreateWorkspace && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-full text-xs font-semibold"
                onClick={() => setShowCreateWorkspace(true)}
              >
                + New client workspace
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Badge
                variant="warning"
                className="h-7 min-w-7 shrink-0 justify-center rounded-md border border-amber-500/40 px-2 text-sm font-bold tabular-nums leading-none shadow-none"
                aria-label={`${ticketCount} tickets`}
              >
                {isLoading ? '…' : ticketCount}
              </Badge>
              <h2
                className="min-w-0 truncate text-base font-bold leading-none tracking-tight text-foreground"
                title={workspaceTitle}
              >
                {workspaceTitle}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {onCreateClick && (
                <Button
                  size="sm"
                  className="h-8 gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-xs text-xs font-semibold"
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
              className="pl-9 h-9 text-xs rounded-lg border-border bg-background/80 focus:bg-background focus:ring-1 focus:ring-amber-500 font-normal"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1 pt-0.5">
            {filters.map((item) => {
              const isActive = filter === item.id;
              const count = filterCounts?.[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.hint}
                  onClick={() => onFilterChange(item.id)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all border cursor-pointer inline-flex items-center gap-1',
                    isActive
                      ? 'bg-amber-600 text-white border-amber-600 font-semibold shadow-xs'
                      : 'bg-muted/50 border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span>{item.label}</span>
                  {typeof count === 'number' && (
                    <span
                      className={cn(
                        'min-w-[1.125rem] rounded px-1 text-[10px] font-bold tabular-nums leading-none',
                        isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800',
                      )}
                    >
                      {count}
                    </span>
                  )}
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
                <div
                  key={ticket.id}
                  onClick={() => onSelect(ticket.id)}
                  className={cn(
                    'group/card relative w-full rounded-xl border p-3 text-left transition-all cursor-pointer',
                    isSelected
                      ? 'border-amber-500/80 bg-amber-500/10 dark:bg-amber-500/15 shadow-2xs ring-1 ring-amber-500/40'
                      : 'border-border/70 bg-background/70 hover:bg-muted/60 hover:border-amber-500/30',
                  )}
                >
                  {/* Header Row: ID, Source, Timestamp, Quick Edit */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {/* Mono Ticket ID */}
                      <span className="font-mono text-xs font-semibold text-foreground tracking-tight shrink-0">
                        #{ticket.ticketNumber}
                      </span>

                      {/* Source Label */}
                      <span className="flex items-center gap-1 text-[10px] font-medium uppercase text-muted-foreground bg-muted/60 border border-border/60 px-1.5 py-0.5 rounded shrink-0">
                        {sourceIcon(ticket.source)}
                        {channelLabel(ticket.source)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-normal text-muted-foreground">
                        {formatRelativeTime(ticket.updatedAt)}
                      </span>

                      {/* Quick Edit Card Button */}
                      <button
                        type="button"
                        title="Quick Edit Ticket"
                        className="opacity-0 group-hover/card:opacity-100 p-1 text-muted-foreground hover:text-amber-600 hover:bg-amber-500/10 rounded transition-all cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingTicket(ticket);
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="mt-1.5 line-clamp-2 text-xs font-semibold tracking-tight text-foreground group-hover/card:text-amber-600 dark:group-hover/card:text-amber-400 transition-colors">
                    {ticket.title}
                  </div>

                  {/* Footer Row: Status Badge & Assignee */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-border/40">
                    <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase', statusStyle(ticket.status))}>
                      {ticket.status.replace(/_/g, ' ')}
                    </span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <AssignedAgentsBadge
                        people={buildAssignedPeople(ticket.assignee, ticket.participants, ticket.createdBy)}
                        size="sm"
                        showName={false}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      <CreateWorkspaceDialog
        open={showCreateWorkspace}
        onClose={() => setShowCreateWorkspace(false)}
        onCreated={(workspace) => setActiveWorkspaceId(workspace.id)}
      />

      {/* Quick Edit Modal */}
      <QuickEditTicketModal
        ticket={editingTicket}
        onClose={() => setEditingTicket(null)}
        onDeleted={() => {
          if (editingTicket && editingTicket.id === selectedId) {
            onTicketDeleted?.();
          }
        }}
      />
    </>
  );
}
