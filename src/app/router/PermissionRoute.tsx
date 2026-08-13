import { Navigate, Outlet } from 'react-router-dom';
import { usePermissions } from '@/features/auth/hooks';

interface PermissionRouteProps {
  permission?: string;
  role?: string;
}

export function PermissionRoute({ permission, role }: PermissionRouteProps) {
  const { hasPermission, hasRole, user } = usePermissions();

  if (!user) {
    return null;
  }

  const allowed =
    (permission ? hasPermission(permission) : true) &&
    (role ? hasRole(role) : true);

  if (!allowed) {
    return <Navigate to="/inbox" replace />;
  }

  return <Outlet />;
}
