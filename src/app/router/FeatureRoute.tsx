import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthUser } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import type { OrgFeatureFlags } from '@/lib/features/types';
import { getDefaultEmployeePath } from './route-access';

export function FeatureRoute({
  feature,
  children,
}: {
  feature: keyof OrgFeatureFlags;
  children: ReactElement;
}) {
  const features = useFeatureFlags();
  const { data: user } = useAuthUser();

  if (!features[feature]) {
    if (user) {
      return <Navigate to={getDefaultEmployeePath(user, features)} replace />;
    }
    return <Navigate to="/login" replace />;
  }
  return children;
}
