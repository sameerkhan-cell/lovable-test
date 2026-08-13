import { apiRequest } from '@/lib/api/client';
import type { WhatsAppConnectResult, WhatsAppInstance } from './types';

export const whatsappApi = {
  getMyInstance() {
    return apiRequest<WhatsAppInstance | null>('/whatsapp/my-instance');
  },

  connect() {
    return apiRequest<WhatsAppConnectResult>('/whatsapp/my-instance/connect', {
      method: 'POST',
    });
  },

  refreshQr() {
    return apiRequest<WhatsAppConnectResult>('/whatsapp/my-instance/qr');
  },

  disconnect() {
    return apiRequest<{ disconnected: boolean }>('/whatsapp/my-instance/disconnect', {
      method: 'POST',
    });
  },

  listInstances() {
    return apiRequest<unknown[]>('/whatsapp/instances');
  },

  registerInstance(payload: { instanceName: string; phoneNumber?: string; defaultTeamId?: string }) {
    return apiRequest<unknown>('/whatsapp/instances', { method: 'POST', body: payload });
  },

  configureWebhook(instanceName: string) {
    return apiRequest<unknown>('/whatsapp/webhook/configure', {
      method: 'POST',
      body: { instanceName },
    });
  },
};
