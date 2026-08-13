import { LogOut, Loader2, Search, WifiOff } from 'lucide-react';
import { useAuthUser, useLogout } from '@/features/auth/hooks';
import { useSocket } from '@/lib/socket/SocketProvider';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import { NotificationBell } from './NotificationBell';
import { getDisplayName } from '@/lib/utils/cn';

export function Topbar({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const { data: user } = useAuthUser();
  const logout = useLogout();
  const { status } = useSocket();

  const statusLabel =
    status === 'connected' ? 'Realtime Live' : status === 'connecting' ? 'Reconnecting...' : 'Offline';

  const statusClass =
    status === 'connected'
      ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
      : status === 'connecting'
        ? 'border-amber-500/40 bg-amber-950/50 text-amber-300'
        : 'border-rose-500/40 bg-rose-950/50 text-rose-300';

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-4 z-10">
      {/* Left: Quick Search */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          className="hidden gap-2.5 border-slate-800 bg-slate-900/90 text-xs text-slate-400 hover:border-slate-700 hover:bg-slate-800 hover:text-slate-200 sm:flex w-64 justify-between"
          onClick={onOpenSearch}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-emerald-400" />
            Search tickets, clients...
          </span>
          <kbd className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] font-mono text-emerald-400">⌘K</kbd>
        </Button>
        <Button variant="ghost" size="icon" className="sm:hidden text-slate-400" onClick={onOpenSearch}>
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* Right: Realtime status, notifications, User profile */}
      <div className="flex items-center gap-3.5">
        <div className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-xs ${statusClass}`}>
          {status === 'connecting' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
          ) : status === 'connected' ? (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-rose-400" />
          )}
          <span>{statusLabel}</span>
        </div>

        <NotificationBell />

        <div className="h-4 w-[1px] bg-slate-800" />

        {user && (
          <div className="flex items-center gap-2.5">
            <UserAvatar
              firstName={user.firstName}
              lastName={user.lastName}
              email={user.email}
            />
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-slate-100">
                {getDisplayName(user.firstName, user.lastName, user.email)}
              </div>
              <div className="text-[10px] text-slate-400">{user.email}</div>
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={() => logout.mutate()}
          title="Sign out"
          className="text-slate-400 hover:text-rose-400 hover:bg-rose-950/30"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
