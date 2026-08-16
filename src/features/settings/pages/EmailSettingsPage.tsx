import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Mail, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useOrganization, useUpdateOrganization } from '@/features/organizations/hooks';
import {
  SettingsCard,
  SettingsHeader,
  SettingsHelp,
  SettingsLabel,
  SettingsPage,
  settingsInputClass,
} from '../components/settings-ui';

export function EmailSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: org, isLoading, isError, refetch } = useOrganization();
  const updateOrg = useUpdateOrganization();

  const [form, setForm] = useState({
    provider: 'log' as 'log' | 'sendgrid' | 'smtp',
    fromAddress: '',
    fromName: '',
    sendgridApiKey: '',
    smtpHost: '',
  });

  useEffect(() => {
    if (org?.settings?.email) {
      const e = org.settings.email;
      setForm({
        provider: e.provider ?? 'log',
        fromAddress: e.fromAddress ?? '',
        fromName: e.fromName ?? '',
        sendgridApiKey: e.sendgridApiKey ?? '',
        smtpHost: e.smtpHost ?? '',
      });
    }
  }, [org]);

  const save = useMutation({
    mutationFn: () =>
      updateOrg.mutateAsync({
        email: {
          provider: form.provider,
          fromAddress: form.fromAddress || undefined,
          fromName: form.fromName || undefined,
          sendgridApiKey: form.sendgridApiKey || undefined,
          smtpHost: form.smtpHost || undefined,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success('Email API settings saved');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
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
        icon={Mail}
        title="Email Channels"
        description="Outbound email API — invites aur notifications is se jayengi"
      />

      <SettingsCard title="SMTP / API configuration">
        <div className="space-y-4 max-w-xl">
          <div className="space-y-1.5">
            <SettingsLabel>Provider</SettingsLabel>
            <Select
              variant="settings"
              value={form.provider}
              onValueChange={(provider) =>
                setForm((p) => ({ ...p, provider: provider as typeof form.provider }))
              }
              options={[
                { value: 'log', label: 'Log only (dev)' },
                { value: 'sendgrid', label: 'SendGrid API' },
                { value: 'smtp', label: 'SMTP' },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <SettingsLabel>From email address</SettingsLabel>
            <Input
              className={settingsInputClass}
              placeholder="noreply@company.com"
              value={form.fromAddress}
              onChange={(e) => setForm((p) => ({ ...p, fromAddress: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <SettingsLabel>From name</SettingsLabel>
            <Input
              className={settingsInputClass}
              placeholder="Support Team"
              value={form.fromName}
              onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
            />
          </div>
          {form.provider === 'sendgrid' && (
            <div className="space-y-1.5">
              <SettingsLabel>SendGrid API key</SettingsLabel>
              <Input
                type="password"
                className={settingsInputClass}
                placeholder="SG...."
                value={form.sendgridApiKey}
                onChange={(e) => setForm((p) => ({ ...p, sendgridApiKey: e.target.value }))}
              />
            </div>
          )}
          {form.provider === 'smtp' && (
            <div className="space-y-1.5">
              <SettingsLabel>SMTP host</SettingsLabel>
              <Input
                className={settingsInputClass}
                placeholder="smtp.example.com"
                value={form.smtpHost}
                onChange={(e) => setForm((p) => ({ ...p, smtpHost: e.target.value }))}
              />
            </div>
          )}
          <Button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
          >
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save email settings
          </Button>
          <SettingsHelp>
            <Mail className="mr-1 inline h-3 w-3" />
            Team invites aur notification emails is configuration se bheji jati hain.
          </SettingsHelp>
        </div>
      </SettingsCard>
    </SettingsPage>
  );
}
