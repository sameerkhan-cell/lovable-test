import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInboxTickets, parseInboxFilter, getInboxFilterCounts } from '@/features/tickets/hooks';
import { useAuthUser } from '@/features/auth/hooks';
import { useWorkspace } from '@/lib/workspaces/WorkspaceProvider';
import type { InboxFilter } from '@/features/tickets/types';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { TicketListPanel } from '../components/TicketListPanel';
import { ConversationPanel } from '../components/ConversationPanel';
import { CustomerPanel } from '../components/CustomerPanel';
import { CreateTicketDialog } from '../components/CreateTicketDialog';
import { ServerErrorState } from '@/components/feedback/states';
import { ApiError } from '@/lib/api/client';
import { cn } from '@/lib/utils/cn';

export function InboxPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseInboxFilter(searchParams.get('filter'));
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [showCreate, setShowCreate] = useState(false);
  const selectedId = searchParams.get('ticket');
  const { data: user } = useAuthUser();
  const { activeWorkspaceId, activeWorkspace } = useWorkspace();
  const { tickets, allTickets, isLoading, isError, error, refetch } = useInboxTickets(
    filter,
    search,
    activeWorkspaceId,
  );
  const filterCounts = getInboxFilterCounts(allTickets, user?.id);
  const { ticketListCollapsed, customerPanelCollapsed, toggleCustomerPanel } = useLayoutPreferences();

  const handleSelect = (ticketId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('ticket', ticketId);
    setSearchParams(next);
  };

  const handleFilterChange = (nextFilter: InboxFilter) => {
    const next = new URLSearchParams(searchParams);
    next.set('filter', nextFilter);
    setSearchParams(next);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next);
  };

  const serverDown =
    isError &&
    (error instanceof ApiError
      ? error.status === 0 || error.status >= 500
      : true);

  if (serverDown && !isLoading && tickets.length === 0) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <ServerErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  const handleTicketDeleted = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('ticket');
    setSearchParams(next);
    refetch();
  };

  const handleCreated = (ticketId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('filter', 'team');
    next.set('ticket', ticketId);
    setSearchParams(next);
    void refetch();
  };

  return (
    <>
      <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
        <div className={cn(ticketListCollapsed && 'hidden md:block md:w-10')}>
          <TicketListPanel
            tickets={tickets}
            selectedId={selectedId}
            filter={filter}
            search={search}
            onSearchChange={handleSearchChange}
            onFilterChange={handleFilterChange}
            onSelect={handleSelect}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            onCreateClick={() => setShowCreate(true)}
            onTicketDeleted={handleTicketDeleted}
            collapsed={ticketListCollapsed}
            filterCounts={filterCounts}
          />
        </div>
        <ConversationPanel ticketId={selectedId} onTicketDeleted={handleTicketDeleted} />
        {!customerPanelCollapsed && (
          <CustomerPanel ticketId={selectedId} onTicketSelect={handleSelect} />
        )}
        {customerPanelCollapsed && selectedId && (
          <div className="flex w-10 shrink-0 flex-col items-center border-l border-border bg-card py-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCustomerPanel}
              title="Show client info"
            >
              <User className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      <CreateTicketDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
        workspaceId={activeWorkspaceId}
        workspaceCustomerId={activeWorkspace?.customerId}
        workspaceCustomerName={activeWorkspace?.customerName}
      />
    </>
  );
}
