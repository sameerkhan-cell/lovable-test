import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type LayoutPrefs = {
  sidebarCollapsed: boolean;
  ticketListCollapsed: boolean;
  customerPanelCollapsed: boolean;
};

const STORAGE_KEY = 'ticket-layout-prefs';

const defaults: LayoutPrefs = {
  sidebarCollapsed: false,
  ticketListCollapsed: false,
  customerPanelCollapsed: false,
};

function loadPrefs(): LayoutPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

type LayoutContextValue = LayoutPrefs & {
  toggleSidebar: () => void;
  toggleTicketList: () => void;
  toggleCustomerPanel: () => void;
};

const LayoutPreferencesContext = createContext<LayoutContextValue | null>(null);

export function LayoutPreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<LayoutPrefs>(loadPrefs);

  const persist = useCallback((next: LayoutPrefs) => {
    setPrefs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const value = useMemo<LayoutContextValue>(
    () => ({
      ...prefs,
      toggleSidebar: () => persist({ ...prefs, sidebarCollapsed: !prefs.sidebarCollapsed }),
      toggleTicketList: () => persist({ ...prefs, ticketListCollapsed: !prefs.ticketListCollapsed }),
      toggleCustomerPanel: () =>
        persist({ ...prefs, customerPanelCollapsed: !prefs.customerPanelCollapsed }),
    }),
    [prefs, persist],
  );

  return (
    <LayoutPreferencesContext.Provider value={value}>{children}</LayoutPreferencesContext.Provider>
  );
}

export function useLayoutPreferences() {
  const ctx = useContext(LayoutPreferencesContext);
  if (!ctx) throw new Error('useLayoutPreferences must be used within LayoutPreferencesProvider');
  return ctx;
}
