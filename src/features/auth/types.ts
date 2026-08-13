export interface AuthUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  organizationId: string;
  roles: string[];
  permissions: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  user: AuthUser;
}

export interface LoginInput {
  identifier: string;
  password: string;
  organizationSlug: string;
}

export type UnifiedLoginResponse =
  | ({ accountType: 'employee' } & AuthResponse)
  | {
      accountType: 'customer';
      accessToken: string;
      customer: {
        id: string;
        displayName: string;
        email: string | null;
        phone: string | null;
        organizationId: string;
        organizationSlug: string;
        organizationName: string;
      };
    };
