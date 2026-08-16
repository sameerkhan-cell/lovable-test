import { Navigate, Outlet } from 'react-router-dom';
import { usePermissions } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { getDefaultEmployeePath } from './route-access';

interface PermissionRouteProps {
  permission?: string;
  role?: string;
}

export function PermissionRoute({ permission, role }: PermissionRouteProps) {
  const { hasPermission, hasRole, user } = usePermissions();
  const features = useFeatureFlags();

  if (!user) {
    return null;
  }

  const allowed =
    (permission ? hasPermission(permission) : true) &&
    (role ? hasRole(role) : true);

  if (!allowed) {
    return <Navigate to={getDefaultEmployeePath(user, features)} replace />;
  }

  return <Outlet />;
}
