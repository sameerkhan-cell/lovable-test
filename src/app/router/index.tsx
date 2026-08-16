import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuthUser } from '@/features/auth/hooks';
import { useFeatureFlags } from '@/lib/features/FeatureFlagsProvider';
import { AppShell } from '@/components/layout/AppShell';
import { SettingsLayout } from '@/components/layout/SettingsLayout';
import { AcceptInvitePage } from '@/features/auth/pages/AcceptInvitePage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { InboxPage } from '@/features/inbox/pages/InboxPage';
import { MessagesPage } from '@/features/messages/pages/MessagesPage';
import { ProfilePage } from '@/features/profile/pages/ProfilePage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { CustomersPage } from '@/features/customers/pages/CustomersPage';
import { CustomerDetailPage } from '@/features/customers/pages/CustomerDetailPage';
import { DashboardPage } from '@/features/analytics/pages/DashboardPage';
import { ReportsPage } from '@/features/analytics/pages/ReportsPage';
import { ReportsResultsPage } from '@/features/analytics/pages/ReportsResultsPage';
import { AuditLogsPage } from '@/features/audit-logs/pages/AuditLogsPage';
import { AutomationPage } from '@/features/workflows/pages/AutomationPage';
import { WorkspacesPage } from '@/features/workspaces/pages/WorkspacesPage';
import { TeamsPage } from '@/features/teams/pages/TeamsPage';
import { WhatsAppSettingsPage } from '@/features/whatsapp/pages/WhatsAppSettingsPage';
import { RolesSettingsPage } from '@/features/settings/pages/RolesSettingsPage';
import { NotificationSettingsPage } from '@/features/settings/pages/NotificationSettingsPage';
import { EmailSettingsPage } from '@/features/settings/pages/EmailSettingsPage';
import { WhatsAppAdminPage } from '@/features/settings/pages/WhatsAppAdminPage';
import { WhatsAppLogsPage } from '@/features/whatsapp/pages/WhatsAppLogsPage';
import { FeaturesSettingsPage } from '@/features/settings/pages/FeaturesSettingsPage';
import { HelpCenterPage } from '@/features/public/pages/HelpCenterPage';
import { CustomerPortalPage } from '@/features/customer-portal/pages/CustomerPortalPage';
import { FeatureRoute } from './FeatureRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { ProtectedCustomerRoute } from './ProtectedCustomerRoute';
import { CustomerGuestRoute } from './CustomerGuestRoute';
import { PermissionRoute } from './PermissionRoute';
import { EmployeeRouteGuard } from './EmployeeRouteGuard';
import { SettingsIndexRedirect } from './SettingsIndexRedirect';
import { tokenStorage } from '@/lib/auth/storage';
import { customerTokenStorage } from '@/lib/auth/customer-storage';

import { getDefaultEmployeePath } from './route-access';

function EmployeeHomeRedirect() {
  const { data: user, isLoading } = useAuthUser();
  const features = useFeatureFlags();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultEmployeePath(user, features)} replace />;
}

function RootRedirect() {
  const hasEmployeeToken = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
  const hasCustomerToken = Boolean(customerTokenStorage.getAccessToken());

  if (hasCustomerToken) {
    return <Navigate to="/customer/portal" replace />;
  }
  if (hasEmployeeToken) {
    return <EmployeeHomeRedirect />;
  }
  return <Navigate to="/login" replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/customer/login" element={<Navigate to="/login" replace />} />

        <Route element={<CustomerGuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/accept-invite" element={<AcceptInvitePage />} />
        </Route>

        <Route element={<ProtectedCustomerRoute />}>
          <Route path="/customer/portal" element={<CustomerPortalPage />} />
          <Route path="/customer/*" element={<Navigate to="/customer/portal" replace />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<EmployeeRouteGuard />}>
          <Route element={<AppShell />}>
            <Route element={<PermissionRoute permission="tickets:read" />}>
              <Route path="/inbox" element={<InboxPage />} />
            </Route>
            <Route path="/profile" element={<ProfilePage />} />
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
              <Route path="/reports/results" element={<ReportsResultsPage />} />
            </Route>

            <Route path="/audit-logs" element={<AuditLogsPage />} />

            <Route element={<PermissionRoute permission="workflows:read" />}>
              <Route path="/automation" element={<AutomationPage />} />
            </Route>

            <Route element={<SettingsLayout />}>
              <Route path="/settings/organization" element={<Navigate to="/settings/whatsapp" replace />} />
              <Route element={<PermissionRoute permission="organizations:update" />}>
                <Route path="/settings/features" element={<FeaturesSettingsPage />} />
              </Route>
              <Route element={<PermissionRoute permission="workspaces:read" />}>
                <Route path="/settings/workspaces" element={<WorkspacesPage />} />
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
              <Route element={<PermissionRoute permission="notifications:read" />}>
                <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
              </Route>
              <Route path="/settings" element={<SettingsIndexRedirect />} />
            </Route>
          </Route>
          </Route>
        </Route>

        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
