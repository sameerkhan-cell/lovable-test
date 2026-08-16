import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Loader2 } from 'lucide-react';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { notificationsApi } from '@/features/notifications/api';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
  SettingsSwitch,
  SettingsTableWrap,
} from '../components/settings-ui';

const EVENT_TYPES = [
  'TICKET_ASSIGNED',
  'NEW_MESSAGE',
  'MENTION',
  'TICKET_RESOLVED',
  'TICKET_REOPENED',
] as const;

const EVENT_LABELS: Record<string, string> = {
  TICKET_ASSIGNED: 'Ticket assigned',
  NEW_MESSAGE: 'New message',
  MENTION: 'Mention',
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
      <div className="flex h-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <SettingsPage>
      <SettingsHeader
        icon={Bell}
        title="Notifications"
        description="Choose how you receive alerts for each event type"
      />

      <SettingsCard title="Event preferences" description="Toggle in-app, email, and WhatsApp per event">
        <SettingsTableWrap>
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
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
                  <tr key={eventType} className="border-b border-slate-100 last:border-0 dark:border-border/60">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-foreground">
                      {EVENT_LABELS[eventType] ?? eventType}
                    </td>
                    {(['inApp', 'email', 'whatsapp'] as const).map((ch) => (
                      <td key={ch} className="px-4 py-3">
                        <SettingsSwitch
                          checked={pref[ch]}
                          onChange={() => toggle(eventType, ch)}
                          aria-label={`${EVENT_LABELS[eventType] ?? eventType} ${ch}`}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </SettingsTableWrap>
      </SettingsCard>
    </SettingsPage>
  );
}
