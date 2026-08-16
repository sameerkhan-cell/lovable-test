import { cn } from '@/lib/utils/cn';

interface PortalPinDisplayProps {
  pin: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Renders portal PIN as individual digit boxes for clear readability. */
export function PortalPinDisplay({ pin, size = 'md', className }: PortalPinDisplayProps) {
  const digits = pin.replace(/\s/g, '').split('');

  const boxClass =
    size === 'lg'
      ? 'h-12 w-12 text-2xl'
      : size === 'sm'
        ? 'h-7 min-w-7 px-1 text-sm'
        : 'h-10 w-10 text-xl';

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {digits.map((digit, index) => (
        <span
          key={`${digit}-${index}`}
          className={cn(
            'flex items-center justify-center rounded-lg border-2 border-amber-500 bg-amber-50 font-mono font-bold tabular-nums text-amber-900 shadow-xs',
            'dark:border-amber-500/70 dark:bg-amber-950/40 dark:text-amber-100',
            boxClass,
          )}
        >
          {digit}
        </span>
      ))}
    </div>
  );
}
