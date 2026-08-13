import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { customerPortalApi } from './api';
import { customerTokenStorage } from '@/lib/auth/customer-storage';

export function useCustomerLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: customerPortalApi.login,
    onSuccess: (data) => {
      customerTokenStorage.setSession(data.accessToken, data.customer);
      navigate('/customer/portal');
    },
  });
}

export function useCustomerLogout() {
  const navigate = useNavigate();

  return () => {
    customerTokenStorage.clear();
    navigate('/login');
  };
}
