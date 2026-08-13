import { useCustomer360 } from '@/features/customers/hooks';
import { useTicket } from '@/features/tickets/hooks';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, Separator } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState, ErrorState, PanelLoading } from '@/components/feedback/states';
import { formatRelativeTime } from '@/lib/utils/cn';
import { attachmentIcon, channelLabel } from '@/lib/utils/format';
import { User, PanelRightClose } from 'lucide-react';
import { getFriendlyApiError } from '@/lib/api/errors';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { Button } from '@/components/ui/button';

const OPEN = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'REOPENED'];

export function CustomerPanel({ ticketId }: { ticketId: string | null }) {
  const { toggleCustomerPanel } = useLayoutPreferences();
  const { data: ticket } = useTicket(ticketId);
  const {
    data: customer360,
    isLoading,
    isError,
    error,
    refetch,
  } = useCustomer360(ticket?.customerId ?? null);

  if (!ticketId) {
    return (
      <div className="flex h-full w-80 shrink-0 items-center justify-center border-l border-border bg-card p-4">
        <EmptyState
          icon={User}
          title="Customer context"
          description="Select a ticket to view customer profile, history, and activity."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-80 shrink-0 border-l border-border bg-card">
        <PanelLoading label="Loading customer..." />
      </div>
    );
  }

  if (isError || !customer360) {
    const friendly = getFriendlyApiError(error);
    return (
      <div className="w-80 shrink-0 border-l border-border bg-card p-4">
        <ErrorState
          title={friendly.title}
          description={friendly.description}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { profile, stats, tickets, conversations, activity, assets, notes } = customer360;
  const openTickets = tickets.filter((t) => OPEN.includes(t.status));
  const previousTickets = tickets.filter((t) => !OPEN.includes(t.status));

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Client info</span>
        <Button variant="ghost" size="icon" onClick={toggleCustomerPanel} title="Hide panel">
          <PanelRightClose className="h-4 w-4" />
        </Button>
      </div>
      <div className="border-b border-border p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Customer
        </div>
        <div className="mt-2 flex items-center gap-3">
          <Avatar name={profile.displayName} />
          <div>
            <div className="font-semibold">{profile.displayName}</div>
            <div className="text-xs text-muted-foreground">{profile.phone ?? 'No phone'}</div>
            <div className="text-xs text-muted-foreground">{profile.email ?? 'No email'}</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {profile.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Open tickets ({openTickets.length})
          </h3>
          {openTickets.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No open tickets</p>
          ) : (
            openTickets.slice(0, 5).map((t) => (
              <div key={t.id} className="mt-2 rounded-lg border border-border p-2 text-sm">
                <div className="font-medium">#{t.ticketNumber}</div>
                <div className="truncate text-muted-foreground">{t.title}</div>
                <Badge variant="warning" className="mt-1">
                  {t.status}
                </Badge>
              </div>
            ))
          )}
        </section>

        <Separator className="my-4" />

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Previous tickets ({previousTickets.length})
          </h3>
          {previousTickets.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No previous tickets</p>
          ) : (
            previousTickets.slice(0, 5).map((t) => (
              <div key={t.id} className="mt-2 rounded-lg border border-border p-2 text-sm">
                <div className="font-medium">#{t.ticketNumber}</div>
                <div className="truncate text-muted-foreground">{t.title}</div>
              </div>
            ))
          )}
        </section>

        <Separator className="my-4" />

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Conversations ({stats.conversationCount})
          </h3>
          {conversations.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No conversations yet</p>
          ) : (
            conversations.slice(0, 5).map((c) => (
              <div key={c.id} className="mt-2 rounded-lg border border-border p-2 text-sm">
                <div className="font-medium">{channelLabel(c.channel)}</div>
                <div className="text-xs text-muted-foreground">#{c.ticketNumber}</div>
                {c.lastMessage && (
                  <div className="mt-1 truncate text-muted-foreground">{c.lastMessage.content}</div>
                )}
              </div>
            ))
          )}
        </section>

        <Separator className="my-4" />

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Activity
          </h3>
          {activity.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No activity yet</p>
          ) : (
            activity.slice(0, 8).map((item) => (
              <div key={item.id} className="mt-2 text-sm">
                <div className="font-medium">{item.title}</div>
                {item.description && (
                  <div className="truncate text-muted-foreground">{item.description}</div>
                )}
                <div className="text-[10px] text-muted-foreground">
                  {formatRelativeTime(item.occurredAt)}
                </div>
              </div>
            ))
          )}
        </section>

        <Separator className="my-4" />

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Attachments ({assets.length})
          </h3>
          {assets.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No attachments</p>
          ) : (
            assets.slice(0, 5).map((a) => (
              <div key={a.id} className="mt-2 text-sm">
                {attachmentIcon(a.mimeType)} {a.fileName}
              </div>
            ))
          )}
        </section>

        <Separator className="my-4" />

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Notes ({notes.length})
          </h3>
          {notes.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No notes yet</p>
          ) : (
            notes.slice(0, 3).map((note) => (
              <div key={note.id} className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-950">
                {note.content}
              </div>
            ))
          )}
        </section>
      </ScrollArea>
    </aside>
  );
}
