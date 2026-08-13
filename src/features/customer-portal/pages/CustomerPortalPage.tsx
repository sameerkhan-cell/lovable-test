import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, LogOut, MessageSquare } from 'lucide-react';
import { customerPortalApi } from '../api';
import { useCustomerLogout } from '../hooks';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils/format';
import { formatRelativeTime } from '@/lib/utils/cn';
import { MarkdownContent } from '@/components/markdown/MarkdownContent';
import { MarkdownEditor } from '@/components/markdown/MarkdownEditor';
import { useToast } from '@/components/feedback/ToastProvider';

const OPEN_STATUSES = new Set([
  'NEW',
  'OPEN',
  'IN_PROGRESS',
  'WAITING_FOR_CUSTOMER',
  'WAITING_INTERNAL',
  'REOPENED',
]);

export function CustomerPortalPage() {
  const profile = customerTokenStorage.getProfile();
  const logout = useCustomerLogout();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);

  const ticketsQuery = useQuery({
    queryKey: ['customer-portal', 'tickets'],
    queryFn: () => customerPortalApi.listTickets(),
  });

  const ticketQuery = useQuery({
    queryKey: ['customer-portal', 'ticket', selectedId],
    queryFn: () => customerPortalApi.getTicket(selectedId!),
    enabled: Boolean(selectedId),
  });

  const tickets = ticketsQuery.data?.tickets ?? [];
  const openTickets = tickets.filter((t) => OPEN_STATUSES.has(t.status));
  const historyTickets = tickets.filter((t) => !OPEN_STATUSES.has(t.status));

  const submitComment = async () => {
    if (!selectedId || !comment.trim()) return;
    setSending(true);
    try {
      await customerPortalApi.addComment(selectedId, comment.trim());
      setComment('');
      await ticketQuery.refetch();
      toast.success('Comment added');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add comment');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">My Tickets</h1>
            <p className="text-sm text-muted-foreground">
              {profile?.displayName} · {profile?.organizationName}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-4 p-4 md:p-6">
        <div className="w-full max-w-sm space-y-4">
          {ticketsQuery.isLoading && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}

          {openTickets.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Active ({openTickets.length})
              </h2>
              <div className="space-y-2">
                {openTickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    selected={selectedId === ticket.id}
                    onSelect={() => setSelectedId(ticket.id)}
                  />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              History ({historyTickets.length})
            </h2>
            <div className="space-y-2">
              {historyTickets.length === 0 && !ticketsQuery.isLoading && (
                <p className="text-sm text-muted-foreground">No tickets yet.</p>
              )}
              {historyTickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  selected={selectedId === ticket.id}
                  onSelect={() => setSelectedId(ticket.id)}
                />
              ))}
            </div>
          </section>
        </div>

        <Card className="flex min-h-[32rem] flex-1 flex-col overflow-hidden">
          {!selectedId && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-muted-foreground">
              <MessageSquare className="h-10 w-10 opacity-40" />
              <p>Select a ticket to view details and add comments.</p>
            </div>
          )}

          {selectedId && ticketQuery.isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          )}

          {selectedId && ticketQuery.data && (
            <>
              <div className="border-b p-5">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm text-primary">
                    #{ticketQuery.data.ticket.ticketNumber}
                  </span>
                  <Badge variant="secondary">{ticketQuery.data.ticket.status}</Badge>
                  <Badge variant="secondary">{ticketQuery.data.ticket.priority}</Badge>
                </div>
                <h2 className="text-lg font-semibold">{ticketQuery.data.ticket.title}</h2>
                {ticketQuery.data.ticket.description && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {ticketQuery.data.ticket.description}
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Created by{' '}
                  <span className="font-medium text-foreground">
                    {ticketQuery.data.ticket.createdBy?.name ?? 'Support'}
                  </span>
                  {' · '}
                  {formatDateTime(ticketQuery.data.ticket.createdAt)}
                  <span className="ml-1">({formatRelativeTime(ticketQuery.data.ticket.createdAt)})</span>
                </p>
              </div>

              <div className="flex-1 space-y-3 overflow-auto p-5">
                <h3 className="text-sm font-medium">Conversation</h3>
                {ticketQuery.data.comments.length === 0 && (
                  <p className="text-sm text-muted-foreground">No comments yet.</p>
                )}
                {ticketQuery.data.comments.map((item) => (
                  <div key={item.id} className="rounded-lg border bg-white p-3">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        {item.type === 'CUSTOMER' ? 'You' : 'Support'} · {item.author.name}
                      </span>
                      <span title={formatDateTime(item.createdAt)}>
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                    <MarkdownContent content={item.content} />
                  </div>
                ))}
              </div>

              <div className="border-t bg-white p-4">
                <MarkdownEditor
                  value={comment}
                  onChange={setComment}
                  placeholder="Write a message to support..."
                />
                <div className="mt-3 flex justify-end">
                  <Button onClick={submitComment} disabled={sending || !comment.trim()}>
                    {sending ? 'Sending...' : 'Send message'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}

function TicketCard({
  ticket,
  selected,
  onSelect,
}: {
  ticket: {
    id: string;
    ticketNumber: string;
    title: string;
    status: string;
    priority: string;
    updatedAt: string;
  };
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-lg border p-3 text-left transition ${
        selected ? 'border-primary bg-primary/5' : 'border-border bg-white hover:bg-muted/40'
      }`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-primary">#{ticket.ticketNumber}</span>
        <span className="text-xs text-muted-foreground">{formatRelativeTime(ticket.updatedAt)}</span>
      </div>
      <p className="line-clamp-2 text-sm font-medium">{ticket.title}</p>
      <div className="mt-2 flex gap-1">
        <Badge variant="secondary" className="text-[10px]">
          {ticket.status}
        </Badge>
        <Badge variant="secondary" className="text-[10px]">
          {ticket.priority}
        </Badge>
      </div>
    </button>
  );
}
