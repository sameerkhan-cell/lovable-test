import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { customerPortalApi } from '../api';
import { useCustomerLogout, useCustomerProfile, customerPortalKeys } from '../hooks';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { CustomerPortalHeader } from '../components/CustomerPortalHeader';
import { CustomerTicketListPanel } from '../components/CustomerTicketListPanel';
import { CustomerConversationPanel } from '../components/CustomerConversationPanel';
import { CustomerTicketDetailPanel } from '../components/CustomerTicketDetailPanel';
import { OPEN_STATUSES, type PortalTicketFilter } from '../portal-theme';

export function CustomerPortalPage() {
  const profile = customerTokenStorage.getProfile();
  const logout = useCustomerLogout();
  const { data: me } = useCustomerProfile();

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('ticket');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<PortalTicketFilter>('all');
  const [detailCollapsed, setDetailCollapsed] = useState(false);

  const ticketsQuery = useQuery({
    queryKey: customerPortalKeys.tickets,
    queryFn: () => customerPortalApi.listTickets(),
  });

  const ticketQuery = useQuery({
    queryKey: customerPortalKeys.ticket(selectedId ?? ''),
    queryFn: () => customerPortalApi.getTicket(selectedId!),
    enabled: Boolean(selectedId),
    refetchInterval: selectedId ? 8000 : false,
  });

  const allTickets = ticketsQuery.data?.tickets ?? [];

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTickets.filter((t) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'open' && OPEN_STATUSES.has(t.status)) ||
        (filter === 'resolved' && !OPEN_STATUSES.has(t.status));
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.ticketNumber.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    });
  }, [allTickets, filter, search]);

  const handleSelect = (ticketId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('ticket', ticketId);
    setSearchParams(next);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <CustomerPortalHeader profile={profile} onLogout={logout} />

      <div className="flex flex-1 overflow-hidden">
        <CustomerTicketListPanel
          allTickets={allTickets}
          tickets={filteredTickets}
          selectedId={selectedId}
          filter={filter}
          search={search}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onSelect={handleSelect}
          isLoading={ticketsQuery.isLoading}
        />

        <CustomerConversationPanel
          ticketId={selectedId}
          ticket={ticketQuery.data?.ticket ?? null}
          comments={ticketQuery.data?.comments ?? []}
          isLoading={ticketQuery.isLoading && Boolean(selectedId)}
        />

        <CustomerTicketDetailPanel
          ticketId={selectedId}
          ticket={ticketQuery.data?.ticket ?? null}
          isLoading={ticketQuery.isLoading && Boolean(selectedId)}
          company={me?.company ?? profile?.organizationName}
          collapsed={detailCollapsed}
          onToggleCollapse={() => setDetailCollapsed((v) => !v)}
        />
      </div>
    </div>
  );
}
