import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import type { StoredCustomerProfile } from '@/lib/auth/customer-storage';
import { cn } from '@/lib/utils/cn';

export function CustomerProfileMenu({
  profile,
  onLogout,
}: {
  profile: StoredCustomerProfile | null;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const displayName = profile?.displayName ?? 'Customer';
  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    onLogout();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex items-center gap-2 rounded-lg border border-border bg-background pl-1.5 pr-2 py-1',
          'hover:bg-muted/60 transition-colors max-w-[220px]',
          open && 'ring-2 ring-amber-500/30 border-amber-500/40',
        )}
      >
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-600 text-sm font-bold text-white"
        >
          {initial}
        </span>
        <span className="hidden sm:block min-w-0 truncate text-sm font-semibold text-foreground">
          {displayName}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-[120] mt-1.5 w-56 rounded-xl border border-border bg-card p-1.5 shadow-xl"
        >
          <div className="px-3 py-2.5 border-b border-border">
            <p className="truncate text-sm font-bold text-foreground">{displayName}</p>
            {profile?.organizationName && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {profile.organizationName}
              </p>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
