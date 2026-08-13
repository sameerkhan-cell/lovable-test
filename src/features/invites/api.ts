import { apiRequest } from '@/lib/api/client';

export interface TeamInvite {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  roleName: string;
  status: string;
  team: { id: string; name: string } | null;
  invitedBy: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface InviteStats {
  total: number;
  pending: number;
  accepted: number;
  expired: number;
  revoked: number;
}

export const invitesApi = {
  list() {
    return apiRequest<TeamInvite[]>('/invites');
  },

  stats() {
    return apiRequest<InviteStats>('/invites/stats');
  },

  create(payload: {
    teamId?: string;
    email: string;
    firstName?: string;
    lastName?: string;
    roleName: 'admin' | 'agent';
  }) {
    return apiRequest<TeamInvite>('/invites', { method: 'POST', body: payload });
  },

  revoke(id: string) {
    return apiRequest<{ revoked: boolean }>(`/invites/${id}`, { method: 'DELETE' });
  },

  getByToken(token: string) {
    return apiRequest<{
      email: string;
      firstName: string | null;
      lastName: string | null;
      roleName: string;
      organizationName: string;
      teamName: string | null;
      expiresAt: string;
    }>(`/auth/invites/${token}`);
  },

  accept(payload: { token: string; password: string }) {
    return apiRequest<{
      accessToken: string;
      refreshToken: string;
      user: unknown;
    }>('/auth/accept-invite', { method: 'POST', body: payload });
  },
};
