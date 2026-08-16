import { Building2, Mail, Phone, Ticket, User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { StoredCustomerProfile } from '@/lib/auth/customer-storage';

export function CustomerProfileCard({
  profile,
  company,
  openCount,
  totalCount,
  resolvedCount,
}: {
  profile: StoredCustomerProfile | null;
  company?: string | null;
  openCount: number;
  totalCount: number;
  resolvedCount: number;
}) {
  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <div className="bg-gradient-to-br from-amber-600 to-amber-700 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
              {profile?.displayName?.charAt(0)?.toUpperCase() ?? 'C'}
            </div>
            <div className="min-w-0">
              <p className="font-bold truncate">{profile?.displayName ?? 'Customer'}</p>
              <p className="text-xs text-amber-100 truncate">{profile?.organizationName}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3 p-4 text-sm">
          {company && (
            <div className="flex items-start gap-2 text-slate-700">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span className="font-medium">{company}</span>
            </div>
          )}
          {profile?.email && (
            <div className="flex items-start gap-2 text-slate-700">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>{profile.email}</span>
            </div>
          )}
          {profile?.phone && (
            <div className="flex items-start gap-2 text-slate-700">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>{profile.phone}</span>
            </div>
          )}
        </div>
      </Card>

      <Card className="border-slate-200 p-4 shadow-sm">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Your tickets</p>
        <div className="grid grid-cols-3 gap-2">
          <StatPill icon={Ticket} label="Open" value={openCount} accent="text-amber-700 bg-amber-50" />
          <StatPill icon={User} label="Resolved" value={resolvedCount} accent="text-emerald-700 bg-emerald-50" />
          <StatPill icon={Ticket} label="Total" value={totalCount} accent="text-slate-700 bg-slate-100" />
        </div>
      </Card>
    </div>
  );
}

function StatPill({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Ticket;
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className={`rounded-xl p-2.5 text-center ${accent}`}>
      <Icon className="mx-auto h-4 w-4 opacity-70" />
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{label}</p>
    </div>
  );
}
