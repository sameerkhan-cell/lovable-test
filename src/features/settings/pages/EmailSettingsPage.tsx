import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Mail, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useOrganization, useUpdateOrganization } from '@/features/organizations/hooks';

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
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">Email Channels</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Outbound email API — invites aur notifications is se jayengi
      </p>

      <Card className="max-w-xl space-y-4 p-6">
        <div className="space-y-1">
          <label className="text-sm font-medium">Provider</label>
          <select
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            value={form.provider}
            onChange={(e) =>
              setForm((p) => ({ ...p, provider: e.target.value as typeof form.provider }))
            }
          >
            <option value="log">Log only (dev)</option>
            <option value="sendgrid">SendGrid API</option>
            <option value="smtp">SMTP</option>
          </select>
        </div>
        <Input
          placeholder="From email address"
          value={form.fromAddress}
          onChange={(e) => setForm((p) => ({ ...p, fromAddress: e.target.value }))}
        />
        <Input
          placeholder="From name"
          value={form.fromName}
          onChange={(e) => setForm((p) => ({ ...p, fromName: e.target.value }))}
        />
        {form.provider === 'sendgrid' && (
          <Input
            type="password"
            placeholder="SendGrid API key"
            value={form.sendgridApiKey}
            onChange={(e) => setForm((p) => ({ ...p, sendgridApiKey: e.target.value }))}
          />
        )}
        {form.provider === 'smtp' && (
          <Input
            placeholder="SMTP host"
            value={form.smtpHost}
            onChange={(e) => setForm((p) => ({ ...p, smtpHost: e.target.value }))}
          />
        )}
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save email settings
        </Button>
        <p className="text-xs text-muted-foreground">
          <Mail className="mr-1 inline h-3 w-3" />
          Team invites aur notification emails is configuration se bheji jati hain.
        </p>
      </Card>
    </div>
  );
}
