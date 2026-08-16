import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { tokenStorage } from '@/lib/auth/storage';
import { useCustomerProfile } from '@/features/customer-portal/hooks';
import { Skeleton } from '@/components/ui/scroll-area';

export function ProtectedCustomerRoute() {
  const location = useLocation();
  const customerToken = customerTokenStorage.getAccessToken();
  const employeeToken = tokenStorage.getAccessToken() || tokenStorage.getRefreshToken();
  const { data: profile, isLoading, isError } = useCustomerProfile();

  if (employeeToken && !customerToken) {
    return <Navigate to="/" replace />;
  }

  if (!customerToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Skeleton className="h-10 w-48" />
      </div>
    );
  }

  if (isError || !profile) {
    customerTokenStorage.clear();
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
