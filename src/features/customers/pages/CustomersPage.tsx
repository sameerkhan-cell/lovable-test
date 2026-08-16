import { useState } from 'react';
import {
  Loader2,
  Plus,
  Search,
  Users,
  Mail,
  Phone,
  Building2,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { getFriendlyApiError } from '@/lib/api/errors';
import { cn } from '@/lib/utils/cn';
import { useCustomers } from '../hooks';
import { customersApi } from '../api';
import { customerStatusPill, companyPill, portalPinPill, customerCardClass, customerAvatarClass, customerPageBg, customerHeaderClass, customerContactText, customerContactIcon, customerDivider } from '../utils/styles';
import { PortalPinDisplay } from '../components/PortalPinDisplay';

function generateClientPassword(): string {
  const chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 10; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    displayName: '',
    email: '',
    phone: '',
    company: '',
    password: '',
  });
  const [createdCredentials, setCreatedCredentials] = useState<{
    portalLoginPassword: string;
    portalPassword: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const { data, isLoading, isError, refetch, isFetching } = useCustomers(search, page);

  const customers = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = Math.max(meta?.totalPages ?? 1, 1);
  const total = meta?.total ?? 0;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await customersApi.create({
        displayName: form.displayName,
        email: form.email || undefined,
        phone: form.phone || undefined,
        company: form.company || undefined,
        password: form.password.trim() || undefined,
      });
      if (result.portalPassword && result.portalLoginPassword) {
        setCreatedCredentials({
          portalPassword: result.portalPassword,
          portalLoginPassword: result.portalLoginPassword,
        });
      }
      toast.success('Customer created');
      setForm({ displayName: '', email: '', phone: '', company: '', password: '' });
      setShowForm(false);
      setPage(1);
      refetch();
    } catch (error) {
      toast.error(getFriendlyApiError(error).description);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col', customerPageBg)}>
      {/* Header */}
      <div className={customerHeaderClass}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
              <Users className="h-5 w-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">Customers</h1>
              <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
                {total} client{total !== 1 ? 's' : ''} · profiles, portal access & tickets
              </p>
            </div>
            {total > 0 && (
              <Badge variant="warning" className="rounded-md font-bold tabular-nums shrink-0">
                {total}
              </Badge>
            )}
          </div>
          <Button
            className="gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-xs"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? 'Cancel' : 'Add Customer'}
          </Button>
        </div>

        <div className="mx-auto mt-4 max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9 h-9 rounded-lg border-slate-300 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 dark:border-border dark:bg-background"
              placeholder="Search by name, email, phone, company..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-7xl p-4 md:p-6 space-y-5">
          {createdCredentials && (
            <div className="rounded-xl border-2 border-amber-400/50 bg-amber-50 p-5 dark:bg-amber-950/30 dark:border-amber-500/35 space-y-4">
              <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
                Portal credentials — save now (password is not shown again)
              </p>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-amber-900/80 dark:text-amber-200/80">
                  Login password
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-amber-900 dark:text-amber-100">
                  {createdCredentials.portalLoginPassword}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-amber-900/80 dark:text-amber-200/80">
                  Backup PIN (if password forgotten)
                </p>
                <PortalPinDisplay pin={createdCredentials.portalPassword} size="md" className="mt-2" />
              </div>
              <p className="text-xs font-medium text-amber-900/80 dark:text-amber-200/70">
                Customer logs in at <code className="rounded bg-white/60 px-1">/login</code> with email or phone + password.
                PIN works as backup login.
              </p>
              <Button variant="outline" size="sm" onClick={() => setCreatedCredentials(null)}>
                Dismiss
              </Button>
            </div>
          )}

          {showForm && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-amber-500/30 dark:bg-card">
              <h2 className="mb-4 text-sm font-bold text-foreground">New customer</h2>
              <form onSubmit={handleCreate} className="grid gap-3 md:grid-cols-2">
                <Input
                  placeholder="Full name *"
                  required
                  value={form.displayName}
                  onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
                />
                <Input
                  placeholder="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
                <Input
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
                <Input
                  placeholder="Company"
                  value={form.company}
                  onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                />
                <div className="md:col-span-2 flex flex-wrap items-end gap-2">
                  <div className="flex-1 min-w-[200px]">
                    <Input
                      placeholder="Portal password (min 6 chars, auto-generated if empty)"
                      type="text"
                      value={form.password}
                      onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                      className="font-mono"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setForm((p) => ({ ...p, password: generateClientPassword() }))}
                  >
                    Generate password
                  </Button>
                </div>
                <div className="md:col-span-2 flex gap-2 pt-1">
                  <Button type="submit" disabled={submitting} className="bg-amber-600 hover:bg-amber-700">
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create customer
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
            </div>
          )}
          {isError && <ErrorState onRetry={() => refetch()} />}

          {!isLoading && !isError && customers.length === 0 && (
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Add your first customer to start tracking tickets and portal access."
            />
          )}

          {!isLoading && !isError && customers.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {customers.map((c) => (
                <Link key={c.id} to={`/customers/${c.id}`} className={customerCardClass}>
                  <div className="flex gap-3">
                    <Avatar name={c.displayName} className={customerAvatarClass} />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-amber-700 dark:text-foreground dark:group-hover:text-amber-400">
                        {c.displayName}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className={customerStatusPill(c.status)}>{c.status}</span>
                        {c.company && (
                          <span className={companyPill()}>
                            <Building2 className="h-3 w-3 shrink-0 opacity-80" />
                            <span className="truncate">{c.company}</span>
                          </span>
                        )}
                        {c.portalPassword && (
                          <div className={portalPinPill()}>
                            <KeyRound className="h-3 w-3 shrink-0" />
                            <PortalPinDisplay pin={c.portalPassword} size="sm" className="gap-1" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={cn('mt-3 space-y-1.5', customerDivider)}>
                    {c.email && (
                      <p className={cn('flex items-center gap-2 text-xs font-semibold truncate', customerContactText)}>
                        <Mail className={cn('h-3.5 w-3.5 shrink-0', customerContactIcon)} />
                        {c.email}
                      </p>
                    )}
                    {c.phone && (
                      <p className={cn('flex items-center gap-2 text-xs font-semibold', customerContactText)}>
                        <Phone className={cn('h-3.5 w-3.5 shrink-0', customerContactIcon)} />
                        {c.phone}
                      </p>
                    )}
                    {!c.email && !c.phone && (
                      <p className="text-xs font-medium text-slate-500 dark:text-foreground/50">No contact info</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {total > 0 && (
        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 md:px-6 dark:border-border dark:bg-card/95">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <span className="text-xs font-bold text-slate-800 tabular-nums dark:text-foreground">
              Page {page} of {totalPages}
              <span className="text-slate-500 font-semibold dark:text-foreground/55"> · {total} customers</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next page
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
