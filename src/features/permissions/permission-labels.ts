import type { PermissionRecord } from '@/features/permissions/api';

export const PERMISSION_GROUP_ORDER = [
  'tickets',
  'customers',
  'conversations',
  'messages',
  'users',
  'teams',
  'workspaces',
  'roles',
  'analytics',
  'reports',
  'whatsapp',
  'email',
  'sla',
  'notifications',
  'workflows',
  'knowledge',
  'ai',
  'organizations',
] as const;

export const PERMISSION_GROUP_LABELS: Record<string, string> = {
  tickets: 'Inbox & Tickets',
  customers: 'Customers',
  conversations: 'Conversations',
  messages: 'Messages',
  users: 'Employees',
  teams: 'Teams & Invites',
  workspaces: 'Client Workspaces',
  roles: 'Roles',
  analytics: 'Dashboard',
  reports: 'Reports & Activity Logs',
  whatsapp: 'WhatsApp',
  email: 'Email',
  sla: 'SLA',
  notifications: 'Notifications',
  workflows: 'Automation',
  knowledge: 'Knowledge Base',
  ai: 'AI',
  organizations: 'Organization Settings',
};

export const PERMISSION_LABELS: Record<string, string> = {
  'tickets:read': 'View inbox & tickets',
  'tickets:create': 'Create tickets',
  'tickets:update': 'Edit tickets',
  'tickets:delete': 'Delete tickets',
  'tickets:assign': 'Assign tickets',
  'tickets:resolve': 'Resolve / reopen tickets',
  'customers:read': 'View customers',
  'customers:create': 'Add customers',
  'customers:update': 'Edit customers',
  'customers:delete': 'Delete customers',
  'conversations:read': 'View conversations',
  'messages:read': 'Read messages',
  'messages:create': 'Send messages',
  'users:read': 'View employees',
  'users:create': 'Add employees',
  'users:update': 'Edit employees',
  'users:delete': 'Deactivate employees',
  'teams:read': 'View teams',
  'teams:create': 'Create teams',
  'teams:update': 'Edit teams',
  'teams:delete': 'Delete teams',
  'workspaces:read': 'View client workspaces',
  'workspaces:create': 'Create client workspaces',
  'workspaces:manage': 'Manage workspaces & assign employees',
  'roles:read': 'View roles',
  'roles:create': 'Create roles',
  'roles:update': 'Edit roles',
  'roles:delete': 'Delete roles',
  'analytics:read': 'Dashboard & analytics',
  'reports:read': 'Reports & activity logs',
  'whatsapp:read': 'View WhatsApp',
  'whatsapp:send': 'Send WhatsApp messages',
  'whatsapp:configure': 'Configure WhatsApp',
  'email:read': 'View email',
  'email:send': 'Send email',
  'email:configure': 'Configure email',
  'sla:read': 'View SLA policies',
  'sla:manage': 'Manage SLA policies',
  'notifications:read': 'View notifications',
  'notifications:manage': 'Manage notifications',
  'workflows:read': 'View automation',
  'workflows:manage': 'Manage automation',
  'knowledge:read': 'View knowledge base',
  'knowledge:manage': 'Manage knowledge base',
  'ai:use': 'Use AI assistant',
  'ai:configure': 'Configure AI',
  'organizations:read': 'View organization',
  'organizations:update': 'Edit organization & features',
};

export function groupPermissions(permissions: PermissionRecord[]) {
  const groups = new Map<string, PermissionRecord[]>();

  for (const perm of permissions) {
    const list = groups.get(perm.resource) ?? [];
    list.push(perm);
    groups.set(perm.resource, list);
  }

  const ordered: Array<{ resource: string; label: string; permissions: PermissionRecord[] }> = [];

  for (const resource of PERMISSION_GROUP_ORDER) {
    const perms = groups.get(resource);
    if (perms?.length) {
      ordered.push({
        resource,
        label: PERMISSION_GROUP_LABELS[resource] ?? resource,
        permissions: perms.sort((a, b) => a.code.localeCompare(b.code)),
      });
      groups.delete(resource);
    }
  }

  for (const [resource, perms] of groups) {
    ordered.push({
      resource,
      label: PERMISSION_GROUP_LABELS[resource] ?? resource,
      permissions: perms.sort((a, b) => a.code.localeCompare(b.code)),
    });
  }

  return ordered;
}

export function permissionLabel(perm: PermissionRecord | { code: string; name?: string }): string {
  return PERMISSION_LABELS[perm.code] ?? perm.name ?? perm.code;
}
