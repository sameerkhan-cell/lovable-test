export interface OrgFeatureFlags {
  clientChat: boolean;
  messagesPage: boolean;
}

export const DEFAULT_FEATURE_FLAGS: OrgFeatureFlags = {
  clientChat: false,
  messagesPage: false,
};
