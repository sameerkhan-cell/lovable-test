import { apiRequest } from '@/lib/api/client';

export interface WorkflowAction {
  type: string;
  params: Record<string, unknown>;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string | null;
  triggerType: string;
  actions?: WorkflowAction[];
  delayMinutes?: number | null;
  isActive: boolean;
  priority?: number;
}

export interface SmsTemplate {
  id: string;
  name: string;
  description: string;
  message: string;
  defaultDelayMinutes?: number;
  suggestedTriggers: string[];
}

export const workflowsApi = {
  list() {
    return apiRequest<Workflow[]>('/workflows');
  },

  listSmsTemplates() {
    return apiRequest<SmsTemplate[]>('/workflows/sms-templates');
  },

  getById(id: string) {
    return apiRequest<Workflow>(`/workflows/${id}`);
  },

  create(payload: {
    name: string;
    description?: string;
    triggerType: string;
    actions: WorkflowAction[];
    delayMinutes?: number;
    isActive?: boolean;
  }) {
    return apiRequest<Workflow>('/workflows', { method: 'POST', body: payload });
  },

  update(id: string, payload: Record<string, unknown>) {
    return apiRequest<Workflow>(`/workflows/${id}`, { method: 'PATCH', body: payload });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/workflows/${id}`, { method: 'DELETE' });
  },
};
