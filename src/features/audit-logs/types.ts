export interface AuditLog {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  summary: string;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  actor: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
}

export interface ListAuditLogsParams {
  page?: number;
  limit?: number;
  action?: string;
  actorUserId?: string;
  resourceType?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  USER_CREATED: 'Employee created',
  USER_UPDATED: 'Employee updated',
  USER_DEACTIVATED: 'Employee deactivated',
  USER_LOGIN: 'Login',
  ROLE_CREATED: 'Role created',
  ROLE_UPDATED: 'Role updated',
  ROLE_DELETED: 'Role deleted',
  INVITE_SENT: 'Invite sent',
  INVITE_REVOKED: 'Invite revoked',
  CUSTOMER_CREATED: 'Customer created',
  CUSTOMER_UPDATED: 'Customer updated',
  CUSTOMER_DEACTIVATED: 'Customer deactivated',
  TICKET_CREATED: 'Ticket created',
  TICKET_ASSIGNED: 'Ticket assigned',
  WHATSAPP_CONNECTED: 'WhatsApp connected',
  WHATSAPP_DISCONNECTED: 'WhatsApp disconnected',
  WHATSAPP_MESSAGE_SENT: 'WhatsApp message sent',
};
