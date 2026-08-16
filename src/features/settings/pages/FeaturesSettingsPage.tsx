import { useState } from 'react';
import { Loader2, ToggleLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useOrganization, useUpdateOrganization } from '@/features/organizations/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import type { OrgFeatureFlags } from '@/lib/features/types';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
  SettingsToggle,
} from '../components/settings-ui';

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
      <div className="flex h-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <SettingsPage>
      <SettingsHeader
        icon={ToggleLeft}
        title="Features"
        description="Admin control — jo features abhi nahi chahiye unhe off rakhein"
      />

      <SettingsCard title="Organization features" description="Toggle modules for your workspace">
        <div className="divide-y divide-slate-200 dark:divide-border">
          {FEATURE_ITEMS.map((item) => (
            <div key={item.key} className="py-3 first:pt-0 last:pb-0">
              <SettingsToggle
                checked={current[item.key]}
                onChange={() => toggle(item.key)}
                label={item.label}
                description={item.description}
              />
            </div>
          ))}
        </div>
      </SettingsCard>

      <Button
        onClick={save}
        disabled={updateOrg.isPending || !draft}
        className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
      >
        {updateOrg.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Save feature settings
      </Button>
    </SettingsPage>
  );
}
