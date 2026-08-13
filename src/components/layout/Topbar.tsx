import { LogOut, Loader2, Search, Wifi, WifiOff } from 'lucide-react';
import { useAuthUser, useLogout } from '@/features/auth/hooks';
import { useSocket } from '@/lib/socket/SocketProvider';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from './ThemeToggle';
import { getDisplayName } from '@/lib/utils/cn';

export function Topbar({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const { data: user } = useAuthUser();
  const logout = useLogout();
  const { status } = useSocket();

  const statusLabel =
    status === 'connected' ? 'Live' : status === 'connecting' ? 'Reconnecting...' : 'Offline';

  const statusClass =
    status === 'connected'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : status === 'connecting'
        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400';

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="hidden gap-2 text-muted-foreground sm:flex"
          onClick={onOpenSearch}
        >
          <Search className="h-4 w-4" />
          Search
          <kbd className="rounded bg-muted px-1.5 text-[10px]">Ctrl+K</kbd>
        </Button>
        <Button variant="ghost" size="icon" className="sm:hidden" onClick={onOpenSearch}>
          <Search className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusClass}`}>
          {status === 'connecting' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : status === 'connected' ? (
            <Wifi className="h-3.5 w-3.5" />
          ) : (
            <WifiOff className="h-3.5 w-3.5" />
          )}
          {statusLabel}
        </div>
        <ThemeToggle />
        <NotificationBell />
        {user && (
          <div className="flex items-center gap-2">
            <UserAvatar
              firstName={user.firstName}
              lastName={user.lastName}
              email={user.email}
            />
            <div className="hidden sm:block">
              <div className="text-sm font-medium">
                {getDisplayName(user.firstName, user.lastName, user.email)}
              </div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={() => logout.mutate()} title="Logout">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
