import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { customersApi } from '@/features/customers/api';
import { useCreateWorkspace } from '@/features/workspaces/hooks';
import type { Workspace } from '@/features/workspaces/api';

export function CreateWorkspaceDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (workspace: Workspace) => void;
}) {
  const createWorkspace = useCreateWorkspace();
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [name, setName] = useState('');

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ['customers', 'workspace-picker', customerSearch],
    queryFn: () =>
      customersApi.list({
        search: customerSearch || undefined,
        limit: 20,
        withoutDedicatedWorkspace: true,
      }),
    enabled: open,
  });

  useEffect(() => {
    if (!open) {
      setCustomerSearch('');
      setCustomerId('');
      setName('');
    }
  }, [open]);

  const customers = customersData?.data ?? [];
  const selectedCustomer = customers.find((c) => c.id === customerId);

  useEffect(() => {
    if (selectedCustomer && !name.trim()) {
      setName(selectedCustomer.displayName);
    }
  }, [selectedCustomer, name]);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!customerId || !name.trim()) return;
    const created = await createWorkspace.mutateAsync({
      name: name.trim(),
      customerId,
    });
    onCreated?.(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-lg space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">New client workspace</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          Select a client first. All tickets in this workspace will belong to that client only.
        </p>

        <div className="space-y-2">
          <label className="text-sm font-medium">Client</label>
          <Input
            placeholder="Search client..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
          />
          <div className="max-h-36 overflow-auto rounded-md border border-border">
            {customersLoading && (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}
            {!customersLoading && customers.length === 0 && (
              <p className="p-3 text-sm text-muted-foreground">No clients available</p>
            )}
            {customers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCustomerId(c.id);
                  setName(c.displayName);
                }}
                className={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${
                  customerId === c.id ? 'bg-accent' : ''
                }`}
              >
                <div className="font-medium">{c.displayName}</div>
                <div className="text-xs text-muted-foreground">{c.phone ?? c.email ?? '—'}</div>
              </button>
            ))}
          </div>
          {selectedCustomer && (
            <p className="text-xs text-muted-foreground">Selected: {selectedCustomer.displayName}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Workspace name</label>
          <Input
            placeholder="Client workspace name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            className="bg-amber-600 hover:bg-amber-700"
            onClick={handleSubmit}
            disabled={!customerId || !name.trim() || createWorkspace.isPending}
          >
            {createWorkspace.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Create workspace
          </Button>
        </div>
      </Card>
    </div>
  );
}
