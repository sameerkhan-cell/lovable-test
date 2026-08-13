import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { notificationsApi } from '@/features/notifications/api';
import { formatRelativeTime } from '@/lib/utils/cn';

const EVENT_TYPES = [
  'TICKET_ASSIGNED',
  'NEW_MESSAGE',
  'MENTION',
  'SLA_WARNING',
  'SLA_BREACH',
  'TICKET_RESOLVED',
  'TICKET_REOPENED',
] as const;

const EVENT_LABELS: Record<string, string> = {
  TICKET_ASSIGNED: 'Ticket assigned',
  NEW_MESSAGE: 'New message',
  MENTION: 'Mention',
  SLA_WARNING: 'SLA warning',
  SLA_BREACH: 'SLA breach',
  TICKET_RESOLVED: 'Ticket resolved',
  TICKET_REOPENED: 'Ticket reopened',
};

type Pref = {
  eventType: string;
  inApp: boolean;
  email: boolean;
  whatsapp: boolean;
};

export function NotificationSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: prefs = [], isLoading: prefsLoading, isError, refetch } = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: () => notificationsApi.getPreferences() as Promise<Pref[]>,
  });

  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: ['notifications', 'history'],
    queryFn: () => notificationsApi.list(false),
  });

  const updatePref = useMutation({
    mutationFn: (payload: {
      eventType: string;
      inApp: boolean;
      email: boolean;
      whatsapp: boolean;
    }) => notificationsApi.updatePreferences(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      toast.success('Preference saved');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const getPref = (eventType: string): Pref => {
    const found = prefs.find((p) => p.eventType === eventType);
    return found ?? { eventType, inApp: true, email: true, whatsapp: false };
  };

  const toggle = (eventType: string, channel: 'inApp' | 'email' | 'whatsapp') => {
    const current = getPref(eventType);
    updatePref.mutate({
      ...current,
      eventType,
      [channel]: !current[channel],
    });
  };

  if (prefsLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">Notifications</h1>
      <p className="mb-6 text-sm text-muted-foreground">On/off toggles aur notification history</p>

      <Card className="mb-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">In-app</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {EVENT_TYPES.map((eventType) => {
              const pref = getPref(eventType);
              return (
                <tr key={eventType} className="border-b">
                  <td className="px-4 py-3 font-medium">{EVENT_LABELS[eventType] ?? eventType}</td>
                  {(['inApp', 'email', 'whatsapp'] as const).map((ch) => (
                    <td key={ch} className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={pref[ch]}
                        onClick={() => toggle(eventType, ch)}
                        className={`relative h-6 w-11 rounded-full transition ${
                          pref[ch] ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                            pref[ch] ? 'left-5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <h2 className="mb-3 text-lg font-semibold">History</h2>
      <Card className="divide-y divide-border">
        {historyLoading && (
          <div className="flex justify-center p-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
        {!historyLoading && history.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">No notifications yet</p>
        )}
        {history.map((n) => (
          <div key={n.id} className="flex items-start justify-between gap-3 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{n.title}</span>
                {!n.readAt && <Badge variant="default">New</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{n.body}</p>
              <p className="mt-1 text-xs text-muted-foreground">{n.eventType}</p>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatRelativeTime(n.createdAt)}
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
}
