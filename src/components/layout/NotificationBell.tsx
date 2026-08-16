import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  X,
  CheckCheck,
  User,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Hash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  useNotificationBucket,
  useUnreadNotificationCount,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from '@/features/notifications/hooks';
import type { NotificationItem, NotificationBucket } from '@/features/notifications/api';
import { cn, formatRelativeTime } from '@/lib/utils/cn';

const PANEL_TRANSITION_MS = 450;

type ColumnTheme = {
  title: string;
  icon: typeof Bell;
  headerClass: string;
  columnClass: string;
  badgeClass: string;
  unreadCard: string;
  readCard: string;
  paginationBtn: string;
};

const COLUMN_THEMES: Record<NotificationBucket, ColumnTheme> = {
  recent: {
    title: 'Recent',
    icon: Bell,
    headerClass:
      'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:bg-amber-500/20 dark:border-amber-500/45 dark:text-amber-100',
    columnClass:
      'border-amber-500/30 bg-amber-500/[0.05] dark:border-amber-500/25 dark:bg-amber-950/20',
    badgeClass: 'bg-amber-600 text-white border-amber-600',
    unreadCard:
      'border-amber-500/50 bg-white dark:bg-card ring-1 ring-amber-500/25 shadow-sm dark:border-amber-500/45',
    readCard:
      'border-border bg-white dark:bg-card hover:border-amber-500/40 hover:shadow-sm',
    paginationBtn: 'hover:bg-amber-500/10 hover:border-amber-500/40 hover:text-amber-900 dark:hover:text-amber-200',
  },
  resolved: {
    title: 'Resolved',
    icon: CheckCircle2,
    headerClass:
      'bg-emerald-500/12 border-emerald-500/35 text-emerald-950 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-100',
    columnClass:
      'border-emerald-500/25 bg-emerald-500/[0.04] dark:border-emerald-500/20 dark:bg-emerald-950/15',
    badgeClass: 'bg-emerald-600 text-white border-emerald-600',
    unreadCard:
      'border-emerald-500/45 bg-white dark:bg-card ring-1 ring-emerald-500/20 shadow-sm',
    readCard: 'border-border bg-white dark:bg-card hover:border-emerald-500/35 hover:shadow-sm',
    paginationBtn: 'hover:bg-emerald-500/10 hover:border-emerald-500/40',
  },
  pending: {
    title: 'Pending',
    icon: Clock,
    headerClass:
      'bg-slate-200/80 border-slate-400/50 text-slate-900 dark:bg-slate-700/50 dark:border-slate-500/50 dark:text-slate-100',
    columnClass:
      'border-slate-400/30 bg-slate-100/50 dark:border-slate-600/40 dark:bg-slate-900/50',
    badgeClass: 'bg-slate-700 text-white border-slate-700 dark:bg-slate-500',
    unreadCard:
      'border-slate-400/50 bg-white dark:bg-card ring-1 ring-slate-400/25 shadow-sm dark:border-slate-500/45',
    readCard: 'border-border bg-white dark:bg-card hover:border-slate-400/40 hover:shadow-sm',
    paginationBtn: 'hover:bg-slate-500/10 hover:border-slate-400/50',
  },
};

function statusPillClass(status: string) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-emerald-100 text-emerald-900 border-emerald-400/60 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-600/50';
    case 'WAITING_FOR_CUSTOMER':
    case 'WAITING_INTERNAL':
      return 'bg-slate-600 text-white border-slate-600 dark:bg-slate-500 dark:border-slate-500';
    case 'REOPENED':
      return 'bg-orange-100 text-orange-900 border-orange-400/60 dark:bg-orange-900/50 dark:text-orange-100 dark:border-orange-600/50';
    case 'IN_PROGRESS':
    case 'OPEN':
      return 'bg-amber-600 text-white border-amber-600';
    case 'NEW':
      return 'bg-amber-500 text-white border-amber-500';
    case 'ASSIGNED':
      return 'bg-blue-100 text-blue-900 border-blue-400/60 dark:bg-blue-900/50 dark:text-blue-100 dark:border-blue-600/50';
    default:
      return 'bg-muted text-foreground border-border dark:bg-muted/80';
  }
}

