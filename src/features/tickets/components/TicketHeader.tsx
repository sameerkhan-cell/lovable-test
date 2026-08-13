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
import { channelLabel, formatSlaRemaining, formatDateTime } from '@/lib/utils/format';
import type { TicketDetail } from '../types';
import { PanelLoading } from '@/components/feedback/states';
import { CheckCircle2, RotateCcw, Trash2, UserPlus, Clock, UserCheck, Edit3, Users, ChevronDown, Tag, AlertCircle, Calendar, User, XCircle } from 'lucide-react';

const STATUSES = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'RESOLVED', 'CLOSED', 'REOPENED'] as const;
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

function statusBadgeStyle(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
    case 'PENDING':
    case 'IN_PROGRESS':
    case 'OPEN':
    case 'NEW':
    default:
      return 'bg-amber-500/15 text-amber-950 dark:text-amber-200 border-amber-500/40 font-extrabold';
  }
}

function priorityBadgeStyle(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'bg-amber-600/20 text-amber-950 dark:text-amber-200 border-amber-600/40 font-extrabold';
    case 'HIGH':
    case 'MEDIUM':
      return 'bg-amber-500/15 text-amber-950 dark:text-amber-200 border-amber-500/40 font-extrabold';
    default:
      return 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-300 dark:border-slate-700';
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
  const creatorName = ticket.createdBy
    ? getDisplayName(ticket.createdBy.firstName, ticket.createdBy.lastName, ticket.createdBy.email)
    : ticket.customer?.displayName ?? 'Customer';

  return (
    <div className="border-b border-border bg-card/95 px-5 py-3.5 space-y-3 shadow-xs">
      {/* Top Section: Ticket ID + Source + Creator + Formatted Date + SLA */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-slate-900 text-amber-400 dark:bg-slate-950 dark:text-amber-300 border border-slate-800 px-2.5 py-1 font-mono text-xs font-bold shadow-xs shrink-0">
              #{ticket.ticketNumber}
            </span>

            <span className="rounded-md bg-muted/90 border border-border px-2 py-0.5 text-[10px] font-bold uppercase text-foreground shrink-0 tracking-wider">
              {channelLabel(channel)}
            </span>

            <span className="text-muted-foreground/60">•</span>

            <div className="flex items-center gap-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-xs text-foreground font-semibold">
              <User className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{creatorName}</span>
            </div>

            <span className="text-muted-foreground/60">•</span>

            <div className="flex items-center gap-1.5 rounded-md bg-muted/80 border border-border px-2 py-0.5 text-xs text-foreground font-semibold">
              <Calendar className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{formatDateTime(ticket.createdAt)}</span>
            </div>
          </div>

          {/* Title Row */}
          {editingTitle ? (
            <div className="flex gap-2 flex-1 max-w-md pt-1">
              <Input
                value={titleDraft}
                onChange={(e) => onTitleDraftChange(e.target.value)}
                className="h-8 text-xs rounded-md"
              />
              <Button size="sm" className="h-8 bg-amber-600 hover:bg-amber-700 text-white text-xs" onClick={onSaveTitle} disabled={isUpdating}>
                Save
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={onCancelEditTitle}>
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 min-w-0 pt-0.5">
              <h2 className="truncate text-lg font-extrabold tracking-tight text-foreground">{ticket.title}</h2>
              {isAdmin && (
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground shrink-0" onClick={onStartEditTitle}>
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* SLA Countdown Pill */}
        {sla && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 shrink-0">
            <Clock className="h-3.5 w-3.5 animate-pulse" />
            <span>SLA: {sla}</span>
          </div>
        )}
      </div>

      {/* Collaborators Bar if active */}
      {showCollaborators && (collaborators.length > 0 || availableToAdd.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs pt-0.5">
          <div className="flex items-center gap-1 text-muted-foreground font-medium text-[11px]">
            <Users className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>Collaborators:</span>
          </div>
          {collaborators.map((c) => (
            <Badge key={c.userId} variant="secondary" className="gap-1 text-[10px] bg-muted/80 font-medium">
              {getDisplayName(c.user.firstName, c.user.lastName, c.user.email)}
              <button type="button" className="ml-1 text-muted-foreground hover:text-amber-600" onClick={() => onRemoveCollaborator(c.userId)}>×</button>
            </Badge>
          ))}
          {availableToAdd.length > 0 && (
            <div className="flex items-center gap-1">
              <div className="relative inline-flex items-center">
                <select
                  className="h-6 appearance-none rounded-md border border-border bg-background pl-2 pr-6 text-[11px] font-medium text-foreground focus:ring-1 focus:ring-amber-500"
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
                <ChevronDown className="pointer-events-none absolute right-1.5 h-3 w-3 text-muted-foreground" />
              </div>
              {addUserId && (
                <Button size="sm" variant="ghost" className="h-6 px-1.5 text-[11px]" onClick={onAddCollaborator}>
                  Add
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Structured 2-Row Controls Toolbar */}
      <div className="space-y-2.5 pt-2 border-t border-border/40">
        {/* Row 1: Dropdown Attributes (Status | Priority | Assignee) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Custom Styled Select */}
          <div className="relative inline-flex items-center">
            <Tag className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <select
              className={`h-8 appearance-none rounded-lg border pl-8 pr-7 text-xs transition-all ${statusBadgeStyle(ticket.status)}`}
              value={ticket.status}
              disabled={isUpdating}
              onChange={(e) => onStatusChange(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s} className="bg-card text-foreground font-medium">{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-60" />
          </div>

          {/* Priority Custom Styled Select */}
          <div className="relative inline-flex items-center">
            <AlertCircle className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <select
              className={`h-8 appearance-none rounded-lg border pl-8 pr-7 text-xs transition-all ${priorityBadgeStyle(ticket.priority)}`}
              value={ticket.priority}
              disabled={isUpdating}
              onChange={(e) => onPriorityChange(e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-card text-foreground font-medium">{p}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-60" />
          </div>

          {/* Assignee Selector */}
          {isAdmin ? (
            <div className="relative inline-flex items-center">
              <UserCheck className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <select
                className="h-8 appearance-none rounded-lg border border-border bg-background pl-8 pr-7 text-xs font-semibold text-foreground focus:ring-1 focus:ring-amber-500"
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
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" />
            </div>
          ) : (
            <div className="flex items-center gap-1.5 h-8 text-xs text-muted-foreground bg-muted/60 border border-border/60 rounded-lg px-2.5 font-medium">
              <UserCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>
                {ticket.assignee
                  ? getDisplayName(ticket.assignee.firstName, ticket.assignee.lastName, ticket.assignee.email)
                  : 'Unassigned'}
              </span>
            </div>
          )}
        </div>

        {/* Row 2: Action Buttons (Assign to me | Resolve | Close | Delete) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Assign To Me Action */}
          <Button size="sm" variant="outline" className="h-8 text-xs font-semibold gap-1.5 rounded-lg border-border" onClick={onAssignMe} disabled={isAssigning}>
            <UserPlus className="h-3.5 w-3.5" />
            {isAssigning ? 'Assigning...' : 'Assign to me'}
          </Button>

          {/* Resolve / Close / Reopen Actions */}
          {!isClosed ? (
            <>
              <Button size="sm" className="h-8 text-xs font-semibold gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-xs" onClick={onResolve} disabled={isResolving}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isResolving ? 'Resolving...' : 'Resolve'}
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs font-semibold gap-1.5 rounded-lg border-border text-foreground hover:bg-muted" onClick={() => onStatusChange('CLOSED')} disabled={isUpdating}>
                <XCircle className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                Close
              </Button>
            </>
          ) : (
            <Button size="sm" variant="outline" className="h-8 text-xs font-semibold gap-1.5 rounded-lg" onClick={onReopen} disabled={isReopening}>
              <RotateCcw className="h-3.5 w-3.5" />
              {isReopening ? 'Reopening...' : 'Reopen'}
            </Button>
          )}

          {/* Delete Action (Admin Only) */}
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-amber-700 dark:text-amber-500 hover:bg-amber-500/10 rounded-lg ml-auto" onClick={onDelete} disabled={isDeleting}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
