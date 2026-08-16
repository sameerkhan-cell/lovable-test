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

export interface DashboardTicketStats {
  created: number;
  resolved: number;
  closed: number;
  reopened: number;
  slaBreaches: number;
}

export interface DashboardTickets {
  tickets: DashboardTicketStats;
  averages: {
    resolutionTimeMs: number | null;
    firstResponseTimeMs: number | null;
  };
}

export interface DashboardAgent {
  agentId: string;
  email: string;
  name: string;
  ticketsHandled: number;
  ticketsOpen: number;
  ticketsResolved: number;
  avgResolutionTimeMs: number | null;
  avgFirstResponseTimeMs: number | null;
}

export interface DashboardTeam {
  teamId: string;
  name: string;
  agentCount: number;
  queueSize: number;
  waitingTickets: number;
  avgWaitTimeMs: number | null;
}

export interface DashboardData {
  tickets: DashboardTickets;
  agents: DashboardAgent[];
  teams: DashboardTeam[];
}

export interface ReportFilterEmployee {
  id: string;
  name: string;
  email: string;
}

export interface ReportFilterCustomer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

export interface ReportFilters {
  employees: ReportFilterEmployee[];
  customers: ReportFilterCustomer[];
}
