import { cn } from '@/lib/utils/cn';

export const dashboardPageBg = 'bg-slate-50 dark:bg-background';

export const dashboardHeaderClass =
  'shrink-0 border-b border-slate-200 bg-white px-4 py-4 md:px-6 dark:border-border dark:bg-card/95';

export const dashboardCardClass = cn(
  'rounded-xl border border-slate-200 bg-white shadow-sm dark:border-border dark:bg-card',
);

export const dashboardStatLabel =
  'text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-muted-foreground';

export const dashboardStatValue = 'text-2xl font-bold tabular-nums text-slate-900 dark:text-foreground';

export const dashboardSectionTitle = 'text-sm font-bold text-slate-900 dark:text-foreground';

export const dashboardMuted = 'text-sm font-medium text-slate-600 dark:text-muted-foreground';

/** Shared app page shell (dashboard, reports, employees, etc.) */
export const appPageBg = dashboardPageBg;
export const appHeaderClass = dashboardHeaderClass;
export const appCardClass = dashboardCardClass;
export const appStatLabel = dashboardStatLabel;
export const appStatValue = dashboardStatValue;
export const appSectionTitle = dashboardSectionTitle;
export const appMuted = dashboardMuted;

export function appStatCardClass(accent?: string) {
  return cn('rounded-xl border p-4 shadow-sm', accent ?? 'border-slate-200 bg-white dark:border-border dark:bg-card');
}
