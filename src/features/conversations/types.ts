export interface Message {
  id: string;
  conversationId: string;
  direction: 'INBOUND' | 'OUTBOUND';
  senderType: string;
  senderId: string | null;
  content: string;
  contentType: string;
  visibility?: 'CUSTOMER' | 'INTERNAL';
  externalId: string | null;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface SendMessageInput {
  conversationId: string;
  text: string;
  visibility?: 'CUSTOMER' | 'INTERNAL';
}
