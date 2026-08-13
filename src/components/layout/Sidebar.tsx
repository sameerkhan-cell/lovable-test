import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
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
  Sparkles,
  LifeBuoy,
} from 'lucide-react';
import { usePermissions } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { useLayoutPreferences } from '@/lib/layout/LayoutPreferencesProvider';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

type NavItem = {
  to: string;
  label: string;
  icon: typeof Inbox;
  permission?: string;
  featureKey?: keyof ReturnType<typeof useFeatureFlags>;
};

const navItems: NavItem[] = [
  { to: '/inbox', label: 'Inbox', icon: Inbox, permission: 'tickets:read' },
  { to: '/messages', label: 'Messages', icon: MessageSquare, permission: 'conversations:read', featureKey: 'messagesPage' },
  { to: '/customers', label: 'Customers', icon: Users, permission: 'customers:read' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'analytics:read' },
  { to: '/users', label: 'Employees', icon: UserCog, permission: 'users:read' },
  { to: '/reports', label: 'Reports', icon: BarChart3, permission: 'analytics:read' },
  { to: '/audit-logs', label: 'Activity Logs', icon: ScrollText, permission: 'reports:read' },
  { to: '/knowledge', label: 'Knowledge Base', icon: BookOpen, permission: 'knowledge:read' },
  { to: '/automation', label: 'Automation', icon: Workflow, permission: 'workflows:read' },
  { to: '/settings/whatsapp', label: 'Settings', icon: Settings },
];

const SETTINGS_PERMISSIONS = [
  'organizations:read',
  'organizations:update',
  'teams:read',
  'roles:read',
  'whatsapp:read',
  'email:configure',
  'conversations:read',
  'tickets:read',
  'notifications:read',
  'ai:configure',
] as const;

export function Sidebar() {
  const { hasPermission, isAdmin, isAgent } = usePermissions();
  const features = useFeatureFlags();
  const { sidebarCollapsed, toggleSidebar } = useLayoutPreferences();

  const canAccessSettings = SETTINGS_PERMISSIONS.some((code) => hasPermission(code));
  const workspaceLabel = isAdmin ? 'Admin Console' : isAgent ? 'Agent Portal' : 'User Portal';

  return (
    <aside
      className={cn(
        'relative flex shrink-0 flex-col border-r border-border bg-card dark:bg-slate-950 dark:border-slate-800/80 transition-all duration-300 z-20',
        sidebarCollapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-border dark:border-slate-800/80 px-3">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 px-1 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white dark:text-slate-950 font-bold shadow-md shadow-emerald-950/20">
              <Sparkles className="h-5 w-5 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-foreground dark:text-white flex items-center gap-1.5">
                Ticket Desk
              </div>
              <p className="truncate text-[10px] font-semibold text-emerald-600 dark:text-emerald-400/90 tracking-wide uppercase">
                {workspaceLabel}
              </p>
            </div>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white dark:text-slate-950 font-bold">
            <Sparkles className="h-5 w-5 fill-current" />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          title="Toggle Sidebar"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 p-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.to.startsWith('/settings') && !canAccessSettings) return null;
          if (item.permission && !hasPermission(item.permission)) return null;
          if (item.featureKey && !features[item.featureKey]) return null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-all duration-150 group',
                  sidebarCollapsed && 'justify-center px-2',
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-500/20 shadow-xs'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground dark:text-slate-400 dark:hover:bg-slate-900/90 dark:hover:text-slate-100',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500 dark:bg-emerald-400 shadow-sm" />
                  )}
                  <Icon className={cn('h-4 w-4 shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground group-hover:text-foreground')} />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Support section */}
      {!sidebarCollapsed && (
        <div className="border-t border-border dark:border-slate-800/80 p-3 text-[11px] text-muted-foreground bg-muted/30 dark:bg-slate-950/40">
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <a href="/help" className="hover:text-emerald-600 dark:hover:text-emerald-300 transition">Help Center</a>
            <span className="opacity-40">•</span>
            <a href="/chat" className="hover:text-emerald-600 dark:hover:text-emerald-300 transition">Live Chat</a>
          </div>
        </div>
      )}
    </aside>
  );
}
