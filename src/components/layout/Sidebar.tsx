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
  { to: '/knowledge', label: 'Knowledge', icon: BookOpen, permission: 'knowledge:read' },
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
  const workspaceLabel = isAdmin ? 'Admin' : isAgent ? 'Agent' : 'User';

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-border bg-card transition-all',
        sidebarCollapsed ? 'w-14' : 'w-56',
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-2 py-4">
        {!sidebarCollapsed && (
          <div className="px-2">
            <div className="text-lg font-bold tracking-tight text-primary">Ticket System</div>
            <p className="text-xs text-muted-foreground">{workspaceLabel}</p>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={toggleSidebar} title="Toggle menu">
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-2">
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
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  sidebarCollapsed && 'justify-center px-2',
                  isActive
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && item.label}
            </NavLink>
          );
        })}
      </nav>
      {!sidebarCollapsed && features.webChatWidgets && (
        <div className="border-t border-border p-3 text-xs text-muted-foreground">
          <a href="/help" className="hover:text-primary">Help Center</a>
          {' · '}
          <a href="/chat" className="hover:text-primary">Live Chat</a>
        </div>
      )}
    </aside>
  );
}
