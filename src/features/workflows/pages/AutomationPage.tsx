import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, MessageSquare, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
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

export function AutomationPage() {
  const toast = useToast();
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
    const match = templates.find(
      (t) => t.suggestedTriggers.includes(triggerType),
    );
    setForm((p) => ({
      ...p,
      triggerType,
      templateId: match?.id ?? p.templateId,
      delayMinutes: match?.defaultDelayMinutes ?? p.delayMinutes,
    }));
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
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
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Automation</h1>
            <p className="text-sm text-muted-foreground">
              SMS rules — e.g. unassigned ticket par customer ko message
            </p>
          </div>
          <Button onClick={() => { setEditing(null); setForm(defaultForm()); setShowForm(true); }}>
            <Plus className="h-4 w-4" /> New Workflow
          </Button>
        </div>

        {(showForm || editing) && (
          <Card className="space-y-4 p-5">
            <Input placeholder="Workflow name" value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            <Input placeholder="Description" value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />

            {!editing && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Trigger</label>
                <select className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                  value={form.triggerType}
                  onChange={(e) => onTriggerChange(e.target.value)}>
                  {TRIGGERS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            )}

            {form.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Wait time (minutes) — assign na ho to SMS
                </label>
                <Input
                  type="number"
                  min={1}
                  max={1440}
                  value={form.delayMinutes}
                  onChange={(e) => setForm((p) => ({
                    ...p,
                    delayMinutes: Math.max(1, Number(e.target.value) || 1),
                  }))}
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">SMS template</label>
              <select className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
                value={form.templateId}
                onChange={(e) => setForm((p) => ({ ...p, templateId: e.target.value }))}>
                {(suggestedTemplates.length ? suggestedTemplates : templates).map((t: SmsTemplate) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {selectedTemplate && (
                <p className="text-xs text-muted-foreground">{selectedTemplate.description}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Custom message (optional — template ki jagah)
              </label>
              <textarea
                className="min-h-[90px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                placeholder="Apna message likhein... {{customerName}} {{ticketNumber}}"
                value={form.customMessage}
                onChange={(e) => setForm((p) => ({ ...p, customMessage: e.target.value }))}
              />
            </div>

            <Card className="border-dashed bg-muted/30 p-3">
              <div className="mb-1 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <MessageSquare className="h-3.5 w-3.5" /> Preview
              </div>
              <p className="text-sm">{renderTemplatePreview(selectedTemplate, form.customMessage)}</p>
            </Card>

            <div className="flex gap-2">
              <Button onClick={() => editing ? updateWorkflow.mutate() : createWorkflow.mutate()}
                disabled={!form.name.trim()}>
                {editing ? 'Save Changes' : 'Create'}
              </Button>
              <Button variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>
                Cancel
              </Button>
            </div>
          </Card>
        )}

        <div className="space-y-3">
          {workflows.map((wf) => {
            const params = getSmsAction(wf);
            const tpl = templates.find((t) => t.id === params.templateId);
            return (
              <Card key={wf.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-medium">{wf.name}</span>
                    <p className="text-xs text-muted-foreground">
                      {TRIGGERS.find((t) => t.value === wf.triggerType)?.label ?? wf.triggerType}
                      {wf.triggerType === 'TICKET_UNASSIGNED_TIMEOUT' && wf.delayMinutes
                        ? ` · ${wf.delayMinutes} min`
                        : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={wf.isActive ? 'success' : 'secondary'}>
                      {wf.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(wf)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm"
                      onClick={() => toggleWorkflow.mutate({ id: wf.id, isActive: !wf.isActive })}>
                      {wf.isActive ? 'Disable' : 'Enable'}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive"
                      onClick={() => { if (window.confirm('Delete workflow?')) deleteWorkflow.mutate(wf.id); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {wf.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{wf.description}</p>
                )}
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                  SMS: {String(params.customMessage || tpl?.message || '—')}
                </p>
              </Card>
            );
          })}
          {workflows.length === 0 && (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              No workflows configured yet. Add one — e.g. 2 minute unassigned par customer SMS.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
