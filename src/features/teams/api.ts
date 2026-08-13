import { apiListRequest, apiRequest } from '@/lib/api/client';

export interface TeamMember {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  members: TeamMember[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export const teamsApi = {
  list() {
    return apiListRequest<Team>('/teams');
  },

  create(payload: { name: string; description?: string }) {
    return apiRequest<Team>('/teams', { method: 'POST', body: payload });
  },

  update(id: string, payload: { name?: string; description?: string }) {
    return apiRequest<Team>(`/teams/${id}`, { method: 'PATCH', body: payload });
  },

  remove(id: string) {
    return apiRequest<{ deleted: boolean }>(`/teams/${id}`, { method: 'DELETE' });
  },

  addMember(teamId: string, userId: string) {
    return apiRequest<Team>(`/teams/${teamId}/members`, {
      method: 'POST',
      body: { userIds: [userId] },
    });
  },

  removeMember(teamId: string, userId: string) {
    return apiRequest<Team>(`/teams/${teamId}/members/${userId}`, { method: 'DELETE' });
  },
};
