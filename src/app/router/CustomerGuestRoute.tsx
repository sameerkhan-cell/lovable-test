import { Navigate, Outlet } from 'react-router-dom';
import { customerTokenStorage } from '@/lib/auth/customer-storage';
import { tokenStorage } from '@/lib/auth/storage';

/** Public routes — redirect if already signed in. */
export function CustomerGuestRoute() {
  const customerToken = customerTokenStorage.getAccessToken();
  const employeeToken = tokenStorage.getAccessToken() || tokenStorage.getRefreshToken();

  if (customerToken) {
    return <Navigate to="/customer/portal" replace />;
  }

  if (employeeToken) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
