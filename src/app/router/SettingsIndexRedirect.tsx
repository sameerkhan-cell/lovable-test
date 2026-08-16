import { Navigate } from 'react-router-dom';
import { usePermissions } from '@/features/auth/hooks';

const SETTINGS_FALLBACKS = [
  { path: '/settings/workspaces', permission: 'workspaces:read' },
  { path: '/settings/whatsapp', permission: 'whatsapp:read' },
  { path: '/settings/teams', permission: 'teams:read' },
  { path: '/settings/roles', permission: 'roles:read' },
  { path: '/settings/features', permission: 'organizations:update' },
  { path: '/settings/email', permission: 'email:configure' },
  { path: '/settings/notifications', permission: 'notifications:read' },
  { path: '/settings/whatsapp-admin', permission: 'whatsapp:configure' },
] as const;

export function SettingsIndexRedirect() {
  const { hasPermission } = usePermissions();
  const target = SETTINGS_FALLBACKS.find((item) => hasPermission(item.permission))?.path;
  return <Navigate to={target ?? '/profile'} replace />;
}
