import { useState } from 'react';
import { Loader2, Pencil, Plus, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { getDisplayName } from '@/lib/utils/cn';
import { useCreateUser, useDeactivateUser, useRoles, useUpdateUser, useUsers } from '../hooks';
import type { CreateUserInput, UserRecord } from '../types';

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

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useUsers(search);
  const { data: roles } = useRoles();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deactivateUser = useDeactivateUser();

  const agentRole = roles?.find((role) => role.name === 'agent');
  const selectableRoles = roles?.filter((r) => r.name === 'agent' || r.name === 'admin') ?? [];

  const startCreate = () => {
    setEditingUser(null);
    setForm(emptyForm(agentRole?.id ?? ''));
    setShowForm(true);
  };

  const startEdit = (user: UserRecord) => {
    setShowForm(false);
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
      await createUser.mutateAsync(payload);
      toast.success('Employee added successfully');
      setForm(emptyForm(agentRole?.id ?? ''));
      setShowForm(false);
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
      toast.success('Employee updated');
      setEditingUser(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update employee');
    }
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!window.confirm(`Deactivate ${name}?`)) return;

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

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Employees</h1>
            <p className="text-sm text-muted-foreground">
              Add, edit, and manage team members. Each employee can connect their own WhatsApp.
            </p>
          </div>
          <Button onClick={startCreate}>
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        </div>

        {showForm && (
          <Card className="p-5">
            <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2 flex items-center gap-2 text-sm font-medium">
                <UserPlus className="h-4 w-4" />
                New employee
              </div>
              <Input
                placeholder="First name"
                value={form.firstName}
                onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
              />
              <Input
                placeholder="Last name"
                value={form.lastName}
                onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
              />
              <Input
                type="email"
                placeholder="Email"
                required
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />
              <Input
                type="password"
                placeholder="Password (min 8 chars)"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              />
              <select
                className="h-10 rounded-md border border-border bg-background px-3 text-sm md:col-span-2"
                value={form.roleId}
                onChange={(e) => setForm((prev) => ({ ...prev, roleId: e.target.value }))}
                required
              >
                <option value="">Select role</option>
                {selectableRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" disabled={createUser.isPending}>
                  {createUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Employee
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {editingUser && (
          <Card className="p-5">
            <form onSubmit={handleUpdate} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2 flex items-center gap-2 text-sm font-medium">
                <Pencil className="h-4 w-4" />
                Edit: {getDisplayName(editingUser.firstName, editingUser.lastName, editingUser.email)}
              </div>
              <Input placeholder="First name" value={form.firstName}
                onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))} />
              <Input placeholder="Last name" value={form.lastName}
                onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))} />
              <Input type="email" value={form.email} disabled className="md:col-span-2 opacity-70" />
              <Input
                type="password"
                placeholder="New password (leave blank to keep)"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              />
              <select
                className="h-10 rounded-md border border-border bg-background px-3 text-sm"
                value={form.roleId}
                onChange={(e) => setForm((prev) => ({ ...prev, roleId: e.target.value }))}
              >
                {selectableRoles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" disabled={updateUser.isPending}>
                  {updateUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
                <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        <div className="flex gap-3">
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isLoading && !isError && (
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((user) => {
                  const name = getDisplayName(user.firstName, user.lastName, user.email);
                  return (
                    <tr key={user.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                      <td className="px-4 py-3">
                        {user.roles.map((role) => (
                          <Badge key={role.id} variant="secondary" className="mr-1">
                            {role.name}
                          </Badge>
                        ))}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            user.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-muted text-muted-foreground'
                          }
                        >
                          {user.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => startEdit(user)}>
                            Edit
                          </Button>
                          {user.status === 'ACTIVE' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              disabled={deactivateUser.isPending}
                              onClick={() => handleDeactivate(user.id, name)}
                            >
                              Deactivate
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={updateUser.isPending}
                              onClick={() => handleReactivate(user)}
                            >
                              Reactivate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {data?.data.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                No employees found.
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
