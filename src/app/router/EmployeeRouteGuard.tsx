import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthUser } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { canAccessEmployeePath, getDefaultEmployeePath } from './route-access';

/** Blocks direct URL access to routes the user is not allowed to open. */
export function EmployeeRouteGuard() {
  const location = useLocation();
  const { data: user } = useAuthUser();
  const features = useFeatureFlags();

  if (!user) return null;

  if (!canAccessEmployeePath(location.pathname, user, features)) {
    const fallback = getDefaultEmployeePath(user, features);
    if (location.pathname === fallback) {
      return <Navigate to="/profile" replace />;
    }
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
