import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Trash2, UserMinus, UserPlus, Mail, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { getDisplayName, formatRelativeTime } from '@/lib/utils/cn';
import { useUsers } from '@/features/users/hooks';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
  SettingsStatCard,
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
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
  const confirm = useConfirm();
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

  const handleDelete = async (team: Team) => {
    const ok = await confirm({
      title: 'Delete team?',
      description: `Team "${team.name}" will be removed. Members will stay in the organization.`,
      confirmLabel: 'Delete team',
    });
    if (!ok) return;
    deleteTeam.mutate(team.id, {
      onSuccess: () => toast.success('Team deleted'),
      onError: (e: Error) => toast.error(e.message),
    });
  };

  return (
    <SettingsPage wide>
      <SettingsHeader
        icon={Users}
        title="Teams"
        description="Create teams, invite by email, manage members"
      />

      {inviteStats && (
        <div className="grid gap-3 sm:grid-cols-4">
          <SettingsStatCard label="Total invites" value={inviteStats.total} />
          <SettingsStatCard
            label="Pending"
            value={inviteStats.pending}
            accent="border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
          />
          <SettingsStatCard
            label="Accepted"
            value={inviteStats.accepted}
            accent="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
          />
          <SettingsStatCard label="Expired / revoked" value={inviteStats.expired + inviteStats.revoked} />
        </div>
      )}

      <SettingsCard title="Invite employee by email">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="First name" className={settingsInputClass} value={inviteForm.firstName}
            onChange={(e) => setInviteForm((p) => ({ ...p, firstName: e.target.value }))} />
          <Input placeholder="Last name" className={settingsInputClass} value={inviteForm.lastName}
            onChange={(e) => setInviteForm((p) => ({ ...p, lastName: e.target.value }))} />
          <Input placeholder="Email" type="email" className={settingsInputClass} value={inviteForm.email}
            onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))} />
          <Select
            variant="settings"
            value={inviteForm.roleName}
            onValueChange={(roleName) =>
              setInviteForm((p) => ({ ...p, roleName: roleName as 'agent' | 'admin' }))
            }
            options={[
              { value: 'agent', label: 'Agent' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <Select
            variant="settings"
            className="sm:col-span-2"
            value={inviteTeamId}
            onValueChange={setInviteTeamId}
            placeholder="Team (optional)"
            searchable
            searchPlaceholder="Search teams…"
            options={[
              { value: '', label: 'Team (optional)' },
              ...(teams?.map((t) => ({ value: t.id, label: t.name })) ?? []),
            ]}
          />
        </div>
        <Button
          className="mt-4 bg-amber-600 hover:bg-amber-700 text-white font-bold"
          onClick={() => sendInvite.mutate()}
          disabled={!inviteForm.email || sendInvite.isPending}
        >
          {sendInvite.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          Send invite
        </Button>
      </SettingsCard>

      <SettingsCard title="Create team">
        <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
          <Input placeholder="Team name" required className={`max-w-xs ${settingsInputClass}`} value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Description" className={`max-w-sm ${settingsInputClass}`} value={description} onChange={(e) => setDescription(e.target.value)} />
          <Button type="submit" disabled={createTeam.isPending} className="bg-amber-600 hover:bg-amber-700 text-white font-bold">
            {createTeam.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            <Plus className="h-4 w-4" /> Create Team
          </Button>
        </form>
      </SettingsCard>

      {isLoading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-slate-500" /></div>}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && (
        <div className="grid gap-4 md:grid-cols-2">
          {teams?.map((team) => (
            <SettingsCard key={team.id}>
              {editingTeam?.id === team.id ? (
                <div className="space-y-3">
                  <Input className={settingsInputClass} value={editName} onChange={(e) => setEditName(e.target.value)} />
                  <Input className={settingsInputClass} value={editDescription} placeholder="Description"
                    onChange={(e) => setEditDescription(e.target.value)} />
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-bold" onClick={() => updateTeam.mutate({
                      id: team.id,
                      payload: { name: editName, description: editDescription || undefined },
                    })}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingTeam(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-foreground">{team.name}</h3>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => startEdit(team)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(team)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {team.description && (
                    <p className="mt-1 text-sm font-medium text-slate-600 dark:text-muted-foreground">{team.description}</p>
                  )}
                </>
              )}
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-muted-foreground">
                {team.memberCount} members
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {team.members.map((m) => (
                  <li key={m.id} className="flex items-center justify-between font-medium text-slate-800 dark:text-foreground">
                    <span>{getDisplayName(m.firstName, m.lastName, m.email)}</span>
                    <Button variant="ghost" size="sm" className="h-7 text-destructive"
                      onClick={() => removeMember.mutate({ teamId: team.id, userId: m.id })}>
                      <UserMinus className="h-3 w-3" />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <Select
                  size="sm"
                  variant="settings"
                  className="flex-1"
                  value={memberUserId[team.id] ?? ''}
                  onValueChange={(userId) => setMemberUserId((p) => ({ ...p, [team.id]: userId }))}
                  placeholder="Add existing member…"
                  searchable
                  searchPlaceholder="Search employees…"
                  options={[
                    { value: '', label: 'Add existing member…' },
                    ...activeUsers
                      .filter((u) => !team.members.some((m) => m.id === u.id))
                      .map((u) => ({
                        value: u.id,
                        label: getDisplayName(u.firstName, u.lastName, u.email),
                      })),
                  ]}
                />
                <Button size="sm" variant="outline" disabled={!memberUserId[team.id]}
                  onClick={() => {
                    const uid = memberUserId[team.id];
                    if (uid) addMember.mutate({ teamId: team.id, userId: uid });
                  }}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </SettingsCard>
          ))}
        </div>
      )}

      {invites.length > 0 && (
        <SettingsCard title="Recent invites">
          <div className="space-y-2">
            {invites.slice(0, 10).map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-border dark:bg-muted/20"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-foreground">
                    {getDisplayName(inv.firstName, inv.lastName, inv.email)}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-muted-foreground">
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
        </SettingsCard>
      )}
    </SettingsPage>
  );
}
