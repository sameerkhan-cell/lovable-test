import { Navigate, Outlet } from 'react-router-dom';
import { customerTokenStorage } from '@/lib/auth/customer-storage';

export function ProtectedCustomerRoute() {
  const token = customerTokenStorage.getAccessToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
