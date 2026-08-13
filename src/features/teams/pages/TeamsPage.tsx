import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Trash2, UserMinus, UserPlus, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { getDisplayName, formatRelativeTime } from '@/lib/utils/cn';
import { useUsers } from '@/features/users/hooks';
import { useCreateTeam, useDeleteTeam, useTeams } from '../hooks';
import { teamsApi } from '../api';
import { invitesApi } from '@/features/invites/api';
import type { Team } from '../api';

export function TeamsPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [memberUserId, setMemberUserId] = useState<Record<string, string>>({});
  const [inviteTeamId, setInviteTeamId] = useState('');
  const [inviteForm, setInviteForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    roleName: 'agent' as 'agent' | 'admin',
  });
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: teams, isLoading, isError, refetch } = useTeams();
  const { data: usersData } = useUsers();
  const createTeam = useCreateTeam();
  const deleteTeam = useDeleteTeam();

  const { data: inviteStats } = useQuery({
    queryKey: ['invites', 'stats'],
    queryFn: () => invitesApi.stats(),
  });

  const { data: invites = [] } = useQuery({
    queryKey: ['invites'],
    queryFn: () => invitesApi.list(),
  });

  const updateTeam = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { name?: string; description?: string } }) =>
      teamsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team updated');
      setEditingTeam(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addMember = useMutation({
    mutationFn: ({ teamId, userId }: { teamId: string; userId: string }) =>
      teamsApi.addMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Member added');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMember = useMutation({
    mutationFn: ({ teamId, userId }: { teamId: string; userId: string }) =>
      teamsApi.removeMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Member removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const sendInvite = useMutation({
    mutationFn: () =>
      invitesApi.create({
        teamId: inviteTeamId || undefined,
        email: inviteForm.email,
        firstName: inviteForm.firstName || undefined,
        lastName: inviteForm.lastName || undefined,
        roleName: inviteForm.roleName,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      toast.success('Invite sent by email');
      setInviteForm({ firstName: '', lastName: '', email: '', roleName: 'agent' });
      setInviteTeamId('');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const revokeInvite = useMutation({
    mutationFn: (id: string) => invitesApi.revoke(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      toast.success('Invite revoked');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activeUsers = usersData?.data.filter((u) => u.status === 'ACTIVE') ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTeam.mutateAsync({ name, description: description || undefined });
      toast.success('Team created');
      setName('');
      setDescription('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create team');
    }
  };

  const startEdit = (team: Team) => {
    setEditingTeam(team);
    setEditName(team.name);
    setEditDescription(team.description ?? '');
  };

  const handleDelete = (team: Team) => {
    if (!window.confirm(`Delete team "${team.name}"?`)) return;
    deleteTeam.mutate(team.id, {
      onSuccess: () => toast.success('Team deleted'),
      onError: (e: Error) => toast.error(e.message),
    });
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Teams</h1>
          <p className="text-sm text-muted-foreground">Create teams, invite by email, manage members</p>
        </div>

        {inviteStats && (
          <div className="grid gap-3 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Total invites</p>
              <p className="text-2xl font-bold">{inviteStats.total}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-amber-600">{inviteStats.pending}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Accepted</p>
              <p className="text-2xl font-bold text-emerald-600">{inviteStats.accepted}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Expired / revoked</p>
              <p className="text-2xl font-bold">{inviteStats.expired + inviteStats.revoked}</p>
            </Card>
          </div>
        )}

        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Invite employee by email</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="First name" value={inviteForm.firstName}
              onChange={(e) => setInviteForm((p) => ({ ...p, firstName: e.target.value }))} />
            <Input placeholder="Last name" value={inviteForm.lastName}
              onChange={(e) => setInviteForm((p) => ({ ...p, lastName: e.target.value }))} />
            <Input placeholder="Email" type="email" value={inviteForm.email}
              onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))} />
            <select className="h-10 rounded-md border border-border bg-background px-3 text-sm"
              value={inviteForm.roleName}
              onChange={(e) => setInviteForm((p) => ({ ...p, roleName: e.target.value as 'agent' | 'admin' }))}>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
            <select className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-2"
              value={inviteTeamId}
              onChange={(e) => setInviteTeamId(e.target.value)}>
              <option value="">Team (optional)</option>
              {teams?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <Button onClick={() => sendInvite.mutate()} disabled={!inviteForm.email || sendInvite.isPending}>
            {sendInvite.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send invite
          </Button>
        </Card>

        <Card className="p-5">
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
            <Input placeholder="Team name" required value={name} onChange={(e) => setName(e.target.value)} className="max-w-xs" />
            <Input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="max-w-sm" />
            <Button type="submit" disabled={createTeam.isPending}>
              {createTeam.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <Plus className="h-4 w-4" /> Create Team
            </Button>
          </form>
        </Card>

        {isLoading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>}
        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isLoading && !isError && (
          <div className="grid gap-4 md:grid-cols-2">
            {teams?.map((team) => (
              <Card key={team.id} className="p-5">
                {editingTeam?.id === team.id ? (
                  <div className="space-y-3">
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                    <Input value={editDescription} placeholder="Description"
                      onChange={(e) => setEditDescription(e.target.value)} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateTeam.mutate({
                        id: team.id,
                        payload: { name: editName, description: editDescription || undefined },
                      })}>Save</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingTeam(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{team.name}</h3>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => startEdit(team)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(team)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {team.description && <p className="mt-1 text-sm text-muted-foreground">{team.description}</p>}
                  </>
                )}
                <p className="mt-3 text-xs text-muted-foreground">{team.memberCount} members</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {team.members.map((m) => (
                    <li key={m.id} className="flex items-center justify-between">
                      <span>{getDisplayName(m.firstName, m.lastName, m.email)}</span>
                      <Button variant="ghost" size="sm" className="h-7 text-destructive"
                        onClick={() => removeMember.mutate({ teamId: team.id, userId: m.id })}>
                        <UserMinus className="h-3 w-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-2">
                  <select
                    className="h-8 flex-1 rounded-md border border-border bg-background px-2 text-xs"
                    value={memberUserId[team.id] ?? ''}
                    onChange={(e) => setMemberUserId((p) => ({ ...p, [team.id]: e.target.value }))}
                  >
                    <option value="">Add existing member...</option>
                    {activeUsers
                      .filter((u) => !team.members.some((m) => m.id === u.id))
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {getDisplayName(u.firstName, u.lastName, u.email)}
                        </option>
                      ))}
                  </select>
                  <Button size="sm" variant="outline" disabled={!memberUserId[team.id]}
                    onClick={() => {
                      const uid = memberUserId[team.id];
                      if (uid) addMember.mutate({ teamId: team.id, userId: uid });
                    }}>
                    <UserPlus className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {invites.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-3 font-semibold">Recent invites</h2>
            <div className="space-y-2">
              {invites.slice(0, 10).map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                  <div>
                    <div className="font-medium">
                      {getDisplayName(inv.firstName, inv.lastName, inv.email)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {inv.email} · {inv.roleName}
                      {inv.team ? ` · ${inv.team.name}` : ''} · {formatRelativeTime(inv.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={inv.status === 'PENDING' ? 'warning' : inv.status === 'ACCEPTED' ? 'success' : 'secondary'}>
                      {inv.status}
                    </Badge>
                    {inv.status === 'PENDING' && (
                      <Button variant="ghost" size="sm" className="text-destructive"
                        onClick={() => revokeInvite.mutate(inv.id)}>
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
