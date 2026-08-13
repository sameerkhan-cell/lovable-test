import { useCustomer360 } from '@/features/customers/hooks';
import { useTicket } from '@/features/tickets/hooks';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState, ErrorState, PanelLoading } from '@/components/feedback/states';
import { User, PanelRightClose, Phone, Mail, Building, Ticket as TicketIcon } from 'lucide-react';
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
      <div className="flex h-full w-80 shrink-0 items-center justify-center border-l border-border bg-card/90 p-4">
        <EmptyState
          icon={User}
          title="Customer 360"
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

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card/90">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Client 360</span>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={toggleCustomerPanel} title="Hide panel">
          <PanelRightClose className="h-4 w-4" />
        </Button>
      </div>

      {/* Profile Card */}
      <div className="border-b border-border p-4 bg-muted/40">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar name={profile.displayName} className="h-11 w-11 border-2 border-amber-500/40 shadow-sm" />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-card" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold text-sm text-foreground">{profile.displayName}</h3>
            {profile.company && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Building className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                <span className="truncate">{profile.company}</span>
              </div>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-3.5 space-y-1.5 text-xs text-muted-foreground">
          {profile.email && (
            <div className="flex items-center gap-2 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
          )}
          {profile.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{profile.phone}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {profile.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {profile.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 font-semibold">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 gap-2 border-b border-border p-3 text-center bg-card">
        <div className="rounded-xl border border-border/80 p-2.5 bg-background/50">
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400">{openTickets.length}</div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wide">Open Tickets</div>
        </div>
        <div className="rounded-xl border border-border/80 p-2.5 bg-background/50">
          <div className="text-lg font-bold text-slate-700 dark:text-slate-300">{resolvedTickets.length}</div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wide">Resolved</div>
        </div>
      </div>

      {/* Tickets List */}
      <ScrollArea className="flex-1 p-4 space-y-4">
        <section>
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            <TicketIcon className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            Open Tickets ({openTickets.length})
          </h4>
          {openTickets.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No active tickets for this client.</p>
          ) : (
            <div className="space-y-2">
              {openTickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-border/70 bg-background/60 p-3 text-xs hover:border-amber-500/40 transition-colors">
                  <div className="font-semibold text-foreground truncate">{t.title}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">#{t.ticketNumber}</span>
                    <Badge variant="secondary" className="text-[9px] px-1.5 py-0 font-medium">
                      {t.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </ScrollArea>
    </aside>
  );
}
