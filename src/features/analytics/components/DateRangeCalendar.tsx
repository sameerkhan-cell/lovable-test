import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

function toIso(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(s: string) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DateRangeCalendar({
  from,
  to,
  onChange,
  className,
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  className?: string;
}) {
  const initialMonth = from ? parseIso(from) : new Date();
  const [viewMonth, setViewMonth] = useState(new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1));
  const [pickingEnd, setPickingEnd] = useState(false);

  const days = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const first = new Date(year, month, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date; inMonth: boolean }> = [];
    for (let i = 0; i < startPad; i++) {
      const d = new Date(year, month, -startPad + i + 1);
      cells.push({ date: d, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(year, month, d), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false });
    }
    return cells;
  }, [viewMonth]);

  const fromDate = from ? parseIso(from) : null;
  const toDate = to ? parseIso(to) : null;

  const pickDay = (date: Date) => {
    const iso = toIso(date);
    if (!pickingEnd || !from) {
      onChange(iso, iso);
      setPickingEnd(true);
      return;
    }
    if (iso < from) {
      onChange(iso, from);
    } else {
      onChange(from, iso);
    }
    setPickingEnd(false);
  };

  const inRange = (date: Date) => {
    if (!fromDate || !toDate) return false;
    const t = date.getTime();
    return t >= fromDate.getTime() && t <= toDate.getTime();
  };

  const monthLabel = viewMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className={cn('rounded-lg border border-slate-200 bg-white p-3 dark:border-border dark:bg-card', className)}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          className="rounded p-1 hover:bg-slate-100 dark:hover:bg-muted"
          onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-bold text-slate-900 dark:text-foreground">{monthLabel}</span>
        <button
          type="button"
          className="rounded p-1 hover:bg-slate-100 dark:hover:bg-muted"
          onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <p className="mb-2 text-[10px] font-semibold text-slate-600 dark:text-muted-foreground">
        {from && to ? `${from} → ${to}` : 'Select start and end date'}
      </p>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-[10px] font-bold text-slate-500 py-1">{w}</div>
        ))}
        {days.map(({ date, inMonth }, i) => {
          const iso = toIso(date);
          const selected = iso === from || iso === to;
          const ranged = inRange(date);
          return (
            <button
              key={i}
              type="button"
              disabled={!inMonth}
              onClick={() => inMonth && pickDay(date)}
              className={cn(
                'h-7 w-full rounded text-[11px] font-semibold transition-colors',
                !inMonth && 'text-slate-300 dark:text-muted-foreground/40',
                inMonth && !selected && !ranged && 'text-slate-800 hover:bg-amber-100 dark:text-foreground dark:hover:bg-amber-500/15',
                ranged && !selected && 'bg-amber-50 text-amber-900 dark:bg-amber-500/10',
                selected && 'bg-amber-600 text-white',
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      {(from || to) && (
        <button
          type="button"
          className="mt-2 text-[10px] font-bold text-amber-800 hover:underline dark:text-amber-400"
          onClick={() => { onChange('', ''); setPickingEnd(false); }}
        >
          Clear range
        </button>
      )}
    </div>
  );
}
