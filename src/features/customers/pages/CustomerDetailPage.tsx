import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Loader2,
  Pencil,
  Trash2,
  Printer,
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  KeyRound,
  Ticket,
  MessageSquare,
  StickyNote,
  Activity,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { useCustomer360 } from '../hooks';
import { customersApi } from '../api';
import { PortalPinDisplay } from '../components/PortalPinDisplay';
import { CustomerReportDocument } from '../components/CustomerReportDocument';
import { useOrganization } from '@/features/organizations/hooks';
import { formatDateTime } from '@/lib/utils/format';
import { cn, formatRelativeTime } from '@/lib/utils/cn';
import { customerStatusPill, ticketStatusPill, pillBase, companyPill, customerPageBg, customerHeaderClass, customerContactText, customerContactIcon, customerAvatarClass } from '../utils/styles';

const ACTIVITY_PAGE_SIZE = 5;

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  sub?: string;
  icon: typeof Ticket;
  accent: string;
}) {
  return (
    <div className={cn('rounded-xl border p-4 shadow-xs', accent)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-foreground/65">{label}</p>
        <Icon className="h-4 w-4 text-slate-400 dark:text-foreground/45" />
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900 dark:text-foreground">{value}</p>
      {sub && <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-foreground/60">{sub}</p>}
    </div>
  );
}

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [activityPage, setActivityPage] = useState(1);
  const [form, setForm] = useState({ displayName: '', email: '', phone: '', company: '' });

  const { data: org } = useOrganization();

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
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const { profile, stats, tickets, conversations, activity, notes: notesFrom360 } = data;

  const activityTotalPages = Math.max(1, Math.ceil(activity.length / ACTIVITY_PAGE_SIZE));
  const safeActivityPage = Math.min(activityPage, activityTotalPages);
  const activitySlice = activity.slice(
    (safeActivityPage - 1) * ACTIVITY_PAGE_SIZE,
    safeActivityPage * ACTIVITY_PAGE_SIZE,
  );

  const orgName = org?.name ?? 'Organization';
  const generatedAt = new Date().toISOString();

  const startEdit = () => {
    setForm({
      displayName: profile.displayName,
      email: profile.email ?? '',
      phone: profile.phone ?? '',
      company: profile.company ?? '',
    });
    setEditing(true);
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Delete customer?',
      description: `${profile.displayName} will be removed permanently. This cannot be undone.`,
      confirmLabel: 'Delete customer',
    });
    if (!ok) return;
    deleteCustomer.mutate();
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col print:block print:h-auto', customerPageBg)}>
      {/* Profile header */}
      <div className={cn(customerHeaderClass, 'print:hidden')}>
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
          <Link
            to="/customers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-amber-700 dark:text-foreground/65 dark:hover:text-amber-400 mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All customers
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-4 min-w-0">
              <div className="relative shrink-0">
                <Avatar name={profile.displayName} className={cn(customerAvatarClass, 'h-16 w-16 text-lg')} />
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-card" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground truncate">
                  {profile.displayName}
                </h1>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={customerStatusPill(profile.status)}>{profile.status}</span>
                  {profile.company && (
                    <span className={companyPill()}>
                      <Building2 className="h-3 w-3" />
                      {profile.company}
                    </span>
                  )}
                  {profile.hasPortalAccess && (
                    <span
                      className={pillBase(
                        'bg-emerald-100 text-emerald-900 border-emerald-400/50 dark:bg-emerald-900/40 dark:text-emerald-100',
                      )}
                    >
                      Portal active
                    </span>
                  )}
                </div>
                <div className={cn('mt-3 flex flex-wrap gap-4 text-sm font-semibold', customerContactText)}>
                  {profile.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className={cn('h-4 w-4', customerContactIcon)} />
                      {profile.email}
                    </span>
                  )}
                  {profile.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className={cn('h-4 w-4', customerContactIcon)} />
                      {profile.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5 font-semibold" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print report
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 font-semibold" onClick={startEdit}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 font-semibold text-destructive hover:text-destructive"
                onClick={handleDelete}
                disabled={deleteCustomer.isPending}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0 print:hidden">
        <div id="customer-report" className="mx-auto max-w-7xl p-4 md:p-6 space-y-6">
          {editing && (
            <div className="rounded-xl border border-amber-500/35 bg-card p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-bold">Edit customer</h2>
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  value={form.displayName}
                  placeholder="Name"
                  onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
                />
                <Input
                  value={form.email}
                  placeholder="Email"
                  type="email"
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
                <Input
                  value={form.phone}
                  placeholder="Phone"
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
                <Input
                  value={form.company}
                  placeholder="Company"
                  onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                />
                <div className="flex gap-2 md:col-span-2">
                  <Button
                    onClick={() => updateCustomer.mutate()}
                    disabled={updateCustomer.isPending}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {updateCustomer.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save changes
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Tickets"
              value={stats.ticketCount}
              sub={`${stats.openTicketCount} open`}
              icon={Ticket}
              accent="border-amber-300 bg-amber-50 dark:border-amber-500/25 dark:bg-amber-950/20"
            />
            <StatCard
              label="Open tickets"
              value={stats.openTicketCount}
              icon={Ticket}
              accent="border-orange-300 bg-orange-50 dark:border-orange-500/25 dark:bg-orange-950/15"
            />
            <StatCard
              label="Conversations"
              value={stats.conversationCount}
              icon={MessageSquare}
              accent="border-emerald-300 bg-emerald-50 dark:border-emerald-500/25 dark:bg-emerald-950/15"
            />
            <StatCard
              label="Notes"
              value={stats.noteCount}
              icon={StickyNote}
              accent="border-slate-300 bg-slate-100 dark:border-slate-600/40 dark:bg-slate-800/40"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left column — tickets + notes */}
            <div className="lg:col-span-2 space-y-6">
              {/* Portal PIN */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-amber-500/30 dark:bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <KeyRound className="h-4 w-4 text-amber-600" />
                  <h2 className="text-sm font-bold text-foreground">Portal login</h2>
                </div>
                <p className="text-xs font-semibold text-slate-600 mb-4 dark:text-foreground/65">
                  Customer uses <code className="rounded bg-muted px-1 font-mono text-[11px]">/login</code> with email or phone + password.
                  Backup PIN below works if password is forgotten.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  {profile.portalPassword ? (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-foreground/55 mb-2">
                        Backup PIN
                      </p>
                      <PortalPinDisplay pin={profile.portalPassword} size="lg" />
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-foreground/55">No PIN (legacy customer)</p>
                  )}
                  {profile.passwordGeneratedAt && (
                    <span className="text-xs font-medium text-foreground/55">
                      Generated {formatDateTime(profile.passwordGeneratedAt)}
                    </span>
                  )}
                </div>
              </div>

              {/* Tickets */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card print:shadow-none">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-amber-600" />
                    Tickets
                  </h2>
                  <Badge variant="warning" className="rounded-md font-bold tabular-nums">
                    {stats.ticketCount}
                  </Badge>
                </div>
                {tickets.length === 0 ? (
                  <p className="text-sm font-medium text-foreground/55 py-6 text-center">No tickets yet</p>
                ) : (
                  <div className="space-y-2">
                    {tickets.map((ticket) => (
                      <Link
                        key={ticket.id}
                        to={`/inbox?ticket=${ticket.id}`}
                        className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background p-3.5 text-sm transition-all hover:border-amber-500/40 hover:shadow-xs group"
                      >
                        <span
                          className={pillBase(
                            'bg-muted font-mono font-bold normal-case tracking-normal text-foreground',
                          )}
                        >
                          #{ticket.ticketNumber}
                        </span>
                        <span className="font-semibold text-foreground flex-1 min-w-0 truncate group-hover:text-amber-700 dark:group-hover:text-amber-400">
                          {ticket.title}
                        </span>
                        <span className={pillBase(ticketStatusPill(ticket.status))}>
                          {ticket.status.replace(/_/g, ' ')}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card print:shadow-none">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
                  <StickyNote className="h-4 w-4 text-amber-600" />
                  Internal notes
                </h2>
                <div className="mb-4 flex gap-2 print:hidden">
                  <Input
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add a note about this customer..."
                    className="text-sm"
                  />
                  <Button
                    onClick={() => addNote.mutate()}
                    disabled={!noteText.trim() || addNote.isPending}
                    className="bg-amber-600 hover:bg-amber-700 shrink-0"
                  >
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {(notesFrom360 ?? []).length === 0 ? (
                    <p className="text-sm font-medium text-foreground/55 py-4 text-center">No notes yet</p>
                  ) : (
                    (notesFrom360 ?? []).map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg border border-border bg-muted/30 p-3.5 text-sm print:rounded-none"
                      >
                        <p className="font-medium text-foreground leading-relaxed">{note.content}</p>
                        <p className="mt-2 text-[11px] font-semibold text-foreground/50">
                          {formatDateTime(note.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right column — activity + conversations */}
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
                  <Activity className="h-4 w-4 text-amber-600" />
                  Activity
                  {activity.length > 0 && (
                    <span className="text-[10px] font-bold text-foreground/50 normal-case tracking-normal">
                      ({activity.length} total)
                    </span>
                  )}
                </h2>
                {activity.length === 0 ? (
                  <p className="text-sm font-medium text-foreground/55 py-4 text-center">No activity</p>
                ) : (
                  <>
                    <div className="space-y-3">
                      {activitySlice.map((item) => (
                        <div key={item.id} className="border-b border-border/60 pb-3 last:border-0 last:pb-0">
                          <p className="text-sm font-semibold text-foreground">{item.title}</p>
                          {item.description && (
                            <p className="mt-0.5 text-xs font-medium text-foreground/70">{item.description}</p>
                          )}
                          <p className="mt-1 text-[10px] font-semibold text-foreground/50">
                            {formatRelativeTime(item.occurredAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                    {activity.length > ACTIVITY_PAGE_SIZE && (
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 text-xs font-semibold"
                          disabled={safeActivityPage <= 1}
                          onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          Previous
                        </Button>
                        <span className="text-xs font-bold tabular-nums text-foreground/70">
                          Page {safeActivityPage} of {activityTotalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 text-xs font-semibold"
                          disabled={safeActivityPage >= activityTotalPages}
                          onClick={() => setActivityPage((p) => Math.min(activityTotalPages, p + 1))}
                        >
                          Next
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {conversations.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card print:shadow-none">
                  <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
                    <MessageSquare className="h-4 w-4 text-amber-600" />
                    Conversations
                  </h2>
                  <div className="space-y-2">
                    {conversations.map((conv) => (
                      <Link
                        key={conv.id}
                        to={`/inbox?ticket=${conv.ticketId}`}
                        className="block rounded-lg border border-border p-3 text-sm hover:border-amber-500/35 transition-colors"
                      >
                        <span className={pillBase('bg-muted text-foreground border-border mb-2')}>
                          {conv.channel}
                        </span>
                        <p className="font-semibold text-foreground">{conv.ticketNumber}</p>
                        <p className="text-xs font-medium text-foreground/65 truncate">{conv.ticketTitle}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {profile.tags.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-border dark:bg-card">
                  <h2 className="text-sm font-bold text-foreground mb-3">Tags</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[10px] font-semibold">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Print-only — tickets + full activity history (ScrollArea clips print) */}
      <div className="hidden print:block" id="customer-report-print">
        <div className="p-4 md:p-8">
          <CustomerReportDocument
            orgName={orgName}
            profile={profile}
            tickets={tickets}
            activity={activity}
            stats={stats}
            generatedAt={generatedAt}
          />
        </div>
      </div>
    </div>
  );
}
