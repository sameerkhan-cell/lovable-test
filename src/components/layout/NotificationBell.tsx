import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNotifications, useMarkAllNotificationsRead, useMarkNotificationRead } from '@/features/notifications/hooks';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unread = notifications?.filter((n) => !n.readAt) ?? [];

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((v) => !v)}
        title="Notifications"
        className="relative text-slate-400 hover:text-slate-100"
      >
        <Bell className="h-4 w-4" />
        {unread.length > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 font-mono text-[9px] font-bold text-slate-950 shadow-sm shadow-emerald-500/50">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/80">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Notifications</span>
              {unread.length > 0 && (
                <button
                  type="button"
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                  onClick={() => markAllRead.mutate()}
                >
                  Mark all as read
                </button>
              )}
            </div>
            <ul className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
              {notifications?.length === 0 && (
                <li className="px-4 py-8 text-center text-xs text-slate-500">No new notifications</li>
              )}
              {notifications?.map((n) => (
                <li
                  key={n.id}
                  className={`cursor-pointer px-4 py-3 text-xs transition hover:bg-slate-800/70 ${
                    !n.readAt ? 'bg-emerald-950/20 border-l-2 border-emerald-500' : ''
                  }`}
                  onClick={() => !n.readAt && markRead.mutate(n.id)}
                >
                  <p className="font-medium text-slate-200">{n.title}</p>
                  <p className="mt-0.5 text-slate-400">{n.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
