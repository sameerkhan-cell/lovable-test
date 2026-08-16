import { cn } from '@/lib/utils/cn';

export const employeesPageBg = 'bg-slate-50 dark:bg-background';

export const employeesHeaderClass =
  'shrink-0 border-b border-slate-200 bg-white px-4 py-4 md:px-6 dark:border-border dark:bg-card/95';

export const employeeCardClass = cn(
  'group flex flex-col rounded-xl border p-4 transition-all',
  'border-slate-200 bg-white shadow-sm',
  'hover:border-amber-500 hover:shadow-md hover:ring-1 hover:ring-amber-500/25',
  'dark:border-border dark:bg-card dark:shadow-xs dark:hover:border-amber-500/45 dark:hover:ring-amber-500/20',
);

export const employeeAvatarClass =
  'h-12 w-12 shrink-0 border-2 border-amber-400/80 text-sm !bg-amber-100 !text-amber-900 font-bold dark:!bg-amber-950/50 dark:!text-amber-200 dark:border-amber-500/50';

export function employeeStatusPill(status: string) {
  const active = status === 'ACTIVE';
  return cn(
    'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
    active
      ? 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-600/50'
      : 'bg-slate-500 text-white border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-500',
  );
}

export function rolePill(roleName: string) {
  const isAdmin = roleName.toLowerCase() === 'admin';
  return cn(
    'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
    isAdmin
      ? 'bg-amber-200 text-amber-950 border-amber-500 dark:bg-amber-900/45 dark:text-amber-100 dark:border-amber-600/45'
      : 'bg-slate-100 text-slate-800 border-slate-300 font-semibold normal-case tracking-normal dark:bg-muted dark:text-foreground dark:border-border',
  );
}

export const employeeLabelClass = 'text-sm font-bold text-slate-800 dark:text-foreground';

export const employeeFormCardClass =
  'rounded-xl border border-dashed border-amber-400/60 bg-white p-5 shadow-sm dark:border-amber-500/35 dark:bg-card';
