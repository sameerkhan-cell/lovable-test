import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useOrganization } from '@/features/organizations/hooks';
import { DEFAULT_FEATURE_FLAGS, type OrgFeatureFlags } from './types';

const FeatureFlagsContext = createContext<OrgFeatureFlags>(DEFAULT_FEATURE_FLAGS);

export function FeatureFlagsProvider({ children }: { children: ReactNode }) {
  const { data: org } = useOrganization();
  const features = useMemo(
    () => org?.settings?.features ?? DEFAULT_FEATURE_FLAGS,
    [org?.settings?.features],
  );

  return (
    <FeatureFlagsContext.Provider value={features}>{children}</FeatureFlagsContext.Provider>
  );
}

export function useFeatureFlags() {
  return useContext(FeatureFlagsContext);
}
