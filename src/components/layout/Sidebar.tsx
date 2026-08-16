import { NavLink, useLocation, Link } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Inbox,
  LayoutDashboard,
  ScrollText,
  Settings,
  UserCog,
  Users,
  Workflow,
} from 'lucide-react';
import { useAuthUser, usePermissions } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { UserAvatar } from '@/components/ui/avatar';
import { cn, getDisplayName } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

type NavItem = {
  to: string;
  label: string;
  icon: typeof Inbox;
  permission?: string;
  featureKey?: keyof ReturnType<typeof useFeatureFlags>;
  matchPrefix?: boolean;
};

const navItems: NavItem[] = [
  { to: '/inbox', label: 'Inbox', icon: Inbox, permission: 'tickets:read' },
  { to: '/messages', label: 'Messages', icon: MessageSquare, permission: 'conversations:read', featureKey: 'messagesPage' },
  { to: '/customers', label: 'Customers', icon: Users, permission: 'customers:read' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'analytics:read' },
  { to: '/users', label: 'Employees', icon: UserCog, permission: 'users:read' },
  { to: '/reports', label: 'Reports', icon: BarChart3, permission: 'analytics:read' },
  { to: '/audit-logs', label: 'Activity Logs', icon: ScrollText },
  { to: '/automation', label: 'Automation', icon: Workflow, permission: 'workflows:read' },
  { to: '/settings/whatsapp', label: 'Settings', icon: Settings, matchPrefix: true },
];

const SETTINGS_PERMISSIONS = [
  'organizations:update',
  'teams:read',
  'workspaces:read',
  'roles:read',
  'whatsapp:read',
  'email:configure',
  'conversations:read',
  'tickets:read',
  'notifications:read',
] as const;

const navActiveClass =
  'bg-amber-600 text-white shadow-sm dark:bg-amber-600 dark:text-white';

const navIdleClass =
  'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted/60 dark:hover:text-foreground';

export function Sidebar({ className }: { className?: string }) {
  const { data: user } = useAuthUser();
  const { hasPermission, isAdmin, isAgent } = usePermissions();
  const features = useFeatureFlags();
  const { sidebarCollapsed, toggleSidebar } = useLayoutPreferences();
  const location = useLocation();

  const canAccessSettings = SETTINGS_PERMISSIONS.some((code) => hasPermission(code));
  const canViewAllLogs = isAdmin || hasPermission('reports:read');
  const workspaceLabel = isAdmin ? 'Admin' : isAgent ? 'Agent' : 'User';
  const companyName = user?.organizationName ?? 'My Company';
  const displayName = user
    ? getDisplayName(user.firstName, user.lastName, user.email)
    : workspaceLabel;

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-slate-200 bg-white dark:border-border dark:bg-card transition-all',
        sidebarCollapsed ? 'w-14' : 'w-56',
        className,
      )}
    >
      <div className="border-b border-slate-200 px-2 py-3 dark:border-border">
        <div className="flex items-center justify-between gap-1">
          {!sidebarCollapsed && user && (
            <Link
              to="/profile"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-1 hover:bg-slate-50 dark:hover:bg-muted/40"
            >
              <UserAvatar
                firstName={user.firstName}
                lastName={user.lastName}
                email={user.email}
                avatarUrl={user.avatarUrl}
                className="h-9 w-9 shrink-0 border-2 border-amber-400/70"
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-900 dark:text-foreground">
                  {companyName}
                </div>
                <div className="truncate text-[11px] font-semibold text-slate-600 dark:text-muted-foreground">
                  {displayName}
                </div>
              </div>
            </Link>
          )}
          {sidebarCollapsed && user && (
            <Link to="/profile" title={companyName} className="mx-auto">
              <UserAvatar
                firstName={user.firstName}
                lastName={user.lastName}
                email={user.email}
                avatarUrl={user.avatarUrl}
                className="h-8 w-8 border-2 border-amber-400/70"
              />
            </Link>
          )}
          <Button variant="ghost" size="icon" onClick={toggleSidebar} title="Toggle menu" className="shrink-0">
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.to.startsWith('/settings') && !canAccessSettings) return null;
          if (item.permission && !hasPermission(item.permission)) return null;
          if (item.featureKey && !features[item.featureKey]) return null;

          const label =
            item.to === '/audit-logs'
              ? canViewAllLogs
                ? 'Activity Logs'
                : 'My Activity'
              : item.label;

          const prefixActive = item.matchPrefix && location.pathname.startsWith('/settings');

          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={label}
              end={item.to === '/settings/whatsapp'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                  sidebarCollapsed && 'justify-center px-2',
                  isActive || prefixActive ? navActiveClass : navIdleClass,
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && label}
            </NavLink>
          );
        })}
      </nav>

      {!sidebarCollapsed && (
        <div className="border-t border-slate-200 p-3 text-xs font-semibold text-slate-600 dark:border-border dark:text-muted-foreground">
          <a href="/help" className="hover:text-amber-700 dark:hover:text-amber-400">Help Center</a>
        </div>
      )}
    </aside>
  );
}
