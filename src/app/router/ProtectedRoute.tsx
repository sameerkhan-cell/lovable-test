import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { tokenStorage } from '@/lib/auth/storage';
import { useAuthUser } from '@/features/auth/hooks';
import { Skeleton } from '@/components/ui/scroll-area';

export function ProtectedRoute() {
  const location = useLocation();
  const hasToken = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
  const { data: user, isLoading, isError } = useAuthUser();

  if (!hasToken) {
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
