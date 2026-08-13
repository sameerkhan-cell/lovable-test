import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MessageSquare, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useConversations, useMessages, useSendMessage } from '@/features/conversations/hooks';
import { useMyWhatsAppInstance } from '@/features/whatsapp/hooks';
import { MessageList } from '@/features/conversations/components/MessageList';
import { MessageComposer } from '@/features/conversations/components/MessageComposer';
import { useSocket } from '@/lib/socket/SocketProvider';
import { useEffect } from 'react';
import { formatDateTime } from '@/lib/utils/format';
import { getDisplayName } from '@/lib/utils/cn';
import { channelLabel } from '@/lib/utils/format';

export function MessagesPage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: conversations, isLoading, isError, refetch } = useConversations(search, false);
  const { data: messages, isLoading: messagesLoading } = useMessages(selectedId);
  const sendMessage = useSendMessage(selectedId ?? 'skip');
  const whatsapp = useMyWhatsAppInstance();
  const { joinConversation } = useSocket();
  const selected = conversations?.find((c) => c.id === selectedId);

  useEffect(() => {
    if (selectedId) joinConversation(selectedId);
  }, [selectedId, joinConversation]);

  const isWhatsApp = selected?.channel === 'WHATSAPP';
  const whatsappConnectedForCustomer =
    !isWhatsApp || whatsapp.data?.status?.toLowerCase() === 'connected';

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      <div className="flex w-80 shrink-0 flex-col border-r border-border bg-card">
        <div className="border-b border-border p-4">
          <h1 className="text-lg font-bold">Messages</h1>
          <p className="text-xs text-muted-foreground">WhatsApp-style chat history</p>
          <div className="relative mt-3">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search chats..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          {isError && <ErrorState onRetry={() => refetch()} />}
          {!isLoading && !isError && conversations?.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`flex w-full flex-col gap-1 border-b border-border px-4 py-3 text-left hover:bg-muted/50 ${
                selectedId === c.id ? 'bg-accent' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{c.customer.displayName}</span>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatDateTime(c.lastMessageAt).split(',')[1]?.trim() ?? ''}
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {c.lastMessagePreview || c.ticketTitle}
              </p>
              <div className="flex gap-1">
                <Badge variant="secondary" className="text-[10px]">{channelLabel(c.channel)}</Badge>
                <Badge variant="secondary" className="text-[10px]">#{c.ticketNumber}</Badge>
              </div>
            </button>
          ))}
          {!isLoading && conversations?.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-4 py-16 text-center text-sm text-muted-foreground">
              <MessageSquare className="h-8 w-8 opacity-40" />
              No conversations yet
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-background">
        {!selected ? (
          <div className="flex flex-1 flex-col items-center justify-center text-muted-foreground">
            <MessageSquare className="mb-3 h-12 w-12 opacity-30" />
            <p>Select a chat to open conversation</p>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-card px-4 py-3">
              <div className="font-semibold">{selected.customer.displayName}</div>
              <div className="text-xs text-muted-foreground">
                #{selected.ticketNumber} · {selected.ticketTitle}
                {selected.assignee && (
                  <> · {getDisplayName(selected.assignee.firstName, selected.assignee.lastName, selected.assignee.email)}</>
                )}
              </div>
              <Link to={`/inbox?ticket=${selected.ticketId}`} className="text-xs text-primary hover:underline">
                Open in Inbox →
              </Link>
            </div>

            {!whatsappConnectedForCustomer && isWhatsApp && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
                <strong>Customer messages</strong> need WhatsApp.{' '}
                <Link to="/settings/whatsapp" className="font-medium underline">
                  Connect in Settings
                </Link>
                . <strong>Internal chat</strong> works without WhatsApp.
              </div>
            )}

            <div className="flex-1 overflow-auto p-4">
              <MessageList messages={messages} isLoading={messagesLoading} />
            </div>

            <div className="border-t border-border bg-card p-4">
              <MessageComposer
                canSendCustomer={whatsappConnectedForCustomer}
                isSending={sendMessage.isPending}
                onSend={(text, visibility) => sendMessage.mutate({ text, visibility })}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
