import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Clock,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
  Workflow as WorkflowIcon,
  X,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { cn } from '@/lib/utils/cn';
import {
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
import {
  appCardClass,
  appHeaderClass,
  appPageBg,
  appSectionTitle,
} from '@/features/analytics/utils/styles';
import { workflowsApi, type SmsTemplate, type Workflow } from '../api';
import { useWorkflows, workflowKeys } from '../hooks';

const TRIGGERS = [
  { value: 'TICKET_UNASSIGNED_TIMEOUT', label: 'Ticket not assigned (delayed SMS)' },
  { value: 'TICKET_CREATED', label: 'Ticket created' },
  { value: 'TICKET_ASSIGNED', label: 'Ticket assigned' },
  { value: 'TICKET_RESOLVED', label: 'Ticket resolved' },
  { value: 'TICKET_STATUS_CHANGED', label: 'Ticket status changed' },
  { value: 'MESSAGE_RECEIVED', label: 'Message received' },
] as const;

type FormState = {
  name: string;
  description: string;
  triggerType: string;
  templateId: string;
  customMessage: string;
  delayMinutes: number;
};

const defaultForm = (): FormState => ({
  name: '',
  description: '',
  triggerType: 'TICKET_UNASSIGNED_TIMEOUT',
  templateId: 'unassigned_busy',
  customMessage: '',
  delayMinutes: 2,
});

function buildActions(templateId: string, customMessage: string) {
  return [{
    type: 'SEND_CUSTOMER_SMS',
    params: {
      templateId,
      ...(customMessage.trim() ? { customMessage: customMessage.trim() } : {}),
    },
  }];
}

function getSmsAction(wf: Workflow) {
  const action = wf.actions?.find((a) => a.type === 'SEND_CUSTOMER_SMS');
  return action?.params ?? {};
}

const formCardClass =
  'rounded-xl border border-dashed border-amber-400/60 bg-white p-5 shadow-sm dark:border-amber-500/35 dark:bg-card';

const labelClass = 'text-sm font-bold text-slate-800 dark:text-foreground';

function WorkflowCard({
  wf,
  templates,
  onEdit,
  onToggle,
  onDelete,
  previewText,
}: {
  wf: Workflow;
  templates: SmsTemplate[];
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
  previewText: string;
}) {
  const params = getSmsAction(wf);
  const tpl = templates.find((t) => t.id === params.templateId);
  const triggerLabel = TRIGGERS.find((t) => t.value === wf.triggerType)?.label ?? wf.triggerType;
  const hasCustomMessage = Boolean(String(params.customMessage ?? '').trim());

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border bg-white shadow-sm transition-all hover:shadow-md dark:bg-card',
        wf.isActive
          ? 'border-slate-200 dark:border-border'
          : 'border-slate-200 opacity-95 dark:border-border',
      )}
    >
      <div
        className={cn(
          'h-0.5',
          wf.isActive ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600',
        )}
      />

      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-foreground">{wf.name}</h3>
              <Badge
                variant={wf.isActive ? 'success' : 'secondary'}
                className="rounded-md px-2 py-0 text-[10px] font-bold uppercase tracking-wide"
              >
                {wf.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-800 dark:border-border dark:bg-muted dark:text-foreground">
                <Zap className="h-3 w-3 text-amber-700 dark:text-amber-400" />
                {triggerLabel}
              </span>
              {wf.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' && wf.delayMinutes != null && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-800 dark:border-border dark:bg-muted dark:text-foreground">
                  <Clock className="h-3 w-3 text-slate-600 dark:text-muted-foreground" />
                  {wf.delayMinutes} min wait
                </span>
              )}
              {tpl && (
                <span
                  className="inline-flex max-w-full items-center gap-1 rounded-md border border-amber-700 bg-amber-600 px-2 py-1 text-[11px] font-bold text-white shadow-xs dark:border-amber-500 dark:bg-amber-600"
                  title={tpl.name}
                >
                  <MessageSquare className="h-3 w-3 shrink-0 text-white" />
                  <span className="truncate">{tpl.name}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-border dark:bg-muted/20">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-white dark:hover:bg-card"
              onClick={onEdit}
              title="Edit workflow"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs font-bold hover:bg-white dark:hover:bg-card"
              onClick={onToggle}
            >
              {wf.isActive ? 'Disable' : 'Enable'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30"
              onClick={onDelete}
              title="Delete workflow"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {wf.description && (
          <p className="mt-3 text-sm font-medium leading-snug text-slate-600 dark:text-muted-foreground">
            {wf.description}
          </p>
        )}

        <div className="mt-4 rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-3.5 dark:border-border dark:from-muted/20 dark:to-card">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
            Message preview
          </p>
          <p className="text-sm leading-relaxed text-slate-800 dark:text-foreground">{previewText}</p>
          {hasCustomMessage && (
            <p className="mt-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              Custom message override
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function AutomationPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useWorkflows();
  const { data: templates = [] } = useQuery({
    queryKey: ['workflows', 'sms-templates'],
    queryFn: () => workflowsApi.listSmsTemplates(),
  });

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Workflow | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm());

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === form.templateId),
    [templates, form.templateId],
  );

  const suggestedTemplates = useMemo(
    () => templates.filter((t) => t.suggestedTriggers.includes(form.triggerType)),
    [templates, form.triggerType],
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: workflowKeys.all });

  const createWorkflow = useMutation({
    mutationFn: () => workflowsApi.create({
      name: form.name,
      description: form.description || undefined,
      triggerType: form.triggerType,
      delayMinutes: form.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' ? form.delayMinutes : undefined,
      actions: buildActions(form.templateId, form.customMessage),
      isActive: true,
    }),
    onSuccess: () => {
      setForm(defaultForm());
      setShowForm(false);
      invalidate();
      toast.success('Workflow created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateWorkflow = useMutation({
    mutationFn: () => workflowsApi.update(editing!.id, {
      name: form.name,
      description: form.description || undefined,
      delayMinutes: editing?.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' ? form.delayMinutes : undefined,
      actions: buildActions(form.templateId, form.customMessage),
    }),
    onSuccess: () => {
      setEditing(null);
      invalidate();
      toast.success('Workflow updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleWorkflow = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      workflowsApi.update(id, { isActive }),
    onSuccess: () => { invalidate(); toast.success('Workflow updated'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteWorkflow = useMutation({
    mutationFn: (id: string) => workflowsApi.remove(id),
    onSuccess: () => { invalidate(); toast.success('Workflow deleted'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const startEdit = (wf: Workflow) => {
    const params = getSmsAction(wf);
    setEditing(wf);
    setForm({
      name: wf.name,
      description: wf.description ?? '',
      triggerType: wf.triggerType,
      templateId: String(params.templateId ?? 'unassigned_busy'),
      customMessage: String(params.customMessage ?? ''),
      delayMinutes: wf.delayMinutes ?? 2,
    });
    setShowForm(false);
  };

  const onTriggerChange = (triggerType: string) => {
    const match = templates.find((t) => t.suggestedTriggers.includes(triggerType));
    setForm((p) => ({
      ...p,
      triggerType,
      templateId: match?.id ?? p.templateId,
      delayMinutes: match?.defaultDelayMinutes ?? p.delayMinutes,
    }));
  };

  if (isLoading) {
    return (
      <div className={cn('flex h-full items-center justify-center', appPageBg)}>
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  const workflows = data ?? [];

  const renderTemplatePreview = (template?: SmsTemplate, custom?: string) => {
    const text = custom?.trim() || template?.message || '';
    return text
      .replace(/\{\{customerName\}\}/g, 'Ahmed')
      .replace(/\{\{ticketNumber\}\}/g, 'TKT-000123')
      .replace(/\{\{title\}\}/g, 'Support request');
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col', appPageBg)}>
      <div className={appHeaderClass}>
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
              <WorkflowIcon className="h-5 w-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">Automation</h1>
              <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
                SMS rules — e.g. unassigned ticket par customer ko message
              </p>
            </div>
          </div>
          <Button
            onClick={() => { setEditing(null); setForm(defaultForm()); setShowForm(true); }}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
          >
            <Plus className="h-4 w-4" /> New Workflow
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
          {(showForm || editing) && (
            <div className={formCardClass}>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900 dark:text-foreground">
                  {editing ? 'Edit workflow' : 'New workflow'}
                </p>
                <Button variant="ghost" size="sm" onClick={() => { setShowForm(false); setEditing(null); }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className={labelClass}>Name</label>
                  <Input className={settingsInputClass} placeholder="Workflow name" value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>Description</label>
                  <Input className={settingsInputClass} placeholder="Description" value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
                </div>

                {!editing && (
                  <div className="space-y-1.5">
                    <label className={labelClass}>Trigger</label>
                    <Select
                      variant="settings"
                      value={form.triggerType}
                      onValueChange={onTriggerChange}
                      options={TRIGGERS.map((t) => ({ value: t.value, label: t.label }))}
                    />
                  </div>
                )}

                {form.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' && (
                  <div className="space-y-1.5">
                    <label className={labelClass}>Wait time (minutes)</label>
                    <Input
                      type="number"
                      min={1}
                      max={1440}
                      className={settingsInputClass}
                      value={form.delayMinutes}
                      onChange={(e) => setForm((p) => ({
                        ...p,
                        delayMinutes: Math.max(1, Number(e.target.value) || 1),
                      }))}
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className={labelClass}>SMS template</label>
                  <Select
                    variant="settings"
                    value={form.templateId}
                    onValueChange={(templateId) => setForm((p) => ({ ...p, templateId }))}
                    searchable
                    searchPlaceholder="Search templates…"
                    options={(suggestedTemplates.length ? suggestedTemplates : templates).map((t: SmsTemplate) => ({
                      value: t.id,
                      label: t.name,
                    }))}
                  />
                  {selectedTemplate && (
                    <p className="text-xs font-medium text-slate-600 dark:text-muted-foreground">
                      {selectedTemplate.description}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Custom message (optional)</label>
                  <textarea
                    className={cn(
                      'min-h-[90px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 dark:border-border dark:bg-background',
                    )}
                    placeholder="Apna message… {{customerName}} {{ticketNumber}}"
                    value={form.customMessage}
                    onChange={(e) => setForm((p) => ({ ...p, customMessage: e.target.value }))}
                  />
                </div>

                <div className={cn(appCardClass, 'border-dashed bg-slate-50 p-3 dark:bg-muted/20')}>
                  <div className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-muted-foreground">
                    <MessageSquare className="h-3.5 w-3.5" /> Preview
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-foreground">
                    {renderTemplatePreview(selectedTemplate, form.customMessage)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => editing ? updateWorkflow.mutate() : createWorkflow.mutate()}
                    disabled={!form.name.trim()}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    {editing ? 'Save Changes' : 'Create'}
                  </Button>
                  <Button variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div>
            <h2 className={cn(appSectionTitle, 'mb-3')}>Workflows ({workflows.length})</h2>
            {workflows.length === 0 ? (
              <EmptyState
                icon={WorkflowIcon}
                title="No workflows yet"
                description="Add one — e.g. 2 minute unassigned par customer SMS."
              />
            ) : (
              <div className="space-y-4">
                {workflows.map((wf) => {
                  const params = getSmsAction(wf);
                  const tpl = templates.find((t) => t.id === params.templateId);
                  return (
                    <WorkflowCard
                      key={wf.id}
                      wf={wf}
                      templates={templates}
                      previewText={renderTemplatePreview(tpl, String(params.customMessage ?? ''))}
                      onEdit={() => startEdit(wf)}
                      onToggle={() => toggleWorkflow.mutate({ id: wf.id, isActive: !wf.isActive })}
                      onDelete={async () => {
                        const ok = await confirm({
                          title: 'Delete workflow?',
                          description: 'This automation rule will be permanently removed.',
                          confirmLabel: 'Delete workflow',
                        });
                        if (ok) deleteWorkflow.mutate(wf.id);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
