import { useEffect, useRef, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { triggerVariants } from '@/components/ui/select';
import { DateRangeCalendar } from './DateRangeCalendar';

function formatShortIso(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

export function DateRangePicker({
  from,
  to,
  onChange,
  className,
  placeholder = 'Date range',
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const label =
    from && to
      ? `${formatShortIso(from)} – ${formatShortIso(to)}`
      : from || to
        ? `${from ? formatShortIso(from) : '…'} – ${to ? formatShortIso(to) : '…'}`
        : placeholder;

  const hasRange = from || to;

  return (
    <div ref={rootRef} className={cn('relative shrink-0', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          triggerVariants({ size: 'default', variant: 'settings' }),
          'w-[200px] shadow-xs',
        )}
      >
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="min-w-0 truncate">{label}</span>
      </button>

      {hasRange && (
        <button
          type="button"
          className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-500 hover:bg-slate-100 dark:border-border dark:bg-card"
          onClick={(e) => {
            e.stopPropagation();
            onChange('', '');
            setOpen(false);
          }}
          aria-label="Clear date range"
        >
          <X className="h-3 w-3" />
        </button>
      )}

      {open && (
        <div className="absolute right-0 top-full z-[120] mt-1.5 w-[280px] rounded-xl border border-border bg-card p-2 shadow-xl">
          <DateRangeCalendar
            from={from}
            to={to}
            onChange={(f, t) => {
              onChange(f, t);
              if (f && t && f !== t) setOpen(false);
              if (f && t && f === t) setOpen(false);
            }}
            className="border-slate-300 shadow-md"
          />
        </div>
      )}
    </div>
  );
}
