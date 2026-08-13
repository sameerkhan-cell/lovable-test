const CUSTOMER_ACCESS_TOKEN_KEY = 'customer_access_token';
const CUSTOMER_PROFILE_KEY = 'customer_profile';

export interface StoredCustomerProfile {
  id: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  organizationId: string;
  organizationSlug: string;
  organizationName: string;
}

export const customerTokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(CUSTOMER_ACCESS_TOKEN_KEY);
  },

  setSession(accessToken: string, profile: StoredCustomerProfile) {
    localStorage.setItem(CUSTOMER_ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(profile));
  },

  getProfile(): StoredCustomerProfile | null {
    const raw = localStorage.getItem(CUSTOMER_PROFILE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredCustomerProfile;
    } catch {
      return null;
    }
  },

  clear() {
    localStorage.removeItem(CUSTOMER_ACCESS_TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_PROFILE_KEY);
  },
};
