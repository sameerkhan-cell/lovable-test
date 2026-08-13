import { NavLink, Outlet } from 'react-router-dom';
import {
  Bell,
  Bot,
  Building2,
  Mail,
  MessageCircle,
  Shield,
  SlidersHorizontal,
  Timer,
  Users,
  MessagesSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { usePermissions } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';

const settingsNav = [
  { to: '/settings/organization', label: 'Organization', icon: Building2, permission: 'organizations:read' },
  { to: '/settings/features', label: 'Features', icon: SlidersHorizontal, permission: 'organizations:update' },
  { to: '/settings/teams', label: 'Teams', icon: Users, permission: 'teams:read' },
  { to: '/settings/roles', label: 'Roles', icon: Shield, permission: 'roles:read' },
  { to: '/settings/whatsapp', label: 'My WhatsApp', icon: MessageCircle, permission: 'whatsapp:read' },
  { to: '/settings/whatsapp-logs', label: 'WhatsApp Logs', icon: MessageCircle, permission: 'whatsapp:read' },
  { to: '/settings/whatsapp-admin', label: 'WhatsApp Admin', icon: MessageCircle, permission: 'whatsapp:configure' },
  { to: '/settings/email', label: 'Email', icon: Mail, permission: 'email:configure' },
  { to: '/settings/webchat', label: 'Web Chat', icon: MessagesSquare, permission: 'conversations:read', featureKey: 'webChatWidgets' as const },
  { to: '/settings/sla', label: 'SLA', icon: Timer, permission: 'tickets:read', featureKey: 'slaPolicies' as const },
  { to: '/settings/notifications', label: 'Notifications', icon: Bell, permission: 'notifications:read' },
  { to: '/settings/ai', label: 'AI', icon: Bot, permission: 'ai:configure', featureKey: 'aiAssistant' as const },
];

export function SettingsLayout() {
  const { hasPermission } = usePermissions();
  const features = useFeatureFlags();

  return (
    <div className="flex h-full min-h-0">
      <aside className="w-52 shrink-0 border-r border-border bg-card p-4">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Settings</h2>
        <nav className="space-y-1">
          {settingsNav.map((item) => {
            if (item.permission && !hasPermission(item.permission)) return null;
            if (item.featureKey && !features[item.featureKey]) return null;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
                    isActive ? 'bg-accent font-medium text-primary' : 'text-muted-foreground hover:bg-muted',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
