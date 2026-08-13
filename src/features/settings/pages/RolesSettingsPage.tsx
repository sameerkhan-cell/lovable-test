import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { rolesApi, type RoleDetail } from '@/features/roles/api';
import { permissionsApi } from '@/features/permissions/api';
import { groupPermissions, permissionLabel } from '@/features/permissions/permission-labels';

export function RolesSettingsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RoleDetail | null>(null);
  const [form, setForm] = useState({ name: '', description: '', permissionIds: [] as string[] });

  const roles = useQuery({ queryKey: ['roles'], queryFn: () => rolesApi.list() });
  const perms = useQuery({ queryKey: ['permissions'], queryFn: () => permissionsApi.list() });

  const permissionGroups = perms.data ? groupPermissions(perms.data) : [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['roles'] });

  const createRole = useMutation({
    mutationFn: () => rolesApi.create({
      name: form.name,
      description: form.description || undefined,
      permissionIds: form.permissionIds,
    }),
    onSuccess: () => {
      setForm({ name: '', description: '', permissionIds: [] });
      setShowForm(false);
      invalidate();
      toast.success('Role created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateRole = useMutation({
    mutationFn: () => rolesApi.update(editing!.id, {
      name: form.name,
      description: form.description || undefined,
      permissionIds: form.permissionIds,
    }),
    onSuccess: () => {
      setEditing(null);
      invalidate();
      toast.success('Role updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteRole = useMutation({
    mutationFn: (id: string) => rolesApi.remove(id),
    onSuccess: () => { invalidate(); toast.success('Role deleted'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePerm = (permId: string) => {
    setForm((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permId)
        ? prev.permissionIds.filter((id) => id !== permId)
        : [...prev.permissionIds, permId],
    }));
  };

  const startEdit = (role: RoleDetail) => {
    setEditing(role);
    setForm({
      name: role.name,
      description: role.description ?? '',
      permissionIds: role.permissions.map((p) => p.id),
    });
    setShowForm(false);
  };

  if (roles.isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  if (roles.isError) return <ErrorState onRetry={() => roles.refetch()} />;

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Roles & Permissions</h1>
          <p className="text-sm text-muted-foreground">
            Har role ko permissions do — employee ko sirf wahi menu dikhega jo aap select karein (Inbox, Reports, etc.)
          </p>
        </div>
        <Button onClick={() => { setEditing(null); setShowForm(true); setForm({ name: '', description: '', permissionIds: [] }); }}>
          <Plus className="h-4 w-4" /> New Role
        </Button>
      </div>

      {(showForm || editing) && (
        <Card className="mb-6 space-y-4 p-5">
          <Input placeholder="Role name" value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            disabled={editing?.isSystem} />
          <Input placeholder="Description" value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <div>
            <p className="mb-3 text-sm font-medium">Permissions — kya access dena hai?</p>
            <div className="max-h-96 space-y-4 overflow-auto rounded-lg border p-3">
              {permissionGroups.map((group) => (
                <div key={group.resource}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.permissions.map((p) => {
                      const selected = form.permissionIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          title={p.code}
                          onClick={() => togglePerm(p.id)}
                          className={`rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                            selected
                              ? 'border-primary bg-primary/10 font-medium text-primary'
                              : 'border-border text-muted-foreground hover:border-primary/40'
                          }`}
                        >
                          {permissionLabel(p)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => editing ? updateRole.mutate() : createRole.mutate()}
              disabled={!form.name.trim()}>
              {editing ? 'Save Changes' : 'Create Role'}
            </Button>
            <Button variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {roles.data?.map((role) => (
          <Card key={role.id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{role.name}</h3>
                  {role.isSystem && <Badge variant="secondary">System</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{role.description}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => startEdit(role)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                {!role.isSystem && (
                  <Button variant="ghost" size="sm" className="text-destructive"
                    onClick={() => { if (window.confirm(`Delete role "${role.name}"?`)) deleteRole.mutate(role.id); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              {role.permissions.map((p) => (
                <Badge key={p.id} variant="secondary" className="text-[10px]">
                  {permissionLabel(p)}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
