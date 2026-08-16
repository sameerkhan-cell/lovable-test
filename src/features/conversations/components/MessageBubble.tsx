import { Lock } from 'lucide-react';
import { formatTime } from '@/lib/utils/format';
import { attachmentIcon } from '@/lib/utils/format';
import { isOptimisticId } from '@/lib/optimistic/ids';
import type { Message } from '../types';

function deliveryLabel(message: Message): string | null {
  if (message.direction !== 'OUTBOUND') return null;
  const meta = message.metadata as { status?: string } | undefined;
  const status = meta?.status?.toUpperCase();
  if (status === 'READ' || status === 'PLAYED') return '✓✓ read';
  if (status === 'DELIVERY_ACK' || status === 'DELIVERED') return '✓ delivered';
  return '✓ sent';
}

export function MessageBubble({ message }: { message: Message }) {
  const isInbound = message.direction === 'INBOUND';
  const isInternal = message.visibility === 'INTERNAL';
  const isMedia = message.contentType !== 'text';
  const delivery = deliveryLabel(message);
  const isPending = isOptimisticId(message.id);

  if (isInternal) {
    return (
      <div className="flex justify-center">
        <div className="max-w-[90%] rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <div className="mb-1 flex items-center gap-1 text-[11px] font-medium">
            <Lock className="h-3 w-3" />
            Internal · Agent
          </div>
          <div className="whitespace-pre-wrap">{message.content}</div>
          <div className="mt-1 text-[10px] text-amber-700">{formatTime(message.createdAt)}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isInbound ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm transition-opacity ${
          isInbound
            ? 'rounded-tl-sm border border-border bg-card'
            : 'rounded-tr-sm bg-primary text-primary-foreground'
        } ${isPending ? 'opacity-80' : ''}`}
      >
        <div className={`mb-1 text-[11px] font-medium ${isInbound ? 'text-muted-foreground' : 'text-primary-foreground/80'}`}>
          {isInbound ? 'Customer' : 'Agent'}
        </div>

        {isMedia ? (
          <div className="flex items-center gap-2">
            <span>{attachmentIcon(message.contentType)}</span>
            <span>{message.content}</span>
          </div>
        ) : (
          <div className="whitespace-pre-wrap">{message.content}</div>
        )}

        <div className={`mt-1 flex items-center gap-2 text-[10px] ${isInbound ? 'text-muted-foreground' : 'text-primary-foreground/70'}`}>
          <span>{formatTime(message.createdAt)}</span>
          {delivery && <span>{delivery}</span>}
        </div>
      </div>
    </div>
  );
}

export function InternalNotePreview() {
  return (
    <div className="mb-2 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
      <Lock className="h-3.5 w-3.5 shrink-0" />
      <span>
        <strong>Internal chat</strong> — employees only, customer will not see this
      </span>
    </div>
  );
}
