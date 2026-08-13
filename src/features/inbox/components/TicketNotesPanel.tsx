import { useState } from 'react';
import {
  useTicket,
  useTicketTimeline,
  useAddComment,
  useAddInternalNote,
  useAssignTicket,
} from '@/features/tickets/hooks';
import { useUsers } from '@/features/users/hooks';
import { MarkdownEditor } from '@/components/markdown/MarkdownEditor';
import { MarkdownContent } from '@/components/markdown/MarkdownContent';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getDisplayName, formatRelativeTime } from '@/lib/utils/cn';
import { extractMentionedUserIds, insertMention } from '@/lib/mentions';
import { formatDateTime } from '@/lib/utils/format';
import type { TicketTimelineItem } from '@/features/tickets/types';

function internalNotes(items: TicketTimelineItem[]) {
  return items.filter((item) => item.eventType === 'INTERNAL_NOTE_ADDED');
}

function clientComments(items: TicketTimelineItem[]) {
  return items.filter((item) =>
    ['COMMENT_ADDED', 'CUSTOMER_COMMENT_ADDED'].includes(item.eventType),
  );
}

function NoteBubble({
  item,
  variant,
}: {
  item: TicketTimelineItem;
  variant: 'internal' | 'client';
}) {
  const text = String(item.metadata?.content ?? '');
  const isCustomer = item.eventType === 'CUSTOMER_COMMENT_ADDED';
  const authorName = isCustomer
    ? String(item.metadata?.customerName ?? 'Customer')
    : item.actor
      ? getDisplayName(item.actor.firstName, item.actor.lastName, item.actor.email)
      : 'Support';

  return (
    <div
      className={`rounded-lg border p-3 ${
        variant === 'internal'
          ? 'border-amber-300/80 bg-amber-50/80 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200'
          : 'border-border bg-card text-foreground'
      }`}
    >
      <div className="mb-1 flex items-center justify-between gap-2 text-xs opacity-75">
        <span className="font-semibold">
          {variant === 'internal' ? 'Internal Note' : isCustomer ? 'Customer' : 'Agent'} · {authorName}
        </span>
        <span title={formatDateTime(item.createdAt)} className="font-mono text-[10px]">
          {formatDateTime(item.createdAt)}
          <span className="ml-1">({formatRelativeTime(item.createdAt)})</span>
        </span>
      </div>
      <MarkdownContent content={text} />
    </div>
  );
}

export function TicketNotesPanel({ ticketId }: { ticketId: string }) {
  const { data: ticket } = useTicket(ticketId);
  const { data: timeline = [] } = useTicketTimeline(ticketId);
  const { data: usersData } = useUsers();
  const addComment = useAddComment(ticketId);
  const addNote = useAddInternalNote(ticketId);
  const assignTicket = useAssignTicket(ticketId);

  const [internalContent, setInternalContent] = useState('');
  const [clientContent, setClientContent] = useState('');
  const [mentionUserId, setMentionUserId] = useState('');

  const agents = usersData?.data.filter((u) => u.status === 'ACTIVE') ?? [];
  const internalItems = internalNotes(timeline);
  const clientItems = clientComments(timeline);

  const submitInternal = async () => {
    const text = internalContent.trim();
    if (!text) return;

    const mentionedIds = extractMentionedUserIds(text);
    await addNote.mutateAsync(text);
    for (const userId of mentionedIds) {
      await assignTicket.mutateAsync({ userId });
    }
    setInternalContent('');
  };

  const submitClient = async () => {
    const text = clientContent.trim();
    if (!text) return;
    await addComment.mutateAsync(text);
    setClientContent('');
  };

  const addMention = () => {
    const user = agents.find((u) => u.id === mentionUserId);
    if (!user) return;
    const name = getDisplayName(user.firstName, user.lastName, user.email);
    setInternalContent((prev) => prev + insertMention(name, user.id));
    setMentionUserId('');
  };

  const isSendingInternal = addNote.isPending || assignTicket.isPending;
  const isSendingClient = addComment.isPending;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background text-foreground">
      {ticket?.createdBy && (
        <div className="border-b border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
          Created by{' '}
          <span className="font-semibold text-foreground">
            {getDisplayName(
              ticket.createdBy.firstName,
              ticket.createdBy.lastName,
              ticket.createdBy.email,
            )}
          </span>
          {' · '}
          {formatRelativeTime(ticket.createdAt)}
          <span className="ml-1">· {formatDateTime(ticket.createdAt)}</span>
        </div>
      )}

      <ScrollArea className="flex-1">
        <div className="space-y-6 p-4">
          <section>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Internal notes</h3>
            <p className="mb-3 text-xs text-muted-foreground">Team only — customer cannot see these.</p>
            <div className="space-y-3">
              {internalItems.length === 0 && (
                <p className="text-xs text-muted-foreground italic">No internal notes yet.</p>
              )}
              {internalItems.map((item) => (
                <NoteBubble key={item.id} item={item} variant="internal" />
              ))}
            </div>
          </section>

          <section className="border-t border-border pt-4">
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Client comments</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              Visible to customer in their portal. Customer replies appear here too.
            </p>
            <div className="space-y-3">
              {clientItems.length === 0 && (
                <p className="text-xs text-muted-foreground italic">No client messages yet.</p>
              )}
              {clientItems.map((item) => (
                <NoteBubble key={item.id} item={item} variant="client" />
              ))}
            </div>
          </section>
        </div>
      </ScrollArea>

      <div className="space-y-4 border-t border-border bg-card p-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Add internal note</p>
          <MarkdownEditor
            value={internalContent}
            onChange={setInternalContent}
            placeholder="Internal note (markdown) — @mention employee to assign"
            mentionSlot={
              <div className="ml-auto flex items-center gap-1">
                <select
                  className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none"
                  value={mentionUserId}
                  onChange={(e) => setMentionUserId(e.target.value)}
                >
                  <option value="">@ Employee</option>
                  {agents.map((u) => (
                    <option key={u.id} value={u.id}>
                      {getDisplayName(u.firstName, u.lastName, u.email)}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addMention}
                  disabled={!mentionUserId}
                >
                  Tag
                </Button>
              </div>
            }
          />
          <div className="mt-2 flex justify-end">
            <Button
              onClick={submitInternal}
              disabled={!internalContent.trim() || isSendingInternal}
              variant="outline"
            >
              Add internal note
            </Button>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">Message for client</p>
          <MarkdownEditor
            value={clientContent}
            onChange={setClientContent}
            placeholder="Reply to customer — they will see this in their portal..."
          />
          <div className="mt-2 flex justify-end">
            <Button onClick={submitClient} disabled={!clientContent.trim() || isSendingClient}>
              Send to client
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
