export interface OrgFeatureFlags {
  clientChat: boolean;
  messagesPage: boolean;
  aiAssistant: boolean;
  slaPolicies: boolean;
  webChatWidgets: boolean;
}

export const DEFAULT_FEATURE_FLAGS: OrgFeatureFlags = {
  clientChat: false,
  messagesPage: false,
  aiAssistant: false,
  slaPolicies: false,
  webChatWidgets: false,
};
