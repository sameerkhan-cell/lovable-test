import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Loader2, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export const triggerVariants = cva(
  'flex w-full relative items-center gap-2 border text-left font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      size: {
        sm: 'h-8 rounded-lg px-2.5 text-xs',
        md: 'h-9 rounded-xl px-3 text-xs shadow-2xs',
        default: 'h-10 rounded-lg px-3 text-sm',
      },
      variant: {
        default:
          'border-border bg-background hover:bg-muted/50 text-foreground dark:bg-background',
        card: 'border-border bg-card hover:bg-muted/40 text-foreground',
        settings:
          'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-muted/40',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  },
);

export const selectTriggerClass = triggerVariants({ size: 'default', variant: 'settings' });

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  disabled,
  className,
  size,
  variant,
  searchable,
  searchPlaceholder = 'Search…',
  emptyMessage = 'No results',
  leftIcon: LeftIcon,
  id,
  'aria-label': ariaLabel,
  loading,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: VariantProps<typeof triggerVariants>['size'];
  variant?: VariantProps<typeof triggerVariants>['variant'];
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  leftIcon?: LucideIcon;
  id?: string;
  'aria-label'?: string;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  const isSearchable = searchable ?? options.length >= 7;

  const selected = options.find((o) => o.value === value);
  const displayLabel = selected?.label ?? (value ? value : placeholder);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

  useEffect(() => {
    if (!open) {
      setSearch('');
      return;
    }
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pick = (next: string) => {
    onValueChange(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        id={id}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled || loading}
        onClick={() => setOpen((v) => !v)}
        className={cn(triggerVariants({ size, variant }), LeftIcon && 'pl-8.5')}
      >
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground shrink-0" />
        )}
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-slate-900 dark:text-foreground',
            !selected && !value && 'text-muted-foreground',
          )}
        >
          {loading ? 'Loading…' : displayLabel}
        </span>
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground" />
        ) : (
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform',
              open && 'rotate-180',
            )}
          />
        )}
      </button>

      {open && (
        <div
          className="absolute left-0 top-full z-[120] mt-1.5 min-w-full w-max max-w-[min(100vw-2rem,320px)] rounded-xl border border-border bg-card p-2 shadow-xl"
          role="listbox"
        >
          {isSearchable && (
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-amber-500/50"
              />
            </div>
          )}

          <div className="max-h-52 overflow-y-auto space-y-0.5">
            {filtered.length === 0 ? (
              <p className="px-2 py-2 text-xs text-muted-foreground text-center">{emptyMessage}</p>
            ) : (
              filtered.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value || '__empty'}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    onClick={() => pick(option.value)}
                    className={cn(
                      'flex w-full items-center rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors',
                      option.disabled && 'opacity-50 pointer-events-none',
                      isSelected
                        ? 'bg-amber-600 text-white shadow-xs hover:bg-amber-700'
                        : 'text-foreground hover:bg-muted/80 dark:hover:bg-muted/60',
                    )}
                  >
                    <span className="truncate" title={option.label}>{option.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Label + Select field for forms */
export function SelectField({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="text-sm font-bold text-slate-800 dark:text-foreground">{label}</label>
      {children}
      {hint && <p className="text-xs font-medium text-muted-foreground">{hint}</p>}
    </div>
  );
}
