import { formatDisplayDate, formatDisplayTime } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

export function PortalDateTime({
  iso,
  className,
  align = 'right',
  variant = 'default',
}: {
  iso: string;
  className?: string;
  align?: 'left' | 'right';
  variant?: 'default' | 'onPrimary';
}) {
  const onPrimary = variant === 'onPrimary';
  return (
    <div
      className={cn(
        'text-[10px] leading-tight tabular-nums shrink-0',
        align === 'right' && 'text-right',
        className,
      )}
    >
      <div
        className={cn(
          'font-bold',
          onPrimary ? 'text-white' : 'text-foreground',
        )}
      >
        {formatDisplayDate(iso)}
      </div>
      <div
        className={cn(
          'mt-0.5 font-semibold tabular-nums',
          onPrimary ? 'text-amber-100' : 'text-amber-700 dark:text-amber-400',
        )}
      >
        {formatDisplayTime(iso)}
      </div>
    </div>
  );
}
