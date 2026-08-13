import { apiRequest } from '@/lib/api/client';
import type { OrgFeatureFlags } from '@/lib/features/types';

export interface OrgEmailSettings {
  provider?: 'log' | 'sendgrid' | 'smtp';
  fromAddress?: string;
  fromName?: string;
  sendgridApiKey?: string;
  smtpHost?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  status: string;
  settings?: {
    features: OrgFeatureFlags;
    email?: OrgEmailSettings;
  };
  createdAt: string;
  updatedAt: string;
}

export const organizationsApi = {
  getCurrent() {
    return apiRequest<Organization>('/organizations/current');
  },

  updateCurrent(payload: {
    name?: string;
    features?: Partial<OrgFeatureFlags>;
    email?: Partial<OrgEmailSettings>;
  }) {
    return apiRequest<Organization>('/organizations/current', {
      method: 'PATCH',
      body: payload,
    });
  },
};
