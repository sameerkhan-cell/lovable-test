import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Search,
  UserCog,
  UserPlus,
  X,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { cn, getDisplayName } from '@/lib/utils/cn';
import {
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
import { useCreateUser, useDeactivateUser, useRoles, useUpdateUser, useUploadUserAvatar, useUsers } from '../hooks';
import { UserAvatar } from '@/components/ui/avatar';
import type { CreateUserInput, UserRecord } from '../types';
import {
  employeeAvatarClass,
  employeeCardClass,
  employeeFormCardClass,
  employeeStatusPill,
  employeesHeaderClass,
  employeesPageBg,
  rolePill,
  employeeLabelClass,
} from '../utils/styles';

type FormState = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: string;
};

const emptyForm = (roleId = ''): FormState => ({
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  roleId,
});

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 shadow-sm',
        accent ?? 'border-slate-200 bg-white dark:border-border dark:bg-card',
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-foreground">{value}</p>
    </div>
  );
}

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const { data, isLoading, isError, refetch, isFetching } = useUsers(search, page);
  const { data: roles } = useRoles();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const uploadUserAvatar = useUploadUserAvatar();
  const deactivateUser = useDeactivateUser();

  const users = data?.data ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = Math.max(meta?.totalPages ?? 1, 1);
  const activeCount = users.filter((u) => u.status === 'ACTIVE').length;
  const inactiveCount = users.length - activeCount;
  const statusCountsArePageScoped = total > users.length;

  const agentRole = roles?.find((role) => role.name === 'agent');
  const selectableRoles = roles?.filter((r) => r.name === 'agent' || r.name === 'admin') ?? [];

  const startCreate = () => {
    setEditingUser(null);
    setAvatarFile(null);
    setForm(emptyForm(agentRole?.id ?? ''));
    setShowForm(true);
  };

  const startEdit = (user: UserRecord) => {
    setShowForm(false);
    setAvatarFile(null);
    setEditingUser(user);
    setForm({
      email: user.email,
      password: '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      roleId: user.roles[0]?.id ?? agentRole?.id ?? '',
    });
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.roleId) {
      toast.error('Select a role');
      return;
    }

    const payload: CreateUserInput = {
      email: form.email.trim(),
      password: form.password,
      firstName: form.firstName.trim() || undefined,
      lastName: form.lastName.trim() || undefined,
      roleIds: [form.roleId],
    };

    try {
      const created = await createUser.mutateAsync(payload);
      if (avatarFile) {
        await uploadUserAvatar.mutateAsync({ id: created.id, file: avatarFile });
      }
      toast.success('Employee added successfully');
      setForm(emptyForm(agentRole?.id ?? ''));
      setAvatarFile(null);
      setShowForm(false);
      setPage(1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add employee');
    }
  };

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingUser) return;

    try {
      await updateUser.mutateAsync({
        id: editingUser.id,
        input: {
          firstName: form.firstName.trim() || undefined,
          lastName: form.lastName.trim() || undefined,
          ...(form.password ? { password: form.password } : {}),
          ...(form.roleId ? { roleIds: [form.roleId] } : {}),
        },
      });
      if (avatarFile) {
        await uploadUserAvatar.mutateAsync({ id: editingUser.id, file: avatarFile });
      }
      toast.success('Employee updated');
      setEditingUser(null);
      setAvatarFile(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update employee');
    }
  };

  const handleDeactivate = async (id: string, name: string) => {
    const ok = await confirm({
      title: 'Deactivate employee?',
      description: `${name} will no longer be able to sign in. You can reactivate them later.`,
      confirmLabel: 'Deactivate',
      destructive: true,
    });
    if (!ok) return;

    try {
      await deactivateUser.mutateAsync(id);
      toast.success('Employee deactivated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to deactivate');
    }
  };

  const handleReactivate = async (user: UserRecord) => {
    try {
      await updateUser.mutateAsync({ id: user.id, input: { status: 'ACTIVE' } });
      toast.success('Employee reactivated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reactivate');
    }
  };

  const handleAvatarPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2MB or smaller');
      return;
    }

    setAvatarFile(file);
  };

  const avatarPreviewUser = {
    firstName: form.firstName || null,
    lastName: form.lastName || null,
    email: form.email,
    avatarUrl: null as string | null,
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col', employeesPageBg)}>
      <div className={employeesHeaderClass}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
              <UserCog className="h-5 w-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">Employees</h1>
              <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
                {total} team member{total !== 1 ? 's' : ''}
                {isFetching && !isLoading ? ' · updating…' : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search name or email…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className={cn('pl-9', settingsInputClass)}
              />
            </div>
            <Button
              onClick={startCreate}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
          {!isLoading && !isError && (
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Total employees" value={total} />
              <StatCard
                label={statusCountsArePageScoped ? 'Active (this page)' : 'Active'}
                value={activeCount}
                accent="border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              />
              <StatCard
                label={statusCountsArePageScoped ? 'Inactive (this page)' : 'Inactive'}
                value={inactiveCount}
              />
            </div>
          )}

          {showForm && (
            <div className={employeeFormCardClass}>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                  <UserPlus className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  New employee
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>First name</label>
                  <Input
                    className={settingsInputClass}
                    placeholder="First name"
                    value={form.firstName}
                    onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>Last name</label>
                  <Input
                    className={settingsInputClass}
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>Email</label>
                  <Input
                    type="email"
                    className={settingsInputClass}
                    placeholder="email@company.com"
                    required
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>Password</label>
                  <Input
                    type="password"
                    className={settingsInputClass}
                    placeholder="Min 8 characters"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className={employeeLabelClass}>Role</label>
                  <Select
                    variant="settings"
                    value={form.roleId}
                    onValueChange={(roleId) => setForm((prev) => ({ ...prev, roleId }))}
                    placeholder="Select role"
                    searchable
                    searchPlaceholder="Search roles…"
                    options={[
                      { value: '', label: 'Select role', disabled: true },
                      ...selectableRoles.map((role) => ({ value: role.id, label: role.name })),
                    ]}
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-border dark:bg-muted/20">
                  <UserAvatar
                    firstName={avatarPreviewUser.firstName}
                    lastName={avatarPreviewUser.lastName}
                    email={avatarPreviewUser.email}
                    avatarUrl={
                      avatarFile
                        ? URL.createObjectURL(avatarFile)
                        : avatarPreviewUser.avatarUrl
                    }
                    className={employeeAvatarClass}
                  />
                  <div>
                    <label className={employeeLabelClass}>Profile photo</label>
                    <Input
                      type="file"
                      accept="image/*"
                      className={cn('mt-1 max-w-xs', settingsInputClass)}
                      onChange={handleAvatarPick}
                    />
                    <p className="mt-1 text-xs font-medium text-slate-600 dark:text-muted-foreground">
                      JPEG, PNG, WebP or GIF. Max 2MB.
                    </p>
                  </div>
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <Button
                    type="submit"
                    disabled={createUser.isPending}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    {createUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Employee
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {editingUser && (
            <div className={employeeFormCardClass}>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                  <Pencil className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                  Edit: {getDisplayName(editingUser.firstName, editingUser.lastName, editingUser.email)}
                </div>
                <Button variant="ghost" size="sm" onClick={() => setEditingUser(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <form onSubmit={handleUpdate} className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>First name</label>
                  <Input
                    className={settingsInputClass}
                    value={form.firstName}
                    onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>Last name</label>
                  <Input
                    className={settingsInputClass}
                    value={form.lastName}
                    onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className={employeeLabelClass}>Email</label>
                  <Input type="email" value={form.email} disabled className={cn(settingsInputClass, 'opacity-70')} />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>New password</label>
                  <Input
                    type="password"
                    className={settingsInputClass}
                    placeholder="Leave blank to keep"
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={employeeLabelClass}>Role</label>
                  <Select
                    variant="settings"
                    value={form.roleId}
                    onValueChange={(roleId) => setForm((prev) => ({ ...prev, roleId }))}
                    searchable
                    searchPlaceholder="Search roles…"
                    options={selectableRoles.map((role) => ({ value: role.id, label: role.name }))}
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-border dark:bg-muted/20">
                  <UserAvatar
                    firstName={editingUser.firstName}
                    lastName={editingUser.lastName}
                    email={editingUser.email}
                    avatarUrl={
                      avatarFile
                        ? URL.createObjectURL(avatarFile)
                        : editingUser.avatarUrl
                    }
                    className={employeeAvatarClass}
                  />
                  <div>
                    <label className={employeeLabelClass}>Profile photo</label>
                    <Input
                      type="file"
                      accept="image/*"
                      className={cn('mt-1 max-w-xs', settingsInputClass)}
                      onChange={handleAvatarPick}
                    />
                  </div>
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <Button
                    type="submit"
                    disabled={updateUser.isPending}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    {updateUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
            </div>
          )}

          {isError && <ErrorState onRetry={() => refetch()} />}

          {!isLoading && !isError && users.length === 0 && (
            <EmptyState
              icon={Users}
              title="No employees found"
              description={search ? 'Try a different search term.' : 'Add your first team member to get started.'}
            />
          )}

          {!isLoading && !isError && users.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((user) => {
                const name = getDisplayName(user.firstName, user.lastName, user.email);
                return (
                  <div key={user.id} className={employeeCardClass}>
                    <div className="flex items-start gap-3">
                      <UserAvatar
                        firstName={user.firstName}
                        lastName={user.lastName}
                        email={user.email}
                        avatarUrl={user.avatarUrl}
                        className={employeeAvatarClass}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 truncate dark:text-foreground">{name}</p>
                        <p className="text-xs font-medium text-slate-600 truncate dark:text-muted-foreground">
                          {user.email}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {user.roles.map((role) => (
                            <span key={role.id} className={rolePill(role.name)}>
                              {role.name}
                            </span>
                          ))}
                          <span className={employeeStatusPill(user.status)}>{user.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-border/60">
                      <Button
                        variant="outline"
                        size="sm"
                        className="font-semibold"
                        onClick={() => startEdit(user)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      {user.status === 'ACTIVE' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="font-semibold text-destructive border-destructive/30"
                          disabled={deactivateUser.isPending}
                          onClick={() => handleDeactivate(user.id, name)}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="font-semibold"
                          disabled={updateUser.isPending}
                          onClick={() => handleReactivate(user)}
                        >
                          Reactivate
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>

      {total > 0 && (
        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 md:px-6 dark:border-border dark:bg-card/95">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <span className="text-xs font-bold text-slate-800 tabular-nums dark:text-foreground">
              Page {page} of {totalPages}
              <span className="text-slate-500 font-semibold dark:text-foreground/55"> · {total} employees</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs font-semibold border-slate-300 dark:border-border"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next page
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
