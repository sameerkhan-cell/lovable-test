import { useState } from 'react';
import { Loader2, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError } from '@/lib/api/errors';
import { useCustomers } from '../hooks';
import { customersApi } from '../api';

export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ displayName: '', email: '', phone: '', company: '' });
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useCustomers(search);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await customersApi.create({
        displayName: form.displayName,
        email: form.email || undefined,
        phone: form.phone || undefined,
        company: form.company || undefined,
      });
      if (result.portalPassword) {
        setCreatedPassword(result.portalPassword);
      }
      toast.success('Customer created');
      setForm({ displayName: '', email: '', phone: '', company: '' });
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error(getFriendlyApiError(error).description);
    }
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Customers</h1>
            <p className="text-sm text-muted-foreground">Manage customer profiles and contacts</p>
          </div>
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> Add Customer
          </Button>
        </div>

        {createdPassword && (
          <Card className="border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-900">Customer portal PIN (auto-generated, cannot be changed)</p>
            <p className="mt-1 font-mono text-2xl tracking-widest text-amber-950">{createdPassword}</p>
            <p className="mt-2 text-xs text-amber-800">
              Customer can login at /login with email or phone + this 4-digit PIN.
            </p>
            <Button className="mt-3" variant="outline" size="sm" onClick={() => setCreatedPassword(null)}>
              Dismiss
            </Button>
          </Card>
        )}

        {showForm && (
          <Card className="grid gap-3 p-5 md:grid-cols-2">
            <form onSubmit={handleCreate} className="contents">
              <Input placeholder="Name *" required value={form.displayName}
                onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))} />
              <Input placeholder="Email" type="email" value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              <Input placeholder="Phone" value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              <Input placeholder="Company" value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} />
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </Card>
        )}

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search customers..." value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>

        {isLoading && <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin" /></div>}
        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isLoading && !isError && (
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Portal PIN</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">
                      <Link to={`/customers/${c.id}`} className="hover:text-primary">{c.displayName}</Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.email ?? '—'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.phone ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{c.portalPassword ?? '—'}</td>
                    <td className="px-4 py-3"><Badge variant="secondary">{c.status}</Badge></td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/customers/${c.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.data.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">No customers found.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
