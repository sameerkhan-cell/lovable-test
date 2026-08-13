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

const STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

function statusVariant(status: string) {
  if (['RESOLVED', 'CLOSED'].includes(status)) return 'success' as const;
  if (['WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL'].includes(status)) return 'warning' as const;
  return 'default' as const;
}

function priorityVariant(priority: string) {
  if (priority === 'URGENT') return 'danger' as const;
  if (priority === 'HIGH') return 'warning' as const;
  return 'secondary' as const;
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
    <div className="border-b border-border bg-card px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold text-primary">#{ticket.ticketNumber}</div>
          {editingTitle ? (
            <div className="mt-1 flex gap-2">
              <Input value={titleDraft} onChange={(e) => onTitleDraftChange(e.target.value)} className="h-8" />
              <Button size="sm" onClick={onSaveTitle} disabled={isUpdating}>Save</Button>
              <Button size="sm" variant="outline" onClick={onCancelEditTitle}>Cancel</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="truncate text-base font-semibold">{ticket.title}</h2>
              {isAdmin && (
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={onStartEditTitle}>
                  Edit
                </Button>
              )}
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant={statusVariant(ticket.status)}>{ticket.status}</Badge>
            <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
          </div>
        </div>
        {sla && (
          <div className={`rounded-lg px-3 py-2 text-xs font-medium ${sla === 'Breached' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>
            SLA: {sla}
          </div>
        )}
      </div>

      <div className="mt-3 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
        <div>
          <span className="font-medium text-foreground">Customer:</span>{' '}
          {ticket.customer.displayName}
        </div>
        <div>
          <span className="font-medium text-foreground">Channel:</span> {channelLabel(channel)}
        </div>
        <div>
          <span className="font-medium text-foreground">Team:</span>{' '}
          {ticket.team?.name ?? 'Unassigned'}
        </div>
        <div>
          <span className="font-medium text-foreground">Assignee:</span>{' '}
          {ticket.assignee
            ? getDisplayName(ticket.assignee.firstName, ticket.assignee.lastName, ticket.assignee.email)
            : 'Unassigned'}
        </div>
      </div>

      {showCollaborators && collaborators.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="text-xs text-muted-foreground">In chat:</span>
          {collaborators.map((c) => (
            <Badge key={c.userId} variant="secondary" className="gap-1 text-[10px]">
              {getDisplayName(c.user.firstName, c.user.lastName, c.user.email)}
              <button type="button" className="ml-1 hover:text-destructive" onClick={() => onRemoveCollaborator(c.userId)}>×</button>
            </Badge>
          ))}
        </div>
      )}

      {showCollaborators && (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          className="h-8 rounded-md border border-border bg-background px-2 text-xs"
          value={addUserId}
          onChange={(e) => onAddUserIdChange(e.target.value)}
        >
          <option value="">+ Add employee to chat</option>
          {availableToAdd.map((u) => (
            <option key={u.id} value={u.id}>
              {getDisplayName(u.firstName, u.lastName, u.email)}
            </option>
          ))}
        </select>
        <Button size="sm" variant="outline" disabled={!addUserId} onClick={onAddCollaborator}>
          Add
        </Button>
      </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={onAssignMe} disabled={isAssigning}>
          {isAssigning ? 'Assigning...' : 'Assign to me'}
        </Button>
        {isAdmin && (
          <select
            className="h-8 rounded-md border border-border bg-background px-2 text-xs"
            value={ticket.assignee?.id ?? ''}
            disabled={isUpdating}
            onChange={(e) => onAssignUser(e.target.value)}
          >
            <option value="">Unassign</option>
            {agents.map((u) => (
              <option key={u.id} value={u.id}>
                {getDisplayName(u.firstName, u.lastName, u.email)}
              </option>
            ))}
          </select>
        )}
        <select
          className="h-8 rounded-md border border-border bg-background px-2 text-xs"
          value={ticket.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="h-8 rounded-md border border-border bg-background px-2 text-xs"
          value={ticket.priority}
          disabled={isUpdating}
          onChange={(e) => onPriorityChange(e.target.value)}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {!isClosed ? (
          <Button size="sm" variant="outline" onClick={onResolve} disabled={isResolving}>
            {isResolving ? 'Resolving...' : 'Resolve'}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={onReopen} disabled={isReopening}>
            {isReopening ? 'Reopening...' : 'Reopen'}
          </Button>
        )}
        {isAdmin && (
          <Button size="sm" variant="outline" className="text-destructive" onClick={onDelete} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        )}
      </div>
    </div>
  );
}
