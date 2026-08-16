import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCustomer360 } from '@/features/customers/hooks';
import { useTicket } from '@/features/tickets/hooks';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState, ErrorState, PanelLoading } from '@/components/feedback/states';
import { User, PanelRightClose, Phone, Mail, Building } from 'lucide-react';
import { getFriendlyApiError } from '@/lib/api/errors';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

const OPEN = ['NEW', 'OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'WAITING_INTERNAL', 'REOPENED'];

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

export function CustomerPanel({
  ticketId,
  onTicketSelect,
}: {
  ticketId: string | null;
  onTicketSelect?: (ticketId: string) => void;
}) {
  const { toggleCustomerPanel } = useLayoutPreferences();
  const [listView, setListView] = useState<'open' | 'resolved'>('open');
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
      <div className="flex h-full w-80 shrink-0 items-center justify-center border-l border-border bg-card/90 p-4">
        <EmptyState
          icon={User}
          title="Client Details"
          description="Select a ticket to view customer profile and activity."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-80 shrink-0 border-l border-border bg-card/90">
        <PanelLoading label="Loading customer..." />
      </div>
    );
  }

  if (isError || !customer360) {
    const friendly = getFriendlyApiError(error);
    return (
      <div className="w-80 shrink-0 border-l border-border bg-card/90 p-4">
        <ErrorState
          title={friendly.title}
          description={friendly.description}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const { profile, tickets } = customer360;
  const openTickets = tickets.filter((t) => OPEN.includes(t.status));
  const resolvedTickets = tickets.filter((t) => !OPEN.includes(t.status));
  const visibleTickets = listView === 'open' ? openTickets : resolvedTickets;

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card/95">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-foreground">Client Details</span>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={toggleCustomerPanel} title="Hide panel">
          <PanelRightClose className="h-4 w-4" />
        </Button>
      </div>

      {/* Profile Header Card */}
      <div className="border-b border-border p-4 bg-card">
        <div className="flex gap-3">
          <div className="relative shrink-0">
            <Avatar name={profile.displayName} className="h-11 w-11 border border-amber-500/30 shadow-2xs" />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-card" />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <Link
              to={`/customers/${profile.id}`}
              className="block truncate font-semibold text-sm text-foreground tracking-tight hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              {profile.displayName}
            </Link>
            {profile.company && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate font-normal">{profile.company}</span>
              </div>
            )}
            {profile.email && (
              <div className="flex items-center gap-2 text-xs text-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate font-normal">{profile.email}</span>
              </div>
            )}
            {profile.phone && (
              <div className="flex items-center gap-2 text-xs text-foreground">
                <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="font-normal">{profile.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tags */}
        {profile.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {profile.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-950 dark:text-amber-200 border-amber-500/30 font-medium px-2 py-0.5 rounded-md">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 gap-2.5 border-b border-border p-3.5 bg-muted/30">
        <button
          type="button"
          onClick={() => setListView('open')}
          className={cn(
            'rounded-xl border bg-card p-3 text-center shadow-2xs transition-all cursor-pointer hover:border-amber-500/40',
            listView === 'open'
              ? 'border-amber-500/50 ring-1 ring-amber-500/30'
              : 'border-border',
          )}
        >
          <div className="text-xl font-bold text-foreground">
            {openTickets.length}
          </div>
          <div className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mt-0.5">
            Open Tickets
          </div>
        </button>
        <button
          type="button"
          onClick={() => setListView('resolved')}
          className={cn(
            'rounded-xl border bg-card p-3 text-center shadow-2xs transition-all cursor-pointer hover:border-amber-500/40',
            listView === 'resolved'
              ? 'border-amber-500/50 ring-1 ring-amber-500/30'
              : 'border-border',
          )}
        >
          <div className="text-xl font-bold text-foreground">
            {resolvedTickets.length}
          </div>
          <div className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mt-0.5">
            Resolved
          </div>
        </button>
      </div>

      {/* Tickets List */}
      <ScrollArea className="flex-1 p-4">
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
            {listView === 'open'
              ? `Open Tickets (${openTickets.length})`
              : `Resolved Tickets (${resolvedTickets.length})`}
          </h4>
          {visibleTickets.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">
              {listView === 'open'
                ? 'No active tickets for this client.'
                : 'No resolved tickets for this client.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {visibleTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTicketSelect?.(t.id)}
                  className={cn(
                    'w-full rounded-xl border bg-background p-3.5 space-y-2 text-left transition-all shadow-2xs cursor-pointer hover:border-amber-500/40',
                    ticketId === t.id
                      ? 'border-amber-500 ring-1 ring-amber-500/30'
                      : 'border-border',
                  )}
                >
                  <div className="font-semibold text-xs text-foreground tracking-tight line-clamp-2">{t.title}</div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      #{t.ticketNumber}
                    </span>
                    <span className={`text-[9px] font-semibold uppercase px-2 py-0.5 rounded-md border ${statusStyle(t.status)}`}>
                      {t.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </ScrollArea>
    </aside>
  );
}
