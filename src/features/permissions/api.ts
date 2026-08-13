import { apiRequest } from '@/lib/api/client';

export interface PermissionRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  resource: string;
  action: string;
}

export const permissionsApi = {
  list() {
    return apiRequest<PermissionRecord[]>('/permissions');
  },
};
