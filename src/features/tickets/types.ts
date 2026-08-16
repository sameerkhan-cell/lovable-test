export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  source: string;
  category: string | null;
  customerId: string;
  assignedUserId: string | null;
  assignedTeamId: string | null;
  createdBy?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl?: string | null;
  } | null;
  assignee?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl?: string | null;
  } | null;
  participants?: Array<{
    userId: string;
    role: string;
    joinedAt?: string;
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      avatarUrl?: string | null;
    };
  }>;
  resolvedAt: string | null;
  closedAt: string | null;
  slaDueAt: string | null;
  firstResponseDueAt: string | null;
  firstRespondedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketDetail extends Ticket {
  customer: {
    id: string;
    displayName: string;
    email: string | null;
    phone: string | null;
  };
  assignee?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  } | null;
  createdBy?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  } | null;
  team?: { id: string; name: string } | null;
  participants?: Array<{
    userId: string;
    role: string;
    joinedAt: string;
    user: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      avatarUrl: string | null;
    };
  }>;
}

export interface TicketTimelineItem {
  id: string;
  eventType: string;
  actor: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  } | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface TicketComment {
  id: string;
  type: string;
  content: string;
  author: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  createdAt: string;
}

export interface ListTicketsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  assignedUserId?: string;
  assignedTeamId?: string;
  workspaceId?: string;
}

export type InboxFilter =
  | 'my'
  | 'team'
  | 'unassigned'
  | 'open'
  | 'pending'
  | 'resolved';

const INBOX_FILTERS: InboxFilter[] = ['team', 'my', 'unassigned', 'open', 'pending', 'resolved'];

export function parseInboxFilter(value: string | null): InboxFilter {
  if (value && INBOX_FILTERS.includes(value as InboxFilter)) {
    return value as InboxFilter;
  }
  return 'team';
}
