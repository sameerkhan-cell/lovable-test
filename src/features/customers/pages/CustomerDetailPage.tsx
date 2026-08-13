import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2, Pencil, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useCustomer360 } from '../hooks';
import { customersApi } from '../api';
import { formatDateTime } from '@/lib/utils/format';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [form, setForm] = useState({ displayName: '', email: '', phone: '', company: '' });

  const { data, isLoading, isError, refetch } = useCustomer360(id ?? null);
  const notes = useQuery({
    queryKey: ['customers', id, 'notes'],
    queryFn: () => customersApi.getNotes(id!),
    enabled: Boolean(id),
  });

  const updateCustomer = useMutation({
    mutationFn: () =>
      customersApi.update(id!, {
        displayName: form.displayName,
        email: form.email || null,
        phone: form.phone || null,
        company: form.company || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Customer updated');
      setEditing(false);
      refetch();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteCustomer = useMutation({
    mutationFn: () => customersApi.remove(id!),
    onSuccess: () => {
      toast.success('Customer deleted');
      navigate('/customers');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addNote = useMutation({
    mutationFn: () => customersApi.addNote(id!, noteText.trim()),
    onSuccess: () => {
      setNoteText('');
      notes.refetch();
      refetch();
      toast.success('Note added');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!id) return null;
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const { profile, stats, tickets, conversations, activity, notes: notesFrom360 } = data;

  const startEdit = () => {
    setForm({
      displayName: profile.displayName,
      email: profile.email ?? '',
      phone: profile.phone ?? '',
      company: profile.company ?? '',
    });
    setEditing(true);
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete ${profile.displayName}? This cannot be undone.`)) return;
    deleteCustomer.mutate();
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link to="/customers" className="text-sm text-primary hover:underline">← Back to customers</Link>
            <h1 className="text-2xl font-bold">{profile.displayName}</h1>
            <p className="text-sm text-muted-foreground">{profile.email ?? profile.phone ?? 'No contact'}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge>{profile.status}</Badge>
            <Button variant="outline" size="sm" onClick={startEdit}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
            <Button variant="outline" size="sm" className="text-destructive" onClick={handleDelete}
              disabled={deleteCustomer.isPending}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        </div>

        {editing && (
          <Card className="grid gap-3 p-5 md:grid-cols-2">
            <Input value={form.displayName} placeholder="Name"
              onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))} />
            <Input value={form.email} placeholder="Email" type="email"
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
            <Input value={form.phone} placeholder="Phone"
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            <Input value={form.company} placeholder="Company"
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} />
            <div className="flex gap-2 md:col-span-2">
              <Button onClick={() => updateCustomer.mutate()} disabled={updateCustomer.isPending}>
                {updateCustomer.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <h2 className="mb-2 font-semibold">Customer portal login</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            Customer <code className="rounded bg-muted px-1">/login</code> pe email/phone + PIN se login karega.
            PIN sirf ek baar generate hota hai aur change nahi hota.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs uppercase text-muted-foreground">Portal PIN</p>
              {profile.portalPassword ? (
                <p className="font-mono text-2xl tracking-widest">{profile.portalPassword}</p>
              ) : (
                <p className="text-sm text-muted-foreground">— Not set (legacy customer)</p>
              )}
            </div>
            <Badge variant={profile.hasPortalAccess ? 'default' : 'secondary'}>
              {profile.hasPortalAccess ? 'Portal enabled' : 'No access'}
            </Badge>
            {profile.passwordGeneratedAt && (
              <span className="text-sm text-muted-foreground">
                Generated: {formatDateTime(profile.passwordGeneratedAt)}
              </span>
            )}
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Tickets</p>
            <p className="text-2xl font-bold">{stats.ticketCount}</p>
            <p className="text-xs text-muted-foreground">{stats.openTicketCount} open</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Conversations</p>
            <p className="text-2xl font-bold">{stats.conversationCount}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Notes</p>
            <p className="text-2xl font-bold">{stats.noteCount}</p>
          </Card>
        </div>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Tickets</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tickets yet.</p>
          ) : (
            <div className="space-y-2">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm">
                  <span className="font-medium">#{ticket.ticketNumber}</span>
                  <span>{ticket.title}</span>
                  <Badge variant="secondary">{ticket.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Notes</h2>
          <div className="mb-4 flex gap-2">
            <Input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add internal note..."
            />
            <Button onClick={() => addNote.mutate()} disabled={!noteText.trim() || addNote.isPending}>
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {(notesFrom360 ?? []).map((note) => (
              <div key={note.id} className="rounded-lg border p-3 text-sm">
                <p>{note.content}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(note.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Activity</h2>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <div className="space-y-2">
              {activity.map((item) => (
                <div key={item.id} className="border-b py-2 text-sm last:border-0">
                  <p className="font-medium">{item.title}</p>
                  {item.description && (
                    <p className="text-muted-foreground">{item.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{formatDateTime(item.occurredAt)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {conversations.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-3 font-semibold">Conversations</h2>
            <div className="space-y-2">
              {conversations.map((conv) => (
                <div key={conv.id} className="rounded-lg border p-3 text-sm">
                  <Badge variant="secondary">{conv.channel}</Badge>
                  <span className="ml-2">{conv.ticketNumber} — {conv.ticketTitle}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
