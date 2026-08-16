import { useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useCreateCustomerTicket } from '../hooks';

export function CreateCustomerTicketDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (ticketId: string) => void;
}) {
  const create = useCreateCustomerTicket();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  if (!open) return null;

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return;
    const ticket = await create.mutateAsync({
      title: title.trim(),
      description: description.trim(),
    });
    setTitle('');
    setDescription('');
    onCreated(ticket.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-lg space-y-4 p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Submit a new request</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-sm text-slate-600">
          Describe your issue and our team will respond in this portal.
        </p>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-800">Subject</label>
          <Input
            placeholder="Brief summary of your issue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-800">Description</label>
          <textarea
            className="min-h-[120px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            placeholder="Tell us what you need help with…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            className="bg-amber-600 hover:bg-amber-700 gap-1.5"
            onClick={handleSubmit}
            disabled={!title.trim() || !description.trim() || create.isPending}
          >
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Submit request
          </Button>
        </div>
      </Card>
    </div>
  );
}
