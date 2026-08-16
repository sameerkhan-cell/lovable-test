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
import { Inbox } from 'lucide-react';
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
        title="Select a ticket"
        description="Choose a ticket from the inbox or create a new one."
      />
    );
  }

  if (isLoading) {
    return <PanelLoading label="Loading ticket..." />;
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
      <div className="flex h-full min-w-0 flex-1 flex-col bg-background overflow-hidden">
        <TicketHeader ticketId={ticketId} onDeleted={onTicketDeleted} />
        <div className="flex-1 min-h-0 overflow-hidden">
          <TicketNotesPanel ticketId={ticketId} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-background overflow-hidden">
      <TicketHeader
        ticketId={ticketId}
        conversationChannel={conversation?.channel}
        onDeleted={onTicketDeleted}
      />

      {!whatsappConnected && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 shrink-0">
          <strong>Customer WhatsApp messages</strong> need your account connected.{' '}
          <Link to="/settings/whatsapp" className="font-medium underline">
            Connect in Settings
          </Link>
          . Internal notes work without WhatsApp.
        </div>
      )}

      <div className="grid min-h-0 flex-1 grid-rows-[1fr_auto]">
        <ScrollArea className="p-4">
          {customerLoading ? (
            <PanelLoading label="Loading conversation..." />
          ) : (
            <div className="space-y-3">
              {messagesError ? (
                <ErrorState
                  title="Could not load messages"
                  description="Please try again."
                  onRetry={() => refetchMessages()}
                />
              ) : (
                <MessageList messages={messages} isLoading={messagesLoading} />
              )}
            </div>
          )}

          <Separator className="my-4" />
          <h3 className="mb-2 text-sm font-semibold">Internal notes & comments</h3>
          <div className="min-h-[280px] h-[420px] rounded-lg border border-border overflow-hidden">
            <TicketNotesPanel ticketId={ticketId} />
          </div>

          <Separator className="my-4" />
          <h3 className="mb-2 text-sm font-semibold">Activity</h3>
          {timelineLoading ? (
            <PanelLoading label="Loading timeline..." />
          ) : (
            <TicketTimeline items={timeline ?? []} />
          )}
        </ScrollArea>

        <div className="border-t border-border bg-card p-4">
          <MessageComposer
            canSendCustomer={whatsappConnected}
            onSend={(text, visibility) => {
              sendMessage.mutate({ text, visibility });
            }}
          />
        </div>
      </div>
    </div>
  );
}
