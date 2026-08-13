export interface WhatsAppInstance {
  id: string;
  instanceName: string;
  userId: string | null;
  status: string;
  phoneNumber: string | null;
  defaultTeamId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WhatsAppConnectResult {
  instance: WhatsAppInstance;
  qrCode: string | null;
  qrToken: string | null;
  pairingCode: string | null;
}

export interface WhatsAppMessageLog {
  id: string;
  direction: string;
  senderType: string;
  content: string;
  contentType: string;
  externalId: string | null;
  createdAt: string;
  conversationId: string;
  customer: {
    id: string;
    displayName: string;
    phone: string | null;
  };
  ticket: {
    id: string;
    ticketNumber: string;
    title: string;
  };
}

export interface ListWhatsAppMessageLogsParams {
  page?: number;
  limit?: number;
  direction?: 'INBOUND' | 'OUTBOUND';
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}
