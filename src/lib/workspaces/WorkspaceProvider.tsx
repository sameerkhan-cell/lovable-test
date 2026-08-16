import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuthUser } from '@/features/auth/hooks';
import { useWorkspaces } from '@/features/workspaces/hooks';
import type { Workspace } from '@/features/workspaces/api';

interface WorkspaceContextValue {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  activeWorkspaceId: string | null;
  setActiveWorkspaceId: (id: string) => void;
  isLoading: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const storageKey = (orgId: string) => `workspace:${orgId}`;

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { data: user } = useAuthUser();
  const orgId = user?.organizationId;
  const { data, isLoading } = useWorkspaces();
  const workspaces = data?.data ?? [];

  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string | null>(null);

  useEffect(() => {
    if (!orgId || workspaces.length === 0) return;

    const stored = localStorage.getItem(storageKey(orgId));
    const storedValid = stored && workspaces.some((w) => w.id === stored);
    const defaultWs = workspaces.find((w) => w.isDefault) ?? workspaces[0];

    setActiveWorkspaceIdState(storedValid ? stored! : defaultWs?.id ?? null);
  }, [orgId, workspaces]);

  const setActiveWorkspaceId = useCallback(
    (id: string) => {
      setActiveWorkspaceIdState(id);
      if (orgId) localStorage.setItem(storageKey(orgId), id);
    },
    [orgId],
  );

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? null,
    [workspaces, activeWorkspaceId],
  );

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        isLoading,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
