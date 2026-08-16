import type { AuthUser } from '@/features/auth/types';
import type { OrgFeatureFlags } from '@/lib/features/types';

function canAccess(
  user: AuthUser,
  permission?: string,
  featureKey?: keyof OrgFeatureFlags,
  features?: OrgFeatureFlags,
): boolean {
  const isAdmin = user.roles.includes('admin');
  if (permission && !isAdmin && !user.permissions.includes(permission)) {
    return false;
  }
  if (featureKey && features && !features[featureKey]) {
    return false;
  }
  return true;
}

/** First safe page for this user (never a route they cannot open). */
export function getDefaultEmployeePath(
  user: AuthUser,
  features: OrgFeatureFlags,
): string {
  const rules: Array<{
    path: string;
    permission?: string;
    featureKey?: keyof OrgFeatureFlags;
  }> = [
    { path: '/inbox', permission: 'tickets:read' },
    { path: '/messages', permission: 'conversations:read', featureKey: 'messagesPage' },
    { path: '/customers', permission: 'customers:read' },
    { path: '/dashboard', permission: 'analytics:read' },
    { path: '/users', permission: 'users:read' },
    { path: '/reports', permission: 'analytics:read' },
    { path: '/audit-logs' },
    { path: '/automation', permission: 'workflows:read' },
    { path: '/settings/whatsapp', permission: 'whatsapp:read' },
    { path: '/settings/teams', permission: 'teams:read' },
    { path: '/settings/roles', permission: 'roles:read' },
    { path: '/settings/features', permission: 'organizations:update' },
    { path: '/settings/email', permission: 'email:configure' },
    { path: '/settings/notifications', permission: 'notifications:read' },
  ];

  for (const rule of rules) {
    if (canAccess(user, rule.permission, rule.featureKey, features)) {
      return rule.path;
    }
  }

  return '/profile';
}

export function canAccessEmployeePath(
  pathname: string,
  user: AuthUser,
  features: OrgFeatureFlags,
): boolean {
  if (pathname === '/profile') return true;

  if (pathname === '/inbox' || pathname.startsWith('/inbox')) {
    return canAccess(user, 'tickets:read', undefined, features);
  }
  if (pathname === '/messages') {
    return canAccess(user, 'conversations:read', 'messagesPage', features);
  }
  if (pathname === '/customers' || pathname.startsWith('/customers/')) {
    return canAccess(user, 'customers:read', undefined, features);
  }
  if (pathname === '/dashboard') {
    return canAccess(user, 'analytics:read', undefined, features);
  }
  if (pathname === '/users') {
    return canAccess(user, 'users:read', undefined, features);
  }
  if (pathname === '/reports' || pathname.startsWith('/reports/')) {
    return canAccess(user, 'analytics:read', undefined, features);
  }
  if (pathname === '/audit-logs') {
    return true;
  }
  if (pathname === '/automation') {
    return canAccess(user, 'workflows:read', undefined, features);
  }
  if (pathname.startsWith('/settings')) {
    const settingsRules: Array<{ prefix: string; permission?: string }> = [
      { prefix: '/settings/features', permission: 'organizations:update' },
      { prefix: '/settings/workspaces', permission: 'workspaces:read' },
      { prefix: '/settings/teams', permission: 'teams:read' },
      { prefix: '/settings/roles', permission: 'roles:read' },
      { prefix: '/settings/email', permission: 'email:configure' },
      { prefix: '/settings/notifications', permission: 'notifications:read' },
      { prefix: '/settings/whatsapp-admin', permission: 'whatsapp:configure' },
      { prefix: '/settings/whatsapp-logs', permission: 'whatsapp:read' },
      { prefix: '/settings/whatsapp', permission: 'whatsapp:read' },
      { prefix: '/settings/organization', permission: 'whatsapp:read' },
    ];
    const match = settingsRules.find((r) => pathname.startsWith(r.prefix));
    if (!match) return false;
    return canAccess(user, match.permission, undefined, features);
  }

  return false;
}