function getNotificationStatus(n: NotificationItem): { label: string; code: string } | null {
  if (n.eventType === 'TICKET_ASSIGNED') {
    return { label: 'Assigned', code: 'ASSIGNED' };
  }
  if (n.eventType === 'TICKET_RESOLVED') {
    return { label: 'Resolved', code: 'RESOLVED' };
  }
  if (n.eventType === 'TICKET_REOPENED') {
    return { label: 'Reopened', code: 'REOPENED' };
  }
  const status =
    n.ticketStatus ??
    (typeof n.payload?.to === 'string' ? n.payload.to : null) ??
    (typeof n.payload?.from === 'string' ? n.payload.from : null);
  if (!status) return null;
  const label = status.replace(/_/g, ' ');
  return { label, code: status };
}

function Pill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide truncate',
        className,
      )}
    >
      {children}
    </span>
  );
}

function NotificationCard({
  n,
  theme,
  onNavigate,
  onMarkRead,
}: {
  n: NotificationItem;
  theme: ColumnTheme;
  onNavigate?: () => void;
  onMarkRead: (id: string, readAt: string | null) => void;
}) {
  const isUnread = !n.readAt;
  const status = getNotificationStatus(n);

  const content = (
    <div
      className={cn(
        'rounded-xl border p-3.5 transition-all',
        isUnread ? theme.unreadCard : theme.readCard,
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-bold leading-snug text-foreground dark:text-foreground">
            {n.title}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {n.ticketNumber && (
              <Pill className="bg-muted/80 text-foreground border-border dark:bg-muted/60">
                <Hash className="h-3 w-3 shrink-0 opacity-70" />
                <span className="truncate normal-case tracking-normal font-bold">
                  {n.ticketNumber}
                </span>
              </Pill>
            )}
            {n.customerName && (
              <Pill className="bg-amber-100 text-amber-950 border-amber-400/50 dark:bg-amber-900/40 dark:text-amber-50 dark:border-amber-600/40 normal-case">
                <User className="h-3 w-3 shrink-0" />
                <span className="truncate normal-case tracking-normal font-semibold">
                  {n.customerName}
                </span>
              </Pill>
            )}
            {status && (
              <Pill className={statusPillClass(status.code)}>
                <span className="truncate">{status.label}</span>
              </Pill>
            )}
          </div>

          {n.body && (
            <p className="text-xs font-medium leading-relaxed text-foreground/85 dark:text-foreground/90">
              {n.body}
            </p>
          )}

          <p className="text-[11px] font-semibold text-foreground/60 dark:text-foreground/55">
            {formatRelativeTime(n.createdAt)}
          </p>
        </div>

        {isUnread && (
          <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 ring-2 ring-white dark:ring-card" />
        )}
      </div>
    </div>
  );

  if (n.ticketId) {
    return (
      <Link
        to={`/inbox?ticket=${n.ticketId}`}
        onClick={() => {
          onMarkRead(n.id, n.readAt);
          onNavigate?.();
        }}
        className="block"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className="block w-full text-left cursor-pointer"
      onClick={() => onMarkRead(n.id, n.readAt)}
    >
      {content}
    </button>
  );
}

function NotificationColumn({
  bucket,
  page,
  onPageChange,
  onClose,
  onMarkRead,
  active,
}: {
  bucket: NotificationBucket;
  page: number;
  onPageChange: (page: number) => void;
  onClose: () => void;
  onMarkRead: (id: string, readAt: string | null) => void;
  active: boolean;
}) {
  const theme = COLUMN_THEMES[bucket];
  const Icon = theme.icon;
  const { data, isLoading, isError, isFetching } = useNotificationBucket(bucket, page, active);

  const items = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = Math.max(meta?.totalPages ?? 1, 1);
  const total = meta?.total ?? 0;
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div
      className={cn('flex min-h-0 flex-col rounded-xl border overflow-hidden shadow-sm', theme.columnClass)}
    >
      <div
        className={cn(
          'shrink-0 flex items-center justify-between gap-2 border-b px-3 py-2.5',
          theme.headerClass,
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="text-sm font-bold tracking-tight">{theme.title}</span>
        </div>
        <span
          className={cn(
            'flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-[11px] font-bold tabular-nums border shadow-xs',
            theme.badgeClass,
          )}
        >
          {total}
        </span>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="p-2.5 space-y-2">
          {(isLoading || isFetching) && items.length === 0 && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-foreground/50" />
            </div>
          )}
          {isError && (
            <p className="py-8 text-center text-xs font-medium text-destructive">Could not load.</p>
          )}
          {!isLoading && !isError && items.length === 0 && (
            <p className="py-10 text-center text-xs font-medium text-foreground/55">No notifications</p>
          )}
          {items.map((n) => (
            <NotificationCard
              key={n.id}
              n={n}
              theme={theme}
              onNavigate={onClose}
              onMarkRead={onMarkRead}
            />
          ))}
        </div>
      </ScrollArea>

      {total > 0 && (
        <div className="shrink-0 border-t border-border/70 bg-card px-2.5 py-2.5 dark:bg-card/95">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={cn('h-8 gap-1 text-xs font-semibold flex-1 sm:flex-none', theme.paginationBtn)}
              disabled={!canPrev || isFetching}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>

            <div className="text-center text-[11px] font-bold text-foreground tabular-nums px-1">
              Page {page} of {totalPages}
              <span className="text-foreground/55 font-medium"> · {total} total</span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className={cn(
                'h-8 gap-1 text-xs font-semibold flex-1 sm:flex-none',
                theme.paginationBtn,
                canNext && 'border-amber-500/50 text-amber-900 dark:text-amber-200',
              )}
              disabled={!canNext || isFetching}
              onClick={() => onPageChange(page + 1)}
            >
              Next page
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [slideIn, setSlideIn] = useState(false);
  const [pages, setPages] = useState({ recent: 1, resolved: 1, pending: 1 });

  const unreadCount = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unread = unreadCount.data ?? 0;

  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSlideIn(true));
      });
    } else {
      setSlideIn(false);
      const timer = setTimeout(() => setMounted(false), PANEL_TRANSITION_MS);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!mounted) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mounted]);

  const handleOpen = () => {
    setPages({ recent: 1, resolved: 1, pending: 1 });
    setOpen(true);
  };
  const handleClose = () => setOpen(false);

  const handleMarkRead = (id: string, readAt: string | null) => {
    if (!readAt) markRead.mutate(id);
  };

  const setColumnPage = (bucket: NotificationBucket, page: number) => {
    setPages((prev) => ({ ...prev, [bucket]: page }));
  };

  return (
    <>
      <Button variant="ghost" size="icon" className="relative" onClick={handleOpen} title="Notifications">
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-0.5 text-[10px] font-semibold text-white ring-2 ring-card">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Button>

      {mounted && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end pointer-events-none">
          <button
            type="button"
            className={cn(
              'absolute inset-0 bg-slate-900/45 backdrop-blur-[3px] dark:bg-black/65 pointer-events-auto',
              'transition-opacity duration-300 ease-out',
              slideIn ? 'opacity-100' : 'opacity-0',
            )}
            aria-label="Close notifications"
            onClick={handleClose}
          />

          <div
            className={cn(
              'relative flex flex-col w-full max-h-[92dvh] pointer-events-auto',
              'border-t border-amber-500/35 bg-background shadow-2xl dark:border-amber-500/25',
              'transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)]',
              slideIn ? 'translate-y-0' : 'translate-y-full',
            )}
          >
            <div className="shrink-0 border-b border-border px-4 py-3.5 bg-card dark:bg-card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 border border-amber-500/35">
                    <Bell className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold tracking-tight text-foreground">Notifications</h2>
                    <p className="text-xs font-medium text-foreground/65">
                      {unread > 0 ? `${unread} unread` : 'All caught up'}
                    </p>
                  </div>
                  {unread > 0 && (
                    <Badge variant="warning" className="rounded-md font-bold tabular-nums">
                      {unread}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {unread > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 text-xs font-semibold"
                      onClick={() => markAllRead.mutate()}
                      disabled={markAllRead.isPending}
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-foreground/70 hover:text-foreground"
                    onClick={handleClose}
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-3 md:p-4 bg-background">
              <div className="grid h-full min-h-[50vh] grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                <NotificationColumn
                  bucket="recent"
                  page={pages.recent}
                  onPageChange={(p) => setColumnPage('recent', p)}
                  onClose={handleClose}
                  onMarkRead={handleMarkRead}
                  active={mounted}
                />
                <NotificationColumn
                  bucket="resolved"
                  page={pages.resolved}
                  onPageChange={(p) => setColumnPage('resolved', p)}
                  onClose={handleClose}
                  onMarkRead={handleMarkRead}
                  active={mounted}
                />
                <NotificationColumn
                  bucket="pending"
                  page={pages.pending}
                  onPageChange={(p) => setColumnPage('pending', p)}
                  onClose={handleClose}
                  onMarkRead={handleMarkRead}
                  active={mounted}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
