import { useState } from 'react';
import {
  useTicket,
  useResolveTicket,
  useReopenTicket,
  useUpdateTicket,
  useAssignToMe,
  useDeleteTicket,
  useAssignTicket,
  useAddParticipant,
  useRemoveParticipant,
} from '../hooks';
import { usePermissions } from '@/features/auth/hooks';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { useUsers } from '@/features/users/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { UserAvatar } from '@/components/ui/avatar';
import { getDisplayName } from '@/lib/utils/cn';
import { channelLabel, formatDateTime } from '@/lib/utils/format';
import type { TicketDetail } from '../types';
import { PanelLoading } from '@/components/feedback/states';
import { CheckCircle2, RotateCcw, Trash2, UserPlus, Clock, UserCheck, Edit3, Users, ChevronDown, Tag, AlertCircle, Calendar, User, Search } from 'lucide-react';

const STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

export function TicketHeader({
  ticketId,
  conversationChannel,
  onDeleted,
}: {
  ticketId: string;
  conversationChannel?: string;
  onDeleted?: () => void;
}) {
  const { isAdmin } = usePermissions();
  const confirm = useConfirm();
  const features = useFeatureFlags();
  const { data: ticket, isLoading } = useTicket(ticketId);
  const { data: usersData } = useUsers();
  const resolve = useResolveTicket(ticketId);
  const reopen = useReopenTicket(ticketId);
  const update = useUpdateTicket(ticketId);
  const assignMe = useAssignToMe(ticketId);
  const assignTicket = useAssignTicket(ticketId);
  const addParticipant = useAddParticipant(ticketId);
  const removeParticipant = useRemoveParticipant(ticketId);
  const deleteTicket = useDeleteTicket(ticketId);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  if (isLoading || !ticket) {
    return <PanelLoading label="Loading ticket..." />;
  }

  const sla = null;
  const isClosed = ['RESOLVED', 'CLOSED'].includes(ticket.status);
  const agents = usersData?.data.filter((u) => u.status === 'ACTIVE') ?? [];
  const collaborators = ticket.participants?.filter((p) => p.role === 'COLLABORATOR') ?? [];

  const saveTitle = () => {
    if (titleDraft.trim() && titleDraft !== ticket.title) {
      update.mutate({ title: titleDraft.trim() });
    }
    setEditingTitle(false);
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Delete ticket?',
      description: 'This ticket and its history will be permanently deleted.',
      confirmLabel: 'Delete ticket',
    });
    if (!ok) return;
    deleteTicket.mutate(undefined, { onSuccess: () => onDeleted?.() });
  };

  const handleBulkAssign = async (userIds: string[]) => {
    const uniqueIds = [...new Set(userIds)];
    if (uniqueIds.length === 0) return;

    const [ownerId, ...collaboratorIds] = uniqueIds;
    await assignTicket.mutateAsync({ userId: ownerId });

    for (const userId of collaboratorIds) {
      if (userId !== ownerId) {
        await addParticipant.mutateAsync(userId);
      }
    }
  };

  return (
    <TicketHeaderView
      ticket={ticket}
      conversationChannel={features.clientChat ? conversationChannel : undefined}
      sla={sla}
      isClosed={isClosed}
      isAdmin={isAdmin}
      isResolving={resolve.isPending}
      isReopening={reopen.isPending}
      isAssigning={assignMe.isPending}
      isUpdating={update.isPending}
      isDeleting={deleteTicket.isPending}
      editingTitle={editingTitle}
      titleDraft={titleDraft}
      agents={agents}
      collaborators={collaborators}
      showCollaborators={features.clientChat}
      onAddCollaborator={(userId) => {
        if (userId) addParticipant.mutate(userId);
      }}
      onRemoveCollaborator={(userId) => removeParticipant.mutate(userId)}
      onResolve={() => resolve.mutate()}
      onReopen={() => reopen.mutate()}
      onAssignMe={() => assignMe.mutate()}
      onStatusChange={(status) => update.mutate({ status })}
      onPriorityChange={(priority) => update.mutate({ priority })}
      onStartEditTitle={() => { setTitleDraft(ticket.title); setEditingTitle(true); }}
      onTitleDraftChange={setTitleDraft}
      onSaveTitle={saveTitle}
      onCancelEditTitle={() => setEditingTitle(false)}
      onAssignUser={(userId) => assignTicket.mutate({ userId: userId || undefined })}
      onBulkAssign={handleBulkAssign}
      onDelete={handleDelete}
    />
  );
}

