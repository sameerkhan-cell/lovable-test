import { Headphones } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import type { StoredCustomerProfile } from '@/lib/auth/customer-storage';
import { CustomerProfileMenu } from './CustomerProfileMenu';

export function CustomerPortalHeader({
  profile,
  onLogout,
}: {
  profile: StoredCustomerProfile | null;
  onLogout: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white shadow-sm">
          <Headphones className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            {profile?.organizationName ?? 'Support'}
          </p>
          <h1 className="truncate text-sm font-bold text-foreground">Ticket System</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <ThemeToggle />
        <CustomerProfileMenu profile={profile} onLogout={onLogout} />
      </div>
    </header>
  );
}
