import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { SettingsLayout } from '@/components/layout/SettingsLayout';
import { AcceptInvitePage } from '@/features/auth/pages/AcceptInvitePage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { InboxPage } from '@/features/inbox/pages/InboxPage';
import { MessagesPage } from '@/features/messages/pages/MessagesPage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { CustomersPage } from '@/features/customers/pages/CustomersPage';
import { CustomerDetailPage } from '@/features/customers/pages/CustomerDetailPage';
import { DashboardPage } from '@/features/analytics/pages/DashboardPage';
import { ReportsPage } from '@/features/analytics/pages/ReportsPage';
import { AuditLogsPage } from '@/features/audit-logs/pages/AuditLogsPage';
import { KnowledgePage } from '@/features/knowledge/pages/KnowledgePage';
import { AutomationPage } from '@/features/workflows/pages/AutomationPage';
import { TeamsPage } from '@/features/teams/pages/TeamsPage';
import { OrganizationSettingsPage } from '@/features/organizations/pages/OrganizationSettingsPage';
import { WhatsAppSettingsPage } from '@/features/whatsapp/pages/WhatsAppSettingsPage';
import { RolesSettingsPage } from '@/features/settings/pages/RolesSettingsPage';
import { NotificationSettingsPage } from '@/features/settings/pages/NotificationSettingsPage';
import { SlaSettingsPage } from '@/features/settings/pages/SlaSettingsPage';
import { EmailSettingsPage } from '@/features/settings/pages/EmailSettingsPage';
import { WebchatSettingsPage } from '@/features/settings/pages/WebchatSettingsPage';
import { AiSettingsPage } from '@/features/settings/pages/AiSettingsPage';
import { WhatsAppAdminPage } from '@/features/settings/pages/WhatsAppAdminPage';
import { WhatsAppLogsPage } from '@/features/whatsapp/pages/WhatsAppLogsPage';
import { FeaturesSettingsPage } from '@/features/settings/pages/FeaturesSettingsPage';
import { HelpCenterPage } from '@/features/public/pages/HelpCenterPage';
import { CustomerPortalPage } from '@/features/customer-portal/pages/CustomerPortalPage';
import { FeatureRoute } from './FeatureRoute';
import { ChatWidgetPage } from '@/features/public/pages/ChatWidgetPage';
import { ProtectedRoute } from './ProtectedRoute';
import { ProtectedCustomerRoute } from './ProtectedCustomerRoute';
import { PermissionRoute } from './PermissionRoute';
import { tokenStorage } from '@/lib/auth/storage';
import { customerTokenStorage } from '@/lib/auth/customer-storage';

function RootRedirect() {
  const hasEmployeeToken = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
  const hasCustomerToken = Boolean(customerTokenStorage.getAccessToken());

  if (hasCustomerToken) {
    return <Navigate to="/customer/portal" replace />;
  }
  if (hasEmployeeToken) {
    return <Navigate to="/inbox" replace />;
  }
  return <Navigate to="/login" replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public — customer / end-user */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/accept-invite" element={<AcceptInvitePage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/chat" element={<ChatWidgetPage />} />
        <Route path="/customer/login" element={<Navigate to="/login" replace />} />

        <Route element={<ProtectedCustomerRoute />}>
          <Route path="/customer/portal" element={<CustomerPortalPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/inbox" element={<InboxPage />} />
            <Route
              path="/messages"
              element={
                <FeatureRoute feature="messagesPage">
                  <MessagesPage />
                </FeatureRoute>
              }
            />

            <Route element={<PermissionRoute permission="users:read" />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>

            <Route element={<PermissionRoute permission="customers:read" />}>
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/customers/:id" element={<CustomerDetailPage />} />
            </Route>

            <Route element={<PermissionRoute permission="analytics:read" />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            <Route element={<PermissionRoute permission="reports:read" />}>
              <Route path="/audit-logs" element={<AuditLogsPage />} />
            </Route>

            <Route element={<PermissionRoute permission="knowledge:read" />}>
              <Route path="/knowledge" element={<KnowledgePage />} />
            </Route>

            <Route element={<PermissionRoute permission="workflows:read" />}>
              <Route path="/automation" element={<AutomationPage />} />
            </Route>

            <Route element={<SettingsLayout />}>
              <Route element={<PermissionRoute permission="organizations:read" />}>
                <Route path="/settings/organization" element={<OrganizationSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="organizations:update" />}>
                <Route path="/settings/features" element={<FeaturesSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="teams:read" />}>
                <Route path="/settings/teams" element={<TeamsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="roles:read" />}>
                <Route path="/settings/roles" element={<RolesSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="whatsapp:read" />}>
                <Route path="/settings/whatsapp" element={<WhatsAppSettingsPage />} />
                <Route path="/settings/whatsapp-logs" element={<WhatsAppLogsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="whatsapp:configure" />}>
                <Route path="/settings/whatsapp-admin" element={<WhatsAppAdminPage />} />
              </Route>
              <Route element={<PermissionRoute permission="email:configure" />}>
                <Route path="/settings/email" element={<EmailSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="conversations:read" />}>
                <Route path="/settings/webchat" element={<WebchatSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="tickets:read" />}>
                <Route path="/settings/sla" element={<SlaSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="notifications:read" />}>
                <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="ai:configure" />}>
                <Route path="/settings/ai" element={<AiSettingsPage />} />
              </Route>
              <Route path="/settings" element={<Navigate to="/settings/whatsapp" replace />} />
            </Route>
          </Route>
        </Route>

        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
