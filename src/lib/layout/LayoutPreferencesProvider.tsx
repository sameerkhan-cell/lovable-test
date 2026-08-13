import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'dark' | 'light';

type LayoutPrefs = {
  theme: Theme;
  sidebarCollapsed: boolean;
  ticketListCollapsed: boolean;
  customerPanelCollapsed: boolean;
};

const STORAGE_KEY = 'ticket-layout-prefs';

const defaults: LayoutPrefs = {
  theme: 'dark',
  sidebarCollapsed: false,
  ticketListCollapsed: false,
  customerPanelCollapsed: false,
};

function loadPrefs(): LayoutPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

type LayoutContextValue = LayoutPrefs & {
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  toggleTicketList: () => void;
  toggleCustomerPanel: () => void;
};

const LayoutPreferencesContext = createContext<LayoutContextValue | null>(null);

export function LayoutPreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<LayoutPrefs>(loadPrefs);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [prefs.theme]);

  const persist = useCallback((next: LayoutPrefs) => {
    setPrefs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const value = useMemo<LayoutContextValue>(
    () => ({
      ...prefs,
      toggleTheme: () => persist({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' }),
      setTheme: (theme: Theme) => persist({ ...prefs, theme }),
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
