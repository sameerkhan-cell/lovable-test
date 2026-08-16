import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Loader2, Pencil, Plus, Shield, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { rolesApi, type RoleDetail } from '@/features/roles/api';
import { permissionsApi } from '@/features/permissions/api';
import { groupPermissions, permissionLabel } from '@/features/permissions/permission-labels';
import { cn } from '@/lib/utils/cn';
import {
  SettingsCard,
  SettingsHeader,
  SettingsLabel,
  SettingsPage,
  settingsInputClass,
} from '../components/settings-ui';

type FormState = { name: string; description: string; permissionIds: string[] };

const emptyForm = (): FormState => ({ name: '', description: '', permissionIds: [] });

function SettingsModal({
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Close" />
      <div className="relative z-10 flex w-full max-w-2xl max-h-[90vh] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-border dark:bg-card">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-border">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-foreground">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-slate-200 px-5 py-4 dark:border-border">{footer}</div>
        )}
      </div>
    </div>
  );
}

function PermissionList({
  permissionIds,
  groups,
  readOnly,
  onToggle,
}: {
  permissionIds: string[];
  groups: ReturnType<typeof groupPermissions>;
  readOnly?: boolean;
  onToggle?: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.resource}>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-muted-foreground">
            {group.label}
          </p>
          <div className="flex flex-wrap gap-2">
            {group.permissions.map((p) => {
              const selected = permissionIds.includes(p.id);
              if (readOnly) {
                if (!selected) return null;
                return (
                  <span
                    key={p.id}
                    className="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:border-border dark:bg-muted dark:text-foreground"
                  >
                    {permissionLabel(p)}
                  </span>
                );
              }
              return (
                <button
                  key={p.id}
                  type="button"
                  title={p.code}
                  onClick={() => onToggle?.(p.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition',
                    selected
                      ? 'border-amber-600 bg-amber-600 text-white dark:border-amber-500 dark:bg-amber-600'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-amber-400 dark:border-border dark:bg-card dark:text-foreground',
                  )}
                >
                  {permissionLabel(p)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function RolesSettingsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const [viewRole, setViewRole] = useState<RoleDetail | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editing, setEditing] = useState<RoleDetail | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());

  const roles = useQuery({ queryKey: ['roles'], queryFn: () => rolesApi.list() });
  const perms = useQuery({ queryKey: ['permissions'], queryFn: () => permissionsApi.list() });

  const permissionGroups = perms.data ? groupPermissions(perms.data) : [];

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['roles'] });

  const closeAssign = () => {
    setAssignOpen(false);
    setEditing(null);
    setForm(emptyForm());
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setAssignOpen(true);
  };

  const startEdit = (role: RoleDetail) => {
    setEditing(role);
    setForm({
      name: role.name,
      description: role.description ?? '',
      permissionIds: role.permissions.map((p) => p.id),
    });
    setAssignOpen(true);
  };

  const createRole = useMutation({
    mutationFn: () => rolesApi.create({
      name: form.name,
      description: form.description || undefined,
      permissionIds: form.permissionIds,
    }),
    onSuccess: () => {
      closeAssign();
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
      closeAssign();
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

  if (roles.isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }
  if (roles.isError) return <ErrorState onRetry={() => roles.refetch()} />;

  return (
    <SettingsPage>
      <SettingsHeader
        icon={Shield}
        title="Roles & Permissions"
        description="Role name aur access assign karein — employee ko sirf selected menus dikhenge"
        action={
          <Button
            onClick={openCreate}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
          >
            <Plus className="h-4 w-4" /> New Role
          </Button>
        }
      />

      <div className="space-y-3">
        {roles.data?.map((role) => (
          <SettingsCard key={role.id} className="!p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-foreground">{role.name}</h3>
                  {role.isSystem && (
                    <Badge variant="secondary" className="text-[10px] font-bold uppercase">System</Badge>
                  )}
                  <span className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-800 dark:border-border dark:bg-muted dark:text-foreground">
                    {role.permissions.length} access{role.permissions.length === 1 ? '' : 'es'}
                  </span>
                </div>
                {role.description && (
                  <p className="mt-1 text-sm font-medium text-slate-600 dark:text-muted-foreground">
                    {role.description}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-border dark:bg-muted/20">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 px-2.5 text-xs font-bold hover:bg-white dark:hover:bg-card"
                  onClick={() => setViewRole(role)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-white dark:hover:bg-card"
                  onClick={() => startEdit(role)}
                  title="Edit role"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                {!role.isSystem && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    onClick={async () => {
                      const ok = await confirm({
                        title: 'Delete role?',
                        description: `Role "${role.name}" will be permanently removed.`,
                        confirmLabel: 'Delete role',
                      });
                      if (ok) deleteRole.mutate(role.id);
                    }}
                    title="Delete role"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </SettingsCard>
        ))}
      </div>

      {viewRole && (
        <SettingsModal
          title={viewRole.name}
          subtitle={`${viewRole.permissions.length} access${viewRole.permissions.length === 1 ? '' : 'es'} assigned`}
          onClose={() => setViewRole(null)}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setViewRole(null)}>Close</Button>
              <Button
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
                onClick={() => {
                  setViewRole(null);
                  startEdit(viewRole);
                }}
              >
                Edit access
              </Button>
            </div>
          }
        >
          {viewRole.description && (
            <p className="mb-4 text-sm font-medium text-slate-600 dark:text-muted-foreground">
              {viewRole.description}
            </p>
          )}
          <PermissionList
            permissionIds={viewRole.permissions.map((p) => p.id)}
            groups={permissionGroups}
            readOnly
          />
        </SettingsModal>
      )}

      {assignOpen && (
        <SettingsModal
          title={editing ? 'Edit role & access' : 'New role — assign access'}
          subtitle="Select permissions for this role"
          onClose={closeAssign}
          footer={
            <div className="flex gap-2">
              <Button
                onClick={() => (editing ? updateRole.mutate() : createRole.mutate())}
                disabled={!form.name.trim()}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
              >
                {editing ? 'Save changes' : 'Create role'}
              </Button>
              <Button variant="outline" onClick={closeAssign}>Cancel</Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <SettingsLabel>Role name</SettingsLabel>
              <Input
                className={settingsInputClass}
                placeholder="e.g. Support lead"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                disabled={editing?.isSystem}
              />
            </div>
            <div className="space-y-1.5">
              <SettingsLabel>Description (optional)</SettingsLabel>
              <Input
                className={settingsInputClass}
                placeholder="Short description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <SettingsLabel>Access permissions</SettingsLabel>
                <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-muted-foreground">
                  {form.permissionIds.length} selected
                </span>
              </div>
              <div className="max-h-[50vh] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-border dark:bg-muted/20">
                <PermissionList
                  permissionIds={form.permissionIds}
                  groups={permissionGroups}
                  onToggle={togglePerm}
                />
              </div>
            </div>
          </div>
        </SettingsModal>
      )}
    </SettingsPage>
  );
}
