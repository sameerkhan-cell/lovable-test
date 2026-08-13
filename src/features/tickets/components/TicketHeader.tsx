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
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { useUsers } from '@/features/users/hooks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getDisplayName } from '@/lib/utils/cn';
import { channelLabel, formatSlaRemaining } from '@/lib/utils/format';
import type { TicketDetail } from '../types';
import { PanelLoading } from '@/components/feedback/states';
import { CheckCircle2, RotateCcw, Trash2, UserPlus, Clock, UserCheck, Edit3, Users } from 'lucide-react';

const STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

function statusBadgeStyle(status: string) {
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

function priorityBadgeStyle(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20';
    case 'HIGH':
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'MEDIUM':
      return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20';
    default:
      return 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/20';
  }
}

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
  const [addUserId, setAddUserId] = useState('');

  if (isLoading || !ticket) {
    return <PanelLoading label="Loading ticket..." />;
  }

  const sla = features.slaPolicies
    ? formatSlaRemaining(ticket.slaDueAt ?? ticket.firstResponseDueAt)
    : null;
  const isClosed = ['RESOLVED', 'CLOSED'].includes(ticket.status);
  const agents = usersData?.data.filter((u) => u.status === 'ACTIVE') ?? [];
  const collaborators = ticket.participants?.filter((p) => p.role === 'COLLABORATOR') ?? [];
  const availableToAdd = agents.filter(
    (u) => u.id !== ticket.assignee?.id && !collaborators.some((c) => c.userId === u.id),
  );

  const saveTitle = () => {
    if (titleDraft.trim() && titleDraft !== ticket.title) {
      update.mutate({ title: titleDraft.trim() });
    }
    setEditingTitle(false);
  };

  const handleDelete = () => {
    if (!window.confirm('Delete this ticket permanently?')) return;
    deleteTicket.mutate(undefined, { onSuccess: () => onDeleted?.() });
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
      addUserId={addUserId}
      availableToAdd={availableToAdd}
      showCollaborators={features.clientChat}
      onAddUserIdChange={setAddUserId}
      onAddCollaborator={() => {
        if (addUserId) {
          addParticipant.mutate(addUserId);
          setAddUserId('');
        }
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
      onDelete={handleDelete}
    />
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
  addUserId,
  availableToAdd,
  showCollaborators = true,
  onAddUserIdChange,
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
  agents: Array<{ id: string; email: string; firstName: string | null; lastName: string | null }>;
  collaborators: Array<{
    userId: string;
    user: { id: string; email: string; firstName: string | null; lastName: string | null };
  }>;
  addUserId: string;
  availableToAdd: Array<{ id: string; email: string; firstName: string | null; lastName: string | null }>;
  showCollaborators?: boolean;
  onAddUserIdChange: (v: string) => void;
  onAddCollaborator: () => void;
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
  onDelete: () => void;
}) {
  const channel = conversationChannel ?? ticket.source;

  return (
    <div className="border-b border-border bg-card/80 backdrop-blur-md px-4 py-3 space-y-3">
      {/* Title & Ticket Number Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
              #{ticket.ticketNumber}
            </span>
            <span className="text-xs uppercase font-medium text-muted-foreground">
              {channelLabel(channel)}
            </span>
          </div>

          {editingTitle ? (
            <div className="mt-1.5 flex gap-2">
              <Input
                value={titleDraft}
                onChange={(e) => onTitleDraftChange(e.target.value)}
                className="h-8 text-sm"
              />
              <Button size="sm" onClick={onSaveTitle} disabled={isUpdating}>Save</Button>
              <Button size="sm" variant="outline" onClick={onCancelEditTitle}>Cancel</Button>
            </div>
          ) : (
            <div className="mt-1 flex items-center gap-2">
              <h2 className="truncate text-lg font-bold tracking-tight text-foreground">{ticket.title}</h2>
              {isAdmin && (
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground" onClick={onStartEditTitle}>
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* SLA Badge */}
        {sla && (
          <div className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
            sla === 'Breached' 
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400' 
              : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
          }`}>
            <Clock className="h-3.5 w-3.5 animate-pulse" />
            <span>SLA: {sla}</span>
          </div>
        )}
      </div>

      {/* Collaborators Bar if available */}
      {showCollaborators && (collaborators.length > 0 || availableToAdd.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium">Collaborators:</span>
          </div>
          {collaborators.map((c) => (
            <Badge key={c.userId} variant="secondary" className="gap-1 text-[10px] bg-muted/60">
              {getDisplayName(c.user.firstName, c.user.lastName, c.user.email)}
              <button type="button" className="ml-1 text-muted-foreground hover:text-rose-500" onClick={() => onRemoveCollaborator(c.userId)}>×</button>
            </Badge>
          ))}
          {availableToAdd.length > 0 && (
            <div className="flex items-center gap-1">
              <select
                className="h-6 rounded-md border border-border bg-background px-1.5 text-[11px]"
                value={addUserId}
                onChange={(e) => onAddUserIdChange(e.target.value)}
              >
                <option value="">+ Add collaborator</option>
                {availableToAdd.map((u) => (
                  <option key={u.id} value={u.id}>
                    {getDisplayName(u.firstName, u.lastName, u.email)}
                  </option>
                ))}
              </select>
              {addUserId && (
                <Button size="sm" variant="ghost" className="h-6 px-1.5 text-[11px]" onClick={onAddCollaborator}>
                  Add
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Metadata Badges & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-border/40">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Select Badge */}
          <select
            className={`h-7 rounded-lg border px-2.5 text-xs font-medium transition-all ${statusBadgeStyle(ticket.status)}`}
            value={ticket.status}
            disabled={isUpdating}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-card text-foreground">{s.replace(/_/g, ' ')}</option>
            ))}
          </select>

          {/* Priority Select Badge */}
          <select
            className={`h-7 rounded-lg border px-2.5 text-xs font-medium transition-all ${priorityBadgeStyle(ticket.priority)}`}
            value={ticket.priority}
            disabled={isUpdating}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="bg-card text-foreground">{p}</option>
            ))}
          </select>

          {/* Assignee Indicator & Select */}
          {isAdmin ? (
            <select
              className="h-7 rounded-lg border border-border bg-muted/40 px-2 text-xs font-medium text-foreground"
              value={ticket.assignee?.id ?? ''}
              disabled={isUpdating}
              onChange={(e) => onAssignUser(e.target.value)}
            >
              <option value="">Unassigned</option>
              {agents.map((u) => (
                <option key={u.id} value={u.id}>
                  {getDisplayName(u.firstName, u.lastName, u.email)}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 rounded-lg px-2.5 py-1">
              <UserCheck className="h-3.5 w-3.5 text-primary" />
              <span>
                {ticket.assignee
                  ? getDisplayName(ticket.assignee.firstName, ticket.assignee.lastName, ticket.assignee.email)
                  : 'Unassigned'}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={onAssignMe} disabled={isAssigning}>
            <UserPlus className="h-3.5 w-3.5" />
            {isAssigning ? 'Assigning...' : 'Assign to me'}
          </Button>

          {!isClosed ? (
            <Button size="sm" className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={onResolve} disabled={isResolving}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isResolving ? 'Resolving...' : 'Resolve'}
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={onReopen} disabled={isReopening}>
              <RotateCcw className="h-3.5 w-3.5" />
              {isReopening ? 'Reopening...' : 'Reopen'}
            </Button>
          )}

          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-rose-500 hover:bg-rose-500/10" onClick={onDelete} disabled={isDeleting}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
