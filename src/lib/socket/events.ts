export const SOCKET_EVENTS = {
  TICKET_NEW: 'ticket:new',
  TICKET_UPDATED: 'ticket:updated',
  TICKET_ASSIGNED: 'ticket:assigned',
  TICKET_STATUS_CHANGED: 'ticket:status_changed',
  MESSAGE_NEW: 'message:new',
  MESSAGE_UPDATED: 'message:updated',
  CONVERSATION_NEW: 'conversation:new',
  NOTIFICATION_NEW: 'notification:new',
  SLA_WARNING: 'sla:warning',
  SLA_BREACH: 'sla:breach',
  SLA_ESCALATED: 'sla:escalated',
  TICKET_COMMENT_ADDED: 'ticket:comment_added',
} as const;

export type SocketEventName = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

export const SocketRooms = {
  organization: (id: string) => `organization:${id}`,
  team: (id: string) => `team:${id}`,
  user: (id: string) => `user:${id}`,
  ticket: (id: string) => `ticket:${id}`,
  conversation: (id: string) => `conversation:${id}`,
} as const;
