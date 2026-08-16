import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Briefcase, Loader2, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import { usePermissions } from '@/features/auth/hooks';
import { useUsers } from '@/features/users/hooks';
import { getDisplayName } from '@/lib/utils/cn';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
} from '@/features/settings/components/settings-ui';
import {
  useAddWorkspaceMembers,
  useDeleteWorkspace,
  useWorkspaces,
  workspaceKeys,
} from '@/features/workspaces/hooks';
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog';
import type { Workspace } from '@/features/workspaces/api';

export function WorkspacesPage() {
  const { hasPermission, isAdmin } = usePermissions();
  const canManage = isAdmin || hasPermission('workspaces:manage');
  const canCreate = isAdmin || hasPermission('workspaces:create');

  const toast = useToast();
  const confirm = useConfirm();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useWorkspaces();
  const { data: usersData } = useUsers();
  const workspaces = data?.data ?? [];
  const users = usersData?.data ?? [];

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [assignWorkspace, setAssignWorkspace] = useState<Workspace | null>(null);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const deleteWorkspace = useDeleteWorkspace();
  const addMembers = useAddWorkspaceMembers();

  const handleDelete = async (workspace: Workspace) => {
    const ok = await confirm({
      title: 'Delete workspace?',
      description: `Workspace "${workspace.name}" will be removed. Tickets stay in the system.`,
      confirmLabel: 'Delete workspace',
    });
    if (!ok) return;
    try {
      await deleteWorkspace.mutateAsync(workspace.id);
      toast.success('Workspace deleted');
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete workspace');
    }
  };

  const handleAssign = async () => {
    if (!assignWorkspace || selectedUserIds.length === 0) return;
    try {
      await addMembers.mutateAsync({ id: assignWorkspace.id, userIds: selectedUserIds });
      toast.success('Members assigned');
      setAssignWorkspace(null);
      setSelectedUserIds([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to assign members');
    }
  };

  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <SettingsPage wide>
      <SettingsHeader
        icon={Briefcase}
        title="Client Workspaces"
        description="Each client has its own workspace — tickets and customers are grouped here."
        action={
          canCreate ? (
            <Button
              size="sm"
              className="gap-1.5 bg-amber-600 hover:bg-amber-700"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-4 w-4" />
              New workspace
            </Button>
          ) : undefined
        }
      />

      <CreateWorkspaceDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreated={() => toast.success('Workspace created')}
      />

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => (
            <SettingsCard key={workspace.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-foreground truncate">{workspace.name}</h3>
                  {workspace.customerName && (
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Client: {workspace.customerName}
                    </p>
                  )}
                  {workspace.description && (
                    <p className="mt-1 text-xs font-medium text-muted-foreground line-clamp-2">
                      {workspace.description}
                    </p>
                  )}
                </div>
                {workspace.isDefault && (
                  <Badge variant="secondary" className="shrink-0 text-[10px]">Default</Badge>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-muted-foreground">
                <span>{workspace.openTicketCount} open</span>
                <span>·</span>
                <span>{workspace.ticketCount} tickets</span>
                <span>·</span>
                <span>{workspace.customerCount} customers</span>
                <span>·</span>
                <span>{workspace.memberCount} members</span>
              </div>

              {canManage && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 text-xs"
                    onClick={() => {
                      setAssignWorkspace(workspace);
                      setSelectedUserIds([]);
                    }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Assign employees
                  </Button>
                  {!workspace.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1 text-xs text-destructive"
                      onClick={() => handleDelete(workspace)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  )}
                </div>
              )}
            </SettingsCard>
          ))}
        </div>
      )}

      {assignWorkspace && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <SettingsCard className="w-full max-w-md p-5">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Assign to {assignWorkspace.name}
            </h3>
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {users.map((user) => {
                const checked = selectedUserIds.includes(user.id);
                return (
                  <label
                    key={user.id}
                    className="flex items-center gap-2 rounded-lg border border-border p-2 text-sm cursor-pointer hover:bg-muted/40"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedUserIds((prev) =>
                          checked ? prev.filter((id) => id !== user.id) : [...prev, user.id],
                        )
                      }
                    />
                    <span className="font-semibold">
                      {getDisplayName(user.firstName, user.lastName, user.email)}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                className="bg-amber-600 hover:bg-amber-700"
                disabled={selectedUserIds.length === 0 || addMembers.isPending}
                onClick={handleAssign}
              >
                Save assignment
              </Button>
              <Button variant="outline" onClick={() => setAssignWorkspace(null)}>Cancel</Button>
            </div>
          </SettingsCard>
        </div>
      )}
    </SettingsPage>
  );
}
