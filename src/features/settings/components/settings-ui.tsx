import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { selectTriggerClass } from '@/components/ui/select';

export const settingsPageClass = 'h-full min-h-0 overflow-auto bg-slate-50 dark:bg-background';

export const settingsInnerClass = 'mx-auto max-w-4xl p-4 md:p-6 space-y-6';

export const settingsWideInnerClass = 'mx-auto max-w-6xl p-4 md:p-6 space-y-6';

export function SettingsPage({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={settingsPageClass}>
      <div className={wide ? settingsWideInnerClass : settingsInnerClass}>{children}</div>
    </div>
  );
}

export function SettingsHeader({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/50 dark:bg-amber-500/15 dark:border-amber-500/35">
          <Icon className="h-5 w-5 text-amber-800 dark:text-amber-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">{title}</h1>
          {description && (
            <p className="mt-0.5 text-sm font-semibold text-slate-600 dark:text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

export function SettingsCard({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white shadow-sm dark:border-border dark:bg-card',
        className,
      )}
    >
      {(title || description) && (
        <div className="border-b border-slate-200 px-5 py-4 dark:border-border">
          {title && <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">{title}</h2>}
          {description && (
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div className={cn(title || description ? 'p-5' : 'p-5')}>{children}</div>
    </div>
  );
}

export function SettingsStatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 shadow-sm',
        accent ?? 'border-slate-200 bg-white dark:border-border dark:bg-card',
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-foreground">{value}</p>
    </div>
  );
}

export function SettingsLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <label className={cn('text-sm font-bold text-slate-800 dark:text-foreground', className)}>{children}</label>;
}

export function SettingsHelp({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('text-xs font-medium text-slate-600 dark:text-muted-foreground', className)}>
      {children}
    </p>
  );
}

export function SettingsSwitch({
  checked,
  onChange,
  'aria-label': ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  'aria-label'?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors border-2',
        checked
          ? 'bg-amber-600 border-amber-700 dark:bg-amber-600 dark:border-amber-600'
          : 'bg-slate-200 border-slate-300 dark:bg-muted dark:border-border',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
          checked ? 'left-5' : 'left-0.5',
        )}
      />
    </button>
  );
}

export function SettingsToggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="min-w-0">
        <p className="font-bold text-sm text-slate-900 dark:text-foreground">{label}</p>
        {description && (
          <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-muted-foreground">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors border-2',
          checked
            ? 'bg-amber-600 border-amber-700 dark:bg-amber-600 dark:border-amber-600'
            : 'bg-slate-200 border-slate-300 dark:bg-muted dark:border-border',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-5' : 'left-0.5',
          )}
        />
      </button>
    </div>
  );
}

export function SettingsTableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-border dark:bg-card">
      {children}
    </div>
  );
}

export function SettingsTable({ children }: { children: ReactNode }) {
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
        {children}
      </thead>
    </table>
  );
}

export function SettingsTh({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn('px-4 py-3', className)}>{children}</th>;
}

export function SettingsRow({ children }: { children: React.ReactNode }) {
  return <tr className="border-b border-slate-100 last:border-0 dark:border-border/60">{children}</tr>;
}

export function SettingsTd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={cn('px-4 py-3 text-slate-800 font-medium dark:text-foreground', className)}>{children}</td>
  );
}

export function SettingsEmpty({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-border dark:bg-card">
      <Icon className="h-10 w-10 text-slate-400 dark:text-muted-foreground" />
      <p className="font-bold text-slate-900 dark:text-foreground">{title}</p>
      {description && (
        <p className="max-w-md text-sm font-medium text-slate-600 dark:text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export function SettingsDataList({ data }: { data: unknown }) {
  if (!data) return <SettingsHelp>No data</SettingsHelp>;
  if (Array.isArray(data) && data.length === 0) {
    return <SettingsHelp>No items configured yet.</SettingsHelp>;
  }

  if (Array.isArray(data)) {
    return (
      <div className="space-y-2">
        {data.map((item, i) => (
          <div
            key={i}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-mono text-slate-800 dark:border-border dark:bg-muted/30 dark:text-foreground"
          >
            {typeof item === 'object' ? JSON.stringify(item, null, 2) : String(item)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <pre className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs font-mono text-slate-800 overflow-auto dark:border-border dark:bg-muted/30 dark:text-foreground">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export const settingsSelectClass = selectTriggerClass;

export const settingsInputClass =
  'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-border dark:bg-background';
