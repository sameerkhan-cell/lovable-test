import { useCustomer360 } from '@/features/customers/hooks';
import { useTicket } from '@/features/tickets/hooks';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, Separator } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { ErrorState, PanelLoading } from '@/components/feedback/states';
import { formatRelativeTime } from '@/lib/utils/cn';
import { attachmentIcon, channelLabel } from '@/lib/utils/format';
import { User, PanelRightClose, ShieldCheck, Mail, Phone, Paperclip, MessageSquare } from 'lucide-react';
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
      <div className="flex h-full w-80 shrink-0 flex-col items-center justify-center border-l border-slate-800/80 bg-slate-950/60 p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-3 shadow-inner">
          <User className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-100">Customer 360</h3>
        <p className="mt-1 text-xs text-slate-400 max-w-[200px]">
          Select a ticket to inspect customer profile, past history, and active channels.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-80 shrink-0 border-l border-slate-800/80 bg-slate-950">
        <PanelLoading label="Loading customer profile..." />
      </div>
    );
  }

  if (isError || !customer360) {
    const friendly = getFriendlyApiError(error);
    return (
      <div className="w-80 shrink-0 border-l border-slate-800/80 bg-slate-950 p-4">
        <ErrorState
          title={friendly.title}
          description={friendly.description}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { profile, stats, tickets, conversations, assets } = customer360;
  const openTickets = tickets.filter((t) => OPEN.includes(t.status));
  const previousTickets = tickets.filter((t) => !OPEN.includes(t.status));

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-slate-800/80 bg-slate-950/70">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">Customer Context</span>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleCustomerPanel} title="Hide customer panel" className="h-7 w-7 text-slate-400 hover:text-white">
          <PanelRightClose className="h-4 w-4" />
        </Button>
      </div>

      {/* Customer Hero Profile */}
      <div className="border-b border-slate-800/80 p-4 bg-slate-900/50">
        <div className="flex items-center gap-3.5">
          <Avatar name={profile.displayName} className="h-11 w-11 text-sm font-bold shadow-md" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-sm text-slate-100 truncate">{profile.displayName}</div>
            <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-400">
              <Mail className="h-3 w-3 text-slate-500 shrink-0" />
              <span className="truncate">{profile.email ?? 'No email'}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-400">
              <Phone className="h-3 w-3 text-slate-500 shrink-0" />
              <span className="truncate">{profile.phone ?? 'No phone'}</span>
            </div>
          </div>
        </div>
        {profile.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {profile.tags.map((tag) => (
              <Badge key={tag} variant="default" className="text-[10px] bg-emerald-950/80 border-emerald-500/30 text-emerald-300">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 p-4 space-y-5">
        {/* Open Tickets */}
        <section>
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Tickets ({openTickets.length})
            </h3>
          </div>
          {openTickets.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 italic">No active tickets</p>
          ) : (
            <div className="mt-2 space-y-2">
              {openTickets.slice(0, 5).map((t) => (
                <div key={t.id} className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-xs hover:border-slate-700 transition">
                  <div className="font-mono text-[11px] font-semibold text-emerald-400">#{t.ticketNumber}</div>
                  <div className="truncate font-medium text-slate-200 mt-0.5">{t.title}</div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <Badge variant="warning">{t.status}</Badge>
                    <span className="text-[10px] text-slate-500 font-mono">{formatRelativeTime(t.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <Separator className="bg-slate-800/80" />

        {/* Previous Tickets */}
        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Resolved History ({previousTickets.length})
          </h3>
          {previousTickets.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 italic">No resolved history</p>
          ) : (
            <div className="mt-2 space-y-2">
              {previousTickets.slice(0, 5).map((t) => (
                <div key={t.id} className="rounded-lg border border-slate-800/60 bg-slate-900/40 p-2 text-xs text-slate-300">
                  <span className="font-mono text-emerald-400 font-semibold">#{t.ticketNumber}</span>
                  <span className="ml-2 truncate text-slate-300">{t.title}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <Separator className="bg-slate-800/80" />

        {/* Conversations */}
        <section>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
            <span>Conversations ({stats.conversationCount})</span>
          </div>
          {conversations.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 italic">No conversations logged</p>
          ) : (
            <div className="mt-2 space-y-2">
              {conversations.slice(0, 5).map((c) => (
                <div key={c.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-300">{channelLabel(c.channel)}</span>
                    <span className="font-mono text-[10px] text-slate-500">#{c.ticketNumber}</span>
                  </div>
                  {c.lastMessage && (
                    <div className="mt-1 truncate text-slate-400 text-[11px]">{c.lastMessage.content}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <Separator className="bg-slate-800/80" />

        {/* Attachments */}
        <section>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Paperclip className="h-3.5 w-3.5 text-emerald-400" />
            <span>Attachments ({assets.length})</span>
          </div>
          {assets.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 italic">No attachments</p>
          ) : (
            <div className="mt-2 space-y-1.5">
              {assets.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900/50 p-2 text-xs text-slate-300 hover:text-emerald-300 transition">
                  <span className="text-sm">{attachmentIcon(a.mimeType)}</span>
                  <span className="truncate flex-1">{a.fileName}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </ScrollArea>
    </aside>
  );
}
