import type { ReactNode } from 'react';
import { MessageReadStatus } from './MessageReadStatus';
import { cn } from '@/lib/utils/cn';

export function ChatBubbleMeta({
  time,
  read,
  showReadStatus,
  variant = 'customer',
  className,
}: {
  time: string;
  read?: boolean;
  showReadStatus?: boolean;
  variant?: 'customer' | 'agent';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap align-baseline',
        'ml-10 text-[10px] font-medium tabular-nums leading-none translate-y-[6px]',
        className,
      )}
    >
      <span>{time}</span>
      {showReadStatus && <MessageReadStatus read={Boolean(read)} variant={variant} />}
    </span>
  );
}

/** Time stays on the same line as short text; wraps naturally on long messages. */
export function ChatBubbleTextWithTime({
  time,
  children,
  textClassName,
  timeClassName,
  read,
  showReadStatus,
  readVariant = 'customer',
}: {
  time: string;
  children: ReactNode;
  textClassName?: string;
  timeClassName?: string;
  read?: boolean;
  showReadStatus?: boolean;
  readVariant?: 'customer' | 'agent';
}) {
  return (
    <span className={cn('inline-block max-w-full leading-snug', textClassName)}>
      {children}
      <ChatBubbleMeta
        time={time}
        read={read}
        showReadStatus={showReadStatus}
        variant={readVariant}
        className={timeClassName}
      />
    </span>
  );
}

export function ChatBubbleTimeOnly({
  time,
  className,
  read,
  showReadStatus,
  readVariant = 'customer',
}: {
  time: string;
  className?: string;
  read?: boolean;
  showReadStatus?: boolean;
  readVariant?: 'customer' | 'agent';
}) {
  return (
    <span className="inline-block max-w-full">
      <ChatBubbleMeta
        time={time}
        read={read}
        showReadStatus={showReadStatus}
        variant={readVariant}
        className={className}
      />
    </span>
  );
}
