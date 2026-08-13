import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import type { OrgFeatureFlags } from '@/lib/features/types';

export function FeatureRoute({
  feature,
  children,
}: {
  feature: keyof OrgFeatureFlags;
  children: ReactElement;
}) {
  const features = useFeatureFlags();
  if (!features[feature]) {
    return <Navigate to="/inbox" replace />;
  }
  return children;
}
