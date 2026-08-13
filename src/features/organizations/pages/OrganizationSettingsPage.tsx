import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useOrganization, useUpdateOrganization } from '../hooks';

export function OrganizationSettingsPage() {
  const toast = useToast();
  const { data: org, isLoading, isError, refetch } = useOrganization();
  const updateOrg = useUpdateOrganization();
  const [name, setName] = useState('');

  const startEdit = () => {
    if (org) setName(org.name);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateOrg.mutateAsync({ name });
      toast.success('Organization updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !org) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Organization</h1>
          <p className="text-sm text-muted-foreground">Company profile and settings</p>
        </div>

        <Card className="space-y-4 p-6">
          <div>
            <p className="text-xs uppercase text-muted-foreground">Slug</p>
            <p className="font-mono text-sm">{org.slug}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground">Status</p>
            <p className="text-sm">{org.status}</p>
          </div>

          <form onSubmit={handleSave} className="space-y-3 border-t pt-4">
            <label className="text-sm font-medium">Organization name</label>
            <Input
              value={name || org.name}
              onFocus={startEdit}
              onChange={(e) => setName(e.target.value)}
            />
            <Button type="submit" disabled={updateOrg.isPending}>
              {updateOrg.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
