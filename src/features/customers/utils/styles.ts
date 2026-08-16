import { cn } from '@/lib/utils/cn';

export function customerStatusPill(status: string) {
  const active = status === 'ACTIVE';
  return cn(
    'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-xs',
    active
      ? 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-600/50'
      : 'bg-slate-500 text-white border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-500',
  );
}

export function companyPill() {
  return pillBase(
    'bg-slate-100 text-slate-800 border-slate-300 normal-case tracking-normal font-semibold dark:bg-muted dark:text-foreground dark:border-border',
  );
}

export function portalPinPill() {
  return pillBase(
    'bg-amber-200 text-amber-950 border-amber-500 normal-case tracking-normal font-semibold gap-2 py-1 px-2 dark:bg-amber-900/45 dark:text-amber-100 dark:border-amber-600/45',
  );
}

export function ticketStatusPill(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-900/45 dark:text-emerald-100 dark:border-emerald-600/50';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
      return 'bg-slate-600 text-white border-slate-700 dark:bg-slate-500 dark:border-slate-500';
    case 'IN_PROGRESS':
    case 'OPEN':
      return 'bg-amber-600 text-white border-amber-700 dark:bg-amber-600 dark:border-amber-600';
    case 'NEW':
      return 'bg-amber-500 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500';
    case 'REOPENED':
      return 'bg-orange-500 text-white border-orange-600 dark:bg-orange-900/40 dark:text-orange-100 dark:border-orange-600/50';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-muted dark:text-foreground dark:border-border';
  }
}

export function pillBase(className?: string) {
  return cn(
    'inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold truncate',
    className,
  );
}

/** Customer list card — light theme contrast */
export const customerCardClass = cn(
  'group flex flex-col rounded-xl border p-4 transition-all',
  'border-slate-200 bg-white shadow-sm',
  'hover:border-amber-500 hover:shadow-md hover:ring-1 hover:ring-amber-500/25',
  'dark:border-border dark:bg-card dark:shadow-xs dark:hover:border-amber-500/45 dark:hover:ring-amber-500/20',
);

export const customerAvatarClass =
  'h-12 w-12 shrink-0 border-2 border-amber-400/80 text-sm !bg-amber-100 !text-amber-900 font-bold dark:!bg-amber-950/50 dark:!text-amber-200 dark:border-amber-500/50';

export const customerPageBg = 'bg-slate-50 dark:bg-background';

export const customerHeaderClass =
  'shrink-0 border-b border-slate-200 bg-white px-4 py-4 md:px-6 dark:border-border dark:bg-card/95';

export const customerContactText = 'text-slate-700 dark:text-foreground/80';

export const customerContactIcon = 'text-slate-500 dark:text-muted-foreground';

export const customerDivider = 'border-t border-slate-200 pt-3 dark:border-border/60';
