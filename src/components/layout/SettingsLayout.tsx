import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { usePermissions } from '@/features/auth/hooks';
import { cn } from '@/lib/utils/cn';
import {
  Briefcase,
  Mail,
  MessageCircle,
  Shield,
  Users,
  Bell,
  ToggleLeft,
} from 'lucide-react';

const navItems = [
  { to: '/settings/workspaces', label: 'Workspaces', icon: Briefcase, permission: 'workspaces:read' },
  { to: '/settings/teams', label: 'Teams', icon: Users, permission: 'teams:read' },
  { to: '/settings/features', label: 'Features', icon: ToggleLeft, permission: 'organizations:update' },
  { to: '/settings/roles', label: 'Roles', icon: Shield, permission: 'roles:read' },
  { to: '/settings/email', label: 'Email', icon: Mail, permission: 'email:configure' },
  { to: '/settings/notifications', label: 'Notifications', icon: Bell, permission: 'notifications:read' },
  { to: '/settings/whatsapp', label: 'WhatsApp', icon: MessageCircle, permission: 'whatsapp:read' },
  { to: '/settings/whatsapp-logs', label: 'WhatsApp Logs', icon: MessageCircle, permission: 'whatsapp:read' },
  { to: '/settings/whatsapp-admin', label: 'WhatsApp Admin', icon: MessageCircle, permission: 'whatsapp:configure' },
];

export function SettingsLayout() {
  const { hasPermission } = usePermissions();
  const location = useLocation();
  const visible = navItems.filter((item) => hasPermission(item.permission));
  const currentSection =
    visible.find((item) => location.pathname.startsWith(item.to))?.label ?? 'Settings';

  return (
    <div className="flex h-full min-h-0 bg-slate-50 dark:bg-background">
      <aside
        className="w-56 shrink-0 border-r border-slate-200 bg-white dark:border-border dark:bg-card print:hidden"
      >
        <div className="sticky top-0 flex h-full flex-col">
          <div className="border-b border-slate-200 px-4 py-4 dark:border-border">
            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">{currentSection}</h2>
            <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-muted-foreground">
              Settings · Workspace & integrations
            </p>
          </div>
          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {visible.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/settings/whatsapp'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-bold transition-colors',
                    isActive
                      ? 'bg-amber-600 text-white border border-amber-700 shadow-sm dark:bg-amber-600 dark:text-white dark:border-amber-500'
                      : 'text-slate-800 hover:bg-slate-100 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted/60 dark:hover:text-foreground',
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <main className="flex-1 min-h-0 min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
