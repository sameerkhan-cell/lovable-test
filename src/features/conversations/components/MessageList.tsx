import { MessageBubble } from './MessageBubble';
import { EmptyState } from '@/components/feedback/states';
import { MessageSquare } from 'lucide-react';
import { Skeleton } from '@/components/ui/scroll-area';
import type { Message } from '../types';

export function MessageList({
  messages,
  isLoading,
}: {
  messages?: Message[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="ml-auto h-16 w-3/4" />
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No conversation yet"
        description="When the customer sends a message, it will appear here in real time."
      />
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
    </div>
  );
}
