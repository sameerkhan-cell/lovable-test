import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/feedback/ToastProvider';
import { customersApi } from '@/features/customers/api';
import { ticketsApi } from '@/features/tickets/api';
import { ticketKeys } from '@/features/tickets/hooks';

export function CreateTicketDialog({
  open,
  onClose,
  onCreated,
  workspaceId,
  workspaceCustomerId,
  workspaceCustomerName,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (ticketId: string) => void;
  workspaceId?: string | null;
  workspaceCustomerId?: string | null;
  workspaceCustomerName?: string | null;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [problem, setProblem] = useState('');

  const now = useMemo(() => new Date(), [open]);

  const lockedCustomer = Boolean(workspaceCustomerId);

  useEffect(() => {
    if (open && workspaceCustomerId) {
      setCustomerId(workspaceCustomerId);
    }
    if (!open) {
      setCustomerId('');
      setProblem('');
      setCustomerSearch('');
    }
  }, [open, workspaceCustomerId]);

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ['customers', 'picker', customerSearch, workspaceId, lockedCustomer],
    queryFn: () =>
      customersApi.list({
        search: customerSearch || undefined,
        limit: 20,
        workspaceId: workspaceId || undefined,
      }),
    enabled: open && Boolean(workspaceId) && !lockedCustomer,
  });

  const create = useMutation({
    mutationFn: () =>
      ticketsApi.create({
        customerId,
        workspaceId: workspaceId!,
        title: problem.trim().slice(0, 120) || 'Support request',
        description: problem.trim(),
        source: 'API',
      }),
    onSuccess: async (ticket) => {
      await queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      toast.success('Ticket created');
      setCustomerId('');
      setProblem('');
      setCustomerSearch('');
      onCreated(ticket.id);
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!open) return null;

  const customers = customersData?.data ?? [];
  const selected = customers.find((c) => c.id === customerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-lg space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Create ticket</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="font-medium">{now.toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Time</p>
            <p className="font-medium">{now.toLocaleTimeString()}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Client</label>
          {lockedCustomer ? (
            <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium">
              {workspaceCustomerName ?? 'Workspace client'}
            </p>
          ) : (
            <>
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
                  <p className="p-3 text-sm text-muted-foreground">No clients found</p>
                )}
                {customers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCustomerId(c.id)}
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${
                      customerId === c.id ? 'bg-accent' : ''
                    }`}
                  >
                    <div className="font-medium">{c.displayName}</div>
                    <div className="text-xs text-muted-foreground">{c.phone ?? c.email ?? '—'}</div>
                  </button>
                ))}
              </div>
              {selected && (
                <p className="text-xs text-muted-foreground">Selected: {selected.displayName}</p>
              )}
            </>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Problem / description</label>
          <textarea
            className="min-h-[100px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            placeholder="Client ki problem likhein..."
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => create.mutate()}
            disabled={!workspaceId || !customerId || !problem.trim() || create.isPending}
          >
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Save ticket
          </Button>
        </div>
      </Card>
    </div>
  );
}
