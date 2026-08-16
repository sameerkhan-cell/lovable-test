import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { tokenStorage } from '@/lib/auth/storage';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { useAuthUser } from '@/features/auth/hooks';
import { Skeleton } from '@/components/ui/scroll-area';

export function ProtectedRoute() {
  const location = useLocation();
  const customerToken = customerTokenStorage.getAccessToken();
  const hasEmployeeToken = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
  const { data: user, isLoading, isError } = useAuthUser();

  if (customerToken && !hasEmployeeToken) {
    return <Navigate to="/customer/portal" replace />;
  }

  if (!hasEmployeeToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-10 w-48" />
      </div>
    );
  }

  if (isError || !user) {
    tokenStorage.clear();
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
