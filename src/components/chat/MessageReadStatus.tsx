import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export function MessageReadStatus({
  read,
  variant = 'customer',
}: {
  read: boolean;
  variant?: 'customer' | 'agent';
}) {
  const readColor =
    variant === 'customer' ? 'text-sky-300' : 'text-sky-500 dark:text-sky-400';
  const sentColor =
    variant === 'customer' ? 'text-amber-100/85' : 'text-slate-500 dark:text-slate-400';

  if (read) {
    return (
      <span className={cn('inline-flex items-center', readColor)} aria-label="Read">
        <Check className="h-3 w-3 stroke-[3]" />
        <Check className="-ml-1.5 h-3 w-3 stroke-[3]" />
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center', sentColor)} aria-label="Sent">
      <Check className="h-3 w-3 stroke-[3]" />
    </span>
  );
}
