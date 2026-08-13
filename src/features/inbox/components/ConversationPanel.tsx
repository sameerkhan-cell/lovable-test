import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTicket } from '@/features/tickets/hooks';
import { useCustomer360 } from '@/features/customers/hooks';
import { useMessages, useSendMessage } from '@/features/conversations/hooks';
import { useMyWhatsAppInstance } from '@/features/whatsapp/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { useSocket } from '@/lib/socket/SocketProvider';
import { ScrollArea, Separator } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState, PanelLoading } from '@/components/feedback/states';
import { Inbox, AlertCircle } from 'lucide-react';
import { MessageComposer } from '@/features/conversations/components/MessageComposer';
import { MessageList } from '@/features/conversations/components/MessageList';
import { TicketTimeline } from '@/features/tickets/components/TicketTimeline';
import { TicketHeader } from '@/features/tickets/components/TicketHeader';
import { TicketNotesPanel } from './TicketNotesPanel';
import { getFriendlyApiError } from '@/lib/api/errors';
import { useTicketTimeline } from '@/features/tickets/hooks';

export function ConversationPanel({
  ticketId,
  onTicketDeleted,
}: {
  ticketId: string | null;
  onTicketDeleted?: () => void;
}) {
  const features = useFeatureFlags();
  const { data: ticket, isLoading, isError, error, refetch } = useTicket(ticketId);
  const { data: customer360, isLoading: customerLoading } = useCustomer360(ticket?.customerId ?? null);
  const conversation = useMemo(
    () => customer360?.conversations.find((c) => c.ticketId === ticketId),
    [customer360, ticketId],
  );
  const {
    data: messages,
    isLoading: messagesLoading,
    isError: messagesError,
    refetch: refetchMessages,
  } = useMessages(conversation?.id ?? null);
  const { data: timeline, isLoading: timelineLoading } = useTicketTimeline(ticketId);
  const sendMessage = useSendMessage(conversation?.id ?? 'skip');
  const whatsapp = useMyWhatsAppInstance();
  const { joinTicket, joinConversation } = useSocket();

  useEffect(() => {
    if (ticketId) joinTicket(ticketId);
    if (conversation?.id) joinConversation(conversation.id);
  }, [ticketId, conversation?.id, joinTicket, joinConversation]);

  if (!ticketId) {
    return (
      <EmptyState
        icon={Inbox}
        title="Select a ticket from inbox"
        description="Choose a support ticket to view conversation, customer profile, and action details."
      />
    );
  }

  if (isLoading) {
    return <PanelLoading label="Loading ticket details..." />;
  }

  if (isError || !ticket) {
    const friendly = getFriendlyApiError(error);
    return (
      <ErrorState
        title={friendly.title}
        description={friendly.description}
        onRetry={() => refetch()}
      />
    );
  }

  const showClientChat =
    features.clientChat && conversation?.channel === 'WHATSAPP' && Boolean(conversation.id);
  const whatsappConnected = whatsapp.data?.status?.toLowerCase() === 'connected';

  if (!showClientChat) {
    return (
      <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <TicketHeader ticketId={ticketId} onDeleted={onTicketDeleted} />
        <TicketNotesPanel ticketId={ticketId} />
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
      <TicketHeader
        ticketId={ticketId}
        conversationChannel={conversation?.channel}
        onDeleted={onTicketDeleted}
      />

      {!whatsappConnected && (
        <div className="flex items-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Customer WhatsApp messages</strong> require active account connection.{' '}
            <Link to="/settings/whatsapp" className="font-semibold underline hover:text-emerald-600 dark:hover:text-white">
              Connect in Settings
            </Link>
          </span>
        </div>
      )}

      <div className="grid min-h-0 flex-1 grid-rows-[1fr_auto]">
        <ScrollArea className="p-4 space-y-4">
          {customerLoading ? (
            <PanelLoading label="Loading message history..." />
          ) : (
            <div className="space-y-3">
              {messagesError ? (
                <ErrorState
                  title="Could not load messages"
                  description="Please check connection and retry."
                  onRetry={() => refetchMessages()}
                />
              ) : (
                <MessageList messages={messages} isLoading={messagesLoading} />
              )}
            </div>
          )}

          <Separator className="bg-border my-4" />
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Internal Notes & Team Comments</h3>
          <div className="min-h-[280px] rounded-xl border border-border bg-card overflow-hidden shadow-xs">
            <TicketNotesPanel ticketId={ticketId} />
          </div>

          <Separator className="bg-border my-4" />
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Activity Timeline</h3>
          {timelineLoading ? (
            <PanelLoading label="Loading timeline events..." />
          ) : (
            <TicketTimeline items={timeline ?? []} />
          )}
        </ScrollArea>

        <div className="border-t border-border bg-card p-4">
          <MessageComposer
            canSendCustomer={whatsappConnected}
            isSending={sendMessage.isPending}
            onSend={(text, visibility) => {
              sendMessage.mutate({ text, visibility });
            }}
          />
        </div>
      </div>
    </div>
  );
}
