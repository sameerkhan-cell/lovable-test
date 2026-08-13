import { LogOut, Loader2, Search, WifiOff, Sun, Moon } from 'lucide-react';
import { useAuthUser, useLogout } from '@/features/auth/hooks';
import { useSocket } from '@/lib/socket/SocketProvider';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import { NotificationBell } from './NotificationBell';
import { getDisplayName } from '@/lib/utils/cn';

export function Topbar({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const { data: user } = useAuthUser();
  const logout = useLogout();
  const { status } = useSocket();
  const { theme, toggleTheme } = useLayoutPreferences();

  const statusLabel =
    status === 'connected' ? 'Realtime Live' : status === 'connecting' ? 'Reconnecting...' : 'Offline';

  const statusClass =
    status === 'connected'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300'
      : status === 'connecting'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300'
        : 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300';

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card/90 backdrop-blur-md px-4 z-10 transition-colors">
      {/* Left: Quick Search */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          className="hidden gap-2.5 border-border bg-muted/40 text-xs text-muted-foreground hover:bg-muted hover:text-foreground sm:flex w-64 justify-between"
          onClick={onOpenSearch}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-primary" />
            Search tickets, clients...
          </span>
          <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-mono text-primary">⌘K</kbd>
        </Button>
        <Button variant="ghost" size="icon" className="sm:hidden text-muted-foreground" onClick={onOpenSearch}>
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* Right: Realtime status, Theme toggle, notifications, User profile */}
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

        {/* Theme Toggle Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          className="h-8 w-8 text-muted-foreground hover:text-emerald-500 hover:bg-muted"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-emerald-600" />
          )}
        </Button>

        <NotificationBell />

        <div className="h-4 w-[1px] bg-border" />

        {user && (
          <div className="flex items-center gap-2.5">
            <UserAvatar
              firstName={user.firstName}
              lastName={user.lastName}
              email={user.email}
            />
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-foreground">
                {getDisplayName(user.firstName, user.lastName, user.email)}
              </div>
              <div className="text-[10px] text-muted-foreground">{user.email}</div>
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={() => logout.mutate()}
          title="Sign out"
          className="text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
