export interface Customer360 {
  profile: {
    id: string;
    displayName: string;
    email: string | null;
    phone: string | null;
    company?: string | null;
    status: string;
    tags: string[];
    hasPortalAccess?: boolean;
    portalPassword?: string | null;
    passwordGeneratedAt?: string | null;
    createdAt: string;
    updatedAt: string;
  };
  contacts: Array<{
    id: string;
    type: string;
    value: string;
    label: string | null;
    isPrimary: boolean;
  }>;
  notes: Array<{
    id: string;
    content: string;
    authorId: string;
    createdAt: string;
  }>;
  tickets: Array<{
    id: string;
    ticketNumber: string;
    title: string;
    status: string;
    priority: string;
    source: string;
    createdAt: string;
  }>;
  conversations: Array<{
    id: string;
    channel: string;
    status: string;
    ticketId: string;
    ticketNumber: string;
    ticketTitle: string;
    ticketStatus: string;
    lastMessage: {
      content: string;
      direction: string;
      createdAt: string;
    } | null;
    updatedAt: string;
  }>;
  calls: unknown[];
  assets: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    size: number;
    ticketId: string | null;
    messageId: string | null;
    createdAt: string;
  }>;
  activity: Array<{
    id: string;
    type: string;
    title: string;
    description?: string;
    occurredAt: string;
    ticketId?: string;
    conversationId?: string;
  }>;
  stats: {
    ticketCount: number;
    openTicketCount: number;
    conversationCount: number;
    callCount: number;
    assetCount: number;
    noteCount: number;
  };
}

export interface CustomerConversation {
  id: string;
  channel: string;
  status: string;
  ticketId: string;
  ticketNumber: string;
  externalId: string | null;
  updatedAt: string;
}
