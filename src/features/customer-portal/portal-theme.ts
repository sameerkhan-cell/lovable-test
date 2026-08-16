import { cn } from '@/lib/utils/cn';

export const OPEN_STATUSES = new Set([
  'NEW',
  'OPEN',
  'IN_PROGRESS',
  'WAITING_FOR_CUSTOMER',
  'WAITING_INTERNAL',
  'REOPENED',
]);

export type PortalTicketFilter = 'all' | 'open' | 'resolved';

export function formatPortalStatus(status: string) {
  return status.replace(/_/g, ' ');
}

/** Matches employee inbox status badge styles (light + dark). */
export function portalStatusClass(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-white text-slate-900 border-slate-400 font-semibold shadow-2xs dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
    case 'PENDING':
      return 'bg-slate-600 text-white border-slate-600 font-semibold shadow-2xs';
    case 'IN_PROGRESS':
    case 'OPEN':
      return 'bg-amber-600 text-white font-semibold border-amber-600 shadow-2xs';
    case 'NEW':
      return 'bg-amber-500 text-white border-amber-500 font-semibold shadow-2xs';
    case 'REOPENED':
      return 'bg-orange-600 text-white border-orange-600 font-semibold shadow-2xs';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

export function portalPriorityClass(priority: string) {
  switch (priority) {
    case 'URGENT':
      return 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/50 dark:text-red-200 dark:border-red-800';
    case 'HIGH':
      return 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-800';
    case 'MEDIUM':
      return 'bg-muted text-foreground border-border';
    case 'LOW':
      return 'bg-muted/60 text-muted-foreground border-border/60';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
}

export function portalFilterPillClass(active: boolean) {
  return cn(
    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all border cursor-pointer',
    active
      ? 'bg-amber-600 text-white border-amber-600 font-semibold shadow-xs'
      : 'bg-muted/50 border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground',
  );
}

export function portalFilterCountClass(active: boolean) {
  return cn(
    'min-w-[1.25rem] rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none text-center',
    active
      ? 'bg-white/25 text-white'
      : 'bg-background text-foreground border border-border shadow-2xs',
  );
}
