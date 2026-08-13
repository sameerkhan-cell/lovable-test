import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/feedback/ToastProvider';
import { customersApi } from '@/features/customers/api';
import { ticketsApi } from '@/features/tickets/api';
import { ticketKeys } from '@/features/tickets/hooks';

export function CreateTicketDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (ticketId: string) => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [problem, setProblem] = useState('');

  const now = useMemo(() => new Date(), [open]);

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ['customers', 'picker', customerSearch],
    queryFn: () => customersApi.list({ search: customerSearch || undefined, limit: 20 }),
    enabled: open,
  });

  const create = useMutation({
    mutationFn: () =>
      ticketsApi.create({
        customerId,
        title: problem.trim().slice(0, 120) || 'Support request',
        description: problem.trim(),
        source: 'API',
      }),
    onSuccess: async (ticket) => {
      await queryClient.invalidateQueries({ queryKey: ticketKeys.all });
      toast.success('Ticket created successfully');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg space-y-4 p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
            Create New Ticket
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-7 w-7 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/60 border border-slate-800/80 rounded-xl p-3">
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">Date Created</p>
            <p className="font-mono font-medium text-slate-200">{now.toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-slate-500">Time</p>
            <p className="font-mono font-medium text-slate-200">{now.toLocaleTimeString()}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300">Select Client</label>
          <Input
            placeholder="Search client by name, phone or email..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            className="h-9 text-xs"
          />
          <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/80 divide-y divide-slate-800/60">
            {customersLoading && (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              </div>
            )}
            {!customersLoading && customers.length === 0 && (
              <p className="p-4 text-center text-xs text-slate-500">No matching clients found</p>
            )}
            {customers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCustomerId(c.id)}
                className={`block w-full px-3.5 py-2.5 text-left text-xs transition ${
                  customerId === c.id ? 'bg-emerald-950/40 text-emerald-300 font-semibold' : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <div className="font-medium text-slate-100 flex items-center justify-between">
                  <span>{c.displayName}</span>
                  {customerId === c.id && <UserCheck className="h-3.5 w-3.5 text-emerald-400" />}
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">{c.phone ?? c.email ?? '—'}</div>
              </button>
            ))}
          </div>
          {selected && (
            <p className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Selected: {selected.displayName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300">Problem Description</label>
          <textarea
            className="min-h-[100px] w-full rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
            placeholder="Describe the issue or customer request..."
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} className="h-9 text-xs">Cancel</Button>
          <Button
            onClick={() => create.mutate()}
            disabled={!customerId || !problem.trim() || create.isPending}
            className="h-9 text-xs font-semibold"
          >
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Save Ticket
          </Button>
        </div>
      </div>
    </div>
  );
}
