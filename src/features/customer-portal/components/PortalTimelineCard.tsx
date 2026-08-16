import { Calendar } from 'lucide-react';
import { formatDateTime } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

export function PortalTimelineCard({
  company,
  createdAt,
  updatedAt,
  className,
  align = 'center',
}: {
  company?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  className?: string;
  align?: 'left' | 'center' | 'right';
}) {
  if (!company && !createdAt && !updatedAt) return null;

  const isLeft = align === 'left';
  const isRight = align === 'right';

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-background/50 p-3 w-full',
        isRight && 'ml-auto w-fit max-w-full',
        className,
      )}
    >
      <div
        className={cn(
          'mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground',
          isLeft && 'justify-start text-left',
          isRight && 'justify-end text-right',
          !isLeft && !isRight && 'justify-center',
        )}
      >
        <Calendar className="h-3.5 w-3.5 shrink-0" />
        Timeline
      </div>
      <div
        className={cn(
          'space-y-2 text-xs leading-relaxed',
          isLeft && 'text-left',
          isRight && 'text-right',
          !isLeft && !isRight && 'text-center',
        )}
      >
        {company && (
          <p className={cn((isLeft || isRight) && 'flex gap-1.5 flex-wrap', isLeft && 'justify-start', isRight && 'justify-end')}>
            <span className="font-semibold text-muted-foreground">Company</span>
            <span className="text-muted-foreground/70">-</span>
            <span className="font-bold text-amber-700 dark:text-amber-400">{company}</span>
          </p>
        )}
        {createdAt && (
          <p className={cn((isLeft || isRight) && 'flex gap-1.5 flex-wrap', isLeft && 'justify-start', isRight && 'justify-end')}>
            <span className="font-semibold text-muted-foreground">Created</span>
            <span className="text-muted-foreground/70">-</span>
            <span className="font-bold text-foreground">{formatDateTime(createdAt)}</span>
          </p>
        )}
        {updatedAt && (
          <p className={cn((isLeft || isRight) && 'flex gap-1.5 flex-wrap', isLeft && 'justify-start', isRight && 'justify-end')}>
            <span className="font-semibold text-muted-foreground">Last updated</span>
            <span className="text-muted-foreground/70">-</span>
            <span className="font-bold text-foreground">{formatDateTime(updatedAt)}</span>
          </p>
        )}
      </div>
    </div>
  );
}
