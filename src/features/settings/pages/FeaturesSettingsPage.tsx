import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useOrganization, useUpdateOrganization } from '@/features/organizations/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import type { OrgFeatureFlags } from '@/lib/features/types';

const FEATURE_ITEMS: Array<{
  key: keyof OrgFeatureFlags;
  label: string;
  description: string;
}> = [
  {
    key: 'clientChat',
    label: 'Client chat',
    description: 'Customer-facing chat composer in inbox (WhatsApp / public reply)',
  },
  {
    key: 'messagesPage',
    label: 'Messages page',
    description: 'WhatsApp-style messages sidebar and /messages route',
  },
  {
    key: 'aiAssistant',
    label: 'AI Assistant',
    description: 'AI settings and assistant features',
  },
  {
    key: 'slaPolicies',
    label: 'SLA Policies',
    description: 'SLA timers, warnings, and SLA settings page',
  },
  {
    key: 'webChatWidgets',
    label: 'Web Chat Widgets',
    description: 'Web chat settings and live chat widget links',
  },
];

export function FeaturesSettingsPage() {
  const toast = useToast();
  const features = useFeatureFlags();
  const { isLoading, isError, refetch } = useOrganization();
  const updateOrg = useUpdateOrganization();
  const [draft, setDraft] = useState<OrgFeatureFlags | null>(null);

  const current = draft ?? features;

  const toggle = (key: keyof OrgFeatureFlags) => {
    setDraft({ ...current, [key]: !current[key] });
  };

  const save = async () => {
    try {
      await updateOrg.mutateAsync({ features: current });
      setDraft(null);
      toast.success('Feature settings saved');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Features</h1>
          <p className="text-sm text-muted-foreground">
            Admin control — jo features abhi nahi chahiye unhe off rakhein
          </p>
        </div>

        <Card className="divide-y divide-border">
          {FEATURE_ITEMS.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={current[item.key]}
                onClick={() => toggle(item.key)}
                className={`relative h-6 w-11 rounded-full transition ${
                  current[item.key] ? 'bg-primary' : 'bg-muted'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                    current[item.key] ? 'left-5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </Card>

        <Button onClick={save} disabled={updateOrg.isPending || !draft}>
          {updateOrg.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Save feature settings
        </Button>
      </div>
    </div>
  );
}