{/* Searchable Multi-Agent Assignment Dropdown */}
function AgentAssignmentDropdown({
  ticket,
  agents,
  collaborators,
  isAssigning,
  onAssignMe,
  onAssignUser,
  onBulkAssign,
  onAddCollaborator,
  onRemoveCollaborator,
}: {
  ticket: TicketDetail;
  agents: Array<{
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl?: string | null;
  }>;
  collaborators: Array<{ userId: string; user: { id: string; email: string; firstName: string | null; lastName: string | null } }>;
  isAssigning: boolean;
  onAssignMe: () => void;
  onAssignUser: (userId: string) => void;
  onBulkAssign: (userIds: string[]) => Promise<void>;
  onAddCollaborator: (userId: string) => void;
  onRemoveCollaborator: (userId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkAssigning, setIsBulkAssigning] = useState(false);

  const filteredAgents = agents.filter((u) => {
    const name = getDisplayName(u.firstName, u.lastName, u.email).toLowerCase();
    const email = u.email.toLowerCase();
    const query = search.toLowerCase().trim();
    return name.includes(query) || email.includes(query);
  });

  const toggleSelected = (userId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const handleBulkAssign = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkAssigning(true);
    try {
      await onBulkAssign(Array.from(selectedIds));
      setSelectedIds(new Set());
      setOpen(false);
    } finally {
      setIsBulkAssigning(false);
    }
  };

  return (
    <div className="relative inline-block text-left shrink-0">
      <Button
        size="sm"
        type="button"
        variant="outline"
        className="h-9 px-3.5 text-xs font-medium gap-2 rounded-xl border border-border bg-background hover:bg-muted/50 text-foreground shadow-2xs shrink-0 cursor-pointer"
        onClick={() => setOpen((prev) => !prev)}
      >
        <UserPlus className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span className="font-semibold text-foreground">
          {isAssigning ? 'Assigning...' : 'Assign Ticket'}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 ml-0.5" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)} />

          <div className="absolute left-0 mt-1.5 w-72 z-[101] rounded-xl border border-border bg-card shadow-xl p-3 space-y-2.5 text-foreground">
            {/* Quick Assign To Me Button */}
            <button
              type="button"
              className="w-full flex items-center justify-between rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              onClick={() => {
                onAssignMe();
                setOpen(false);
              }}
            >
              <span className="flex items-center gap-1.5 text-white">
                <UserCheck className="h-4 w-4 text-white shrink-0" />
                <span className="font-bold text-xs text-white">Assign to me</span>
              </span>
              <span className="text-[10px] bg-amber-900/40 text-amber-100 px-1.5 py-0.5 rounded font-semibold">Quick</span>
            </button>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search agent by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            {/* Agent List */}
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 text-xs">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-1 pt-1">
                Assign Owner or Add Collaborators
              </div>
              {filteredAgents.length === 0 ? (
                <div className="p-2 text-xs text-muted-foreground italic text-center">No matching agents</div>
              ) : (
                filteredAgents.map((u) => {
                  const isPrimary = ticket.assignee?.id === u.id;
                  const isCollaborator = collaborators.some((c) => c.userId === u.id);
                  const name = getDisplayName(u.firstName, u.lastName, u.email);

                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-lg p-1.5 hover:bg-muted/70 transition-colors text-xs border border-border/40"
                    >
                      <div className="flex flex-1 items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(u.id)}
                          onChange={() => toggleSelected(u.id)}
                          className="h-3.5 w-3.5 shrink-0 accent-amber-600 cursor-pointer"
                        />
                        <button
                          type="button"
                          className="flex flex-1 items-center gap-2 text-left min-w-0 cursor-pointer"
                          onClick={() => toggleSelected(u.id)}
                        >
                          <UserAvatar
                            firstName={u.firstName}
                            lastName={u.lastName}
                            email={u.email}
                            avatarUrl={u.avatarUrl}
                            className="h-7 w-7 text-[10px] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-xs text-foreground">{name}</div>
                            <div className="text-[10px] text-muted-foreground truncate">{u.email}</div>
                          </div>
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        {/* Primary Owner Selection */}
                        {isPrimary ? (
                          <span className="text-[10px] bg-amber-500/20 text-amber-950 dark:text-amber-200 font-bold px-1.5 py-0.5 rounded border border-amber-500/40">
                            Owner
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="text-[10px] bg-muted hover:bg-amber-500/20 text-foreground font-medium px-1.5 py-0.5 rounded border border-border cursor-pointer"
                            onClick={() => {
                              onAssignUser(u.id);
                              setOpen(false);
                            }}
                          >
                            Set Owner
                          </button>
                        )}

                        {/* Multi-Agent Collaborator Toggle */}
                        <button
                          type="button"
                          className={`h-5 px-1.5 text-[10px] font-medium rounded border transition-colors cursor-pointer ${
                            isCollaborator
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-background text-muted-foreground border-border hover:border-amber-500'
                          }`}
                          onClick={() => {
                            if (isCollaborator) {
                              onRemoveCollaborator(u.id);
                            } else {
                              onAddCollaborator(u.id);
                            }
                          }}
                        >
                          {isCollaborator ? '✓ Collab' : '+ Collab'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedIds.size > 0 && (
              <button
                type="button"
                disabled={isBulkAssigning || isAssigning}
                className="w-full rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white px-3 py-2 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                onClick={handleBulkAssign}
              >
                {isBulkAssigning ? 'Assigning...' : `Assign selected (${selectedIds.size})`}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function TicketHeaderView({
  ticket,
  conversationChannel,
  sla,
  isClosed,
  isAdmin,
  isResolving,
  isReopening,
  isAssigning,
  isUpdating,
  isDeleting,
  editingTitle,
  titleDraft,
  agents,
  collaborators,
  showCollaborators = true,
  onAddCollaborator,
  onRemoveCollaborator,
  onResolve,
  onReopen,
  onAssignMe,
  onStatusChange,
  onPriorityChange,
  onStartEditTitle,
  onTitleDraftChange,
  onSaveTitle,
  onCancelEditTitle,
  onAssignUser,
  onBulkAssign,
  onDelete,
}: {
  ticket: TicketDetail;
  conversationChannel?: string;
  sla: string | null;
  isClosed: boolean;
  isAdmin: boolean;
  isResolving: boolean;
  isReopening: boolean;
  isAssigning: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  editingTitle: boolean;
  titleDraft: string;
  agents: Array<{
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl?: string | null;
  }>;
  collaborators: Array<{
    userId: string;
    user: { id: string; email: string; firstName: string | null; lastName: string | null };
  }>;
  showCollaborators?: boolean;
  onAddCollaborator: (userId: string) => void;
  onRemoveCollaborator: (userId: string) => void;
  onResolve: () => void;
  onReopen: () => void;
  onAssignMe: () => void;
  onStatusChange: (status: string) => void;
  onPriorityChange: (priority: string) => void;
  onStartEditTitle: () => void;
  onTitleDraftChange: (v: string) => void;
  onSaveTitle: () => void;
  onCancelEditTitle: () => void;
  onAssignUser: (userId: string) => void;
  onBulkAssign: (userIds: string[]) => Promise<void>;
  onDelete: () => void;
}) {
  const channel = conversationChannel ?? ticket.source;
  const creatorName = ticket.createdBy
    ? getDisplayName(ticket.createdBy.firstName, ticket.createdBy.lastName, ticket.createdBy.email)
    : ticket.customer?.displayName ?? 'Customer';

  return (
    <div className="border-b border-border bg-card/95 px-5 py-3.5 space-y-2.5 shadow-2xs">
      {/* 1. Top Metadata Row: Ticket ID, Source, Creator Name, Date, SLA */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Clean Mono Ticket Tag */}
          <span className="rounded-md bg-muted/80 text-foreground border border-border px-2.5 py-0.5 font-mono text-xs font-bold shrink-0">
            #{ticket.ticketNumber}
          </span>

          {/* Source / Channel Label */}
          <span className="rounded-md bg-muted/80 border border-border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground shrink-0">
            {channelLabel(channel)}
          </span>

          <span className="text-muted-foreground/40">•</span>

          {/* Creator Badge */}
          <div className="flex items-center gap-1.5 rounded-md bg-muted/80 border border-border px-2.5 py-0.5 text-xs text-foreground font-medium shrink-0">
            <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span>{creatorName}</span>
          </div>

          <span className="text-muted-foreground/40">•</span>

          {/* Formatted Creation Date Badge */}
          <div className="flex items-center gap-1.5 rounded-md bg-muted/80 border border-border px-2.5 py-0.5 text-xs text-foreground font-normal shrink-0">
            <Calendar className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{formatDateTime(ticket.createdAt)}</span>
          </div>
        </div>

        {/* SLA Countdown Pill */}
        {sla && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 shrink-0">
            <Clock className="h-3.5 w-3.5 animate-pulse text-amber-600" />
            <span>SLA: {sla}</span>
          </div>
        )}
      </div>

      {/* 2. Main Title Section */}
      <div className="py-0.5">
        {editingTitle ? (
          <div className="flex gap-2 flex-1 max-w-md">
            <Input
              value={titleDraft}
              onChange={(e) => onTitleDraftChange(e.target.value)}
              className="h-8 text-xs rounded-lg font-medium"
            />
            <Button size="sm" className="h-8 bg-amber-600 hover:bg-amber-700 text-white text-xs px-3" onClick={onSaveTitle} disabled={isUpdating}>
              Save
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs px-3" onClick={onCancelEditTitle}>
              Cancel
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight text-foreground">{ticket.title}</h2>
            {isAdmin && (
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground shrink-0" onClick={onStartEditTitle}>
                <Edit3 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Collaborators Bar if active */}
      {showCollaborators && (collaborators.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs pt-0.5">
          <div className="flex items-center gap-1 text-muted-foreground font-normal text-[11px]">
            <Users className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>Collaborators:</span>
          </div>
          {collaborators.map((c) => (
            <Badge key={c.userId} variant="secondary" className="gap-1 px-2 py-0.5 text-[11px] bg-amber-500/10 text-amber-900 dark:text-amber-200 border border-amber-500/30 font-medium rounded-md">
              {getDisplayName(c.user.firstName, c.user.lastName, c.user.email)}
              <button type="button" className="ml-1 text-muted-foreground hover:text-amber-600 font-bold" onClick={() => onRemoveCollaborator(c.userId)}>×</button>
            </Badge>
          ))}
        </div>
      )}

      {/* 3. Controls Toolbar - Single Horizontal Row (Close Button Removed) */}
      <div className="pt-2.5 border-t border-border/50">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Dropdown */}
          <Select
            size="md"
            className="w-auto min-w-[140px] shrink-0"
            value={ticket.status}
            disabled={isUpdating}
            onValueChange={onStatusChange}
            leftIcon={Tag}
            options={STATUSES.map((s) => ({
              value: s,
              label: s.replace(/_/g, ' '),
            }))}
          />

          {/* Priority Dropdown */}
          <Select
            size="md"
            className="w-auto min-w-[130px] shrink-0"
            value={ticket.priority}
            disabled={isUpdating}
            onValueChange={onPriorityChange}
            leftIcon={AlertCircle}
            options={PRIORITIES.map((p) => ({ value: p, label: p }))}
          />

          {/* Searchable Multi-Agent Assignment Dropdown */}
          <AgentAssignmentDropdown
            ticket={ticket}
            agents={agents}
            collaborators={collaborators}
            isAssigning={isAssigning}
            onAssignMe={onAssignMe}
            onAssignUser={onAssignUser}
            onBulkAssign={onBulkAssign}
            onAddCollaborator={onAddCollaborator}
            onRemoveCollaborator={onRemoveCollaborator}
          />

          {/* Resolve / Reopen Action Button */}
          {!isClosed ? (
            <Button
              size="sm"
              className="h-9 px-4 text-xs font-semibold gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-xs shrink-0"
              onClick={onResolve}
              disabled={isResolving}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-white" />
              <span className="text-white font-semibold">{isResolving ? 'Resolving...' : 'Resolve'}</span>
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-4 text-xs font-semibold gap-1.5 rounded-xl border border-border shrink-0"
              onClick={onReopen}
              disabled={isReopening}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isReopening ? 'Reopening...' : 'Reopen'}</span>
            </Button>
          )}

          {/* Delete Action (Admin Only) */}
          {isAdmin && (
            <Button
              size="sm"
              variant="ghost"
              className="h-9 w-9 p-0 text-amber-700 dark:text-amber-500 hover:bg-amber-500/10 rounded-xl ml-auto shrink-0"
              onClick={onDelete}
              disabled={isDeleting}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
