import { Inbox, MessageSquare, User, AlertTriangle, ServerCrash, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
}: {
  icon?: typeof Inbox;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-slate-950/40">
      <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-900/30 border border-emerald-500/20 text-emerald-400 shadow-inner">
        <Icon className="h-7 w-7" />
        <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-emerald-400 animate-pulse" />
      </div>
      <h3 className="text-base font-bold text-slate-100">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs text-slate-400 leading-relaxed">{description}</p>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-slate-950/40">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-950/50 border border-rose-500/30 text-rose-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-slate-100">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-slate-400">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4 text-xs border-slate-800 hover:border-slate-700" onClick={onRetry}>
          Retry Connection
        </Button>
      )}
    </div>
  );
}

export function ServerErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-slate-950/40">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-950/50 border border-amber-500/30 text-amber-400">
        <ServerCrash className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-slate-100">Unable to connect to support server</h3>
      <p className="mt-1 max-w-sm text-xs text-slate-400">
        Check that your backend server is running and accessible.
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4 text-xs" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function PanelLoading({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <div className="text-xs font-medium text-slate-400 animate-pulse">{label}</div>
      <div className="h-10 w-56 animate-pulse rounded-lg bg-slate-900/80 border border-slate-800/50" />
      <div className="h-36 w-full animate-pulse rounded-xl bg-slate-900/80 border border-slate-800/50" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-slate-900/80 border border-slate-800/50" />
    </div>
  );
}

export { MessageSquare, User };
