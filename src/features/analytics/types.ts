export interface AgentActivityMessage {
  at: string;
  direction: string;
  senderType: string;
  preview: string;
  channel: string;
}

export interface AgentActivityTicket {
  ticketId: string;
  ticketNumber: string;
  title: string;
  status: string;
  channel: string;
  startedAt: string;
  endedAt: string | null;
  durationMs: number | null;
  messageCount: number;
}

export interface AgentActivityClient {
  customerId: string;
  customerName: string;
  phone: string | null;
  email: string | null;
  ticketCount: number;
  workStartedAt: string;
  workEndedAt: string | null;
  totalDurationMs: number | null;
  tickets: AgentActivityTicket[];
  recentDiscussion: AgentActivityMessage[];
  discussionSummary: string;
}

export interface AgentActivityRow {
  agentId: string;
  name: string;
  email: string;
  totalClients: number;
  totalTickets: number;
  clients: AgentActivityClient[];
}

export interface AgentClientActivityReport {
  generatedAt: string;
  summary: {
    totalAgents: number;
    totalClients: number;
    totalTickets: number;
  };
  agents: AgentActivityRow[];
}
