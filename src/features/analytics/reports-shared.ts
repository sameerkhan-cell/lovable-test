import type { AgentActivityClient, AgentClientActivityReport } from './types';

export const REPORTS_PAGE_SIZE = 15;

export const TICKET_STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'NEW', label: 'New' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'WAITING_FOR_CUSTOMER', label: 'Waiting for customer' },
  { value: 'WAITING_INTERNAL', label: 'Waiting internal' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'REOPENED', label: 'Reopened' },
] as const;

export type ScopeMode = 'all' | 'pick';

export interface ReportListItem {
  id: string;
  agentId: string;
  agentName: string;
  agentEmail: string;
  customerId: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  ticketCount: number;
  totalDurationMs: number | null;
  workStartedAt: string;
  workEndedAt: string | null;
  discussionSummary: string;
  primaryStatus: string;
  tickets: AgentActivityClient['tickets'];
  recentDiscussion: AgentActivityClient['recentDiscussion'];
}

export interface ReportSummaryStats {
  clients: number;
  agents: number;
  totalTickets: number;
  openCases: number;
  resolvedCases: number;
  totalDurationMs: number;
}

export function primaryTicketStatus(client: AgentActivityClient): string {
  const open = client.tickets.find((t) => !['RESOLVED', 'CLOSED'].includes(t.status));
  return open?.status ?? client.tickets[0]?.status ?? 'OPEN';
}

export function flattenReports(data: AgentClientActivityReport): ReportListItem[] {
  const rows: ReportListItem[] = [];
  for (const agent of data.agents) {
    for (const client of agent.clients) {
      rows.push({
        id: `${agent.agentId}-${client.customerId}`,
        agentId: agent.agentId,
        agentName: agent.name,
        agentEmail: agent.email,
        customerId: client.customerId,
        customerName: client.customerName,
        customerPhone: client.phone,
        customerEmail: client.email,
        ticketCount: client.ticketCount,
        totalDurationMs: client.totalDurationMs,
        workStartedAt: client.workStartedAt,
        workEndedAt: client.workEndedAt,
        discussionSummary: client.discussionSummary,
        primaryStatus: primaryTicketStatus(client),
        tickets: client.tickets,
        recentDiscussion: client.recentDiscussion,
      });
    }
  }
  return rows.sort(
    (a, b) => new Date(b.workStartedAt).getTime() - new Date(a.workStartedAt).getTime(),
  );
}

export function filterReportRows(
  rows: ReportListItem[],
  opts: {
    employeeMode: ScopeMode;
    employeeIds: string[];
    customerMode: ScopeMode;
    customerIds: string[];
    status: string;
  },
): ReportListItem[] {
  let result = rows;
  if (opts.employeeMode === 'pick' && opts.employeeIds.length > 0) {
    result = result.filter((r) => opts.employeeIds.includes(r.agentId));
  }
  if (opts.customerMode === 'pick' && opts.customerIds.length > 0) {
    result = result.filter((r) => opts.customerIds.includes(r.customerId));
  }
  if (opts.status !== 'all') {
    result = result.filter((r) => r.tickets.some((t) => t.status === opts.status));
  }
  return result;
}

export function reportSummaryStats(rows: ReportListItem[]): ReportSummaryStats {
  const agentIds = new Set(rows.map((r) => r.agentId));
  let openCases = 0;
  let totalTickets = 0;
  let totalDurationMs = 0;
  for (const row of rows) {
    totalTickets += row.ticketCount;
    totalDurationMs += row.totalDurationMs ?? 0;
    if (!['RESOLVED', 'CLOSED'].includes(row.primaryStatus)) openCases += 1;
  }
  return {
    clients: rows.length,
    agents: agentIds.size,
    totalTickets,
    openCases,
    resolvedCases: rows.length - openCases,
    totalDurationMs,
  };
}

export function parseIdList(value: string | null): string[] {
  if (!value) return [];
  return value.split(',').filter(Boolean);
}

export function statusLabel(value: string): string {
  const opt = TICKET_STATUS_OPTIONS.find((o) => o.value === value);
  return opt?.label ?? value.replace(/_/g, ' ');
}

export function readReportsFilters(params: URLSearchParams) {
  const employeeMode = (params.get('employeeMode') as ScopeMode) || 'all';
  const customerMode = (params.get('customerMode') as ScopeMode) || 'all';
  const pageRaw = parseInt(params.get('page') ?? '1', 10);
  return {
    dateFrom: params.get('dateFrom') ?? '',
    dateTo: params.get('dateTo') ?? '',
    employeeMode,
    employeeIds: parseIdList(params.get('employees')),
    customerMode,
    customerIds: parseIdList(params.get('customers')),
    status: params.get('status') ?? 'all',
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  };
}

export function buildReportsSearchParams(opts: {
  dateFrom: string;
  dateTo: string;
  employeeMode: ScopeMode;
  employeeIds: string[];
  customerMode: ScopeMode;
  customerIds: string[];
  status: string;
  page?: number;
}): string {
  const p = new URLSearchParams();
  if (opts.dateFrom) p.set('dateFrom', opts.dateFrom);
  if (opts.dateTo) p.set('dateTo', opts.dateTo);
  p.set('employeeMode', opts.employeeMode);
  if (opts.employeeIds.length) p.set('employees', opts.employeeIds.join(','));
  p.set('customerMode', opts.customerMode);
  if (opts.customerIds.length) p.set('customers', opts.customerIds.join(','));
  p.set('status', opts.status);
  if (opts.page && opts.page > 1) p.set('page', String(opts.page));
  return p.toString();
}

export function formatReportPeriod(dateFrom: string, dateTo: string): string {
  if (dateFrom && dateTo) return `${dateFrom} to ${dateTo}`;
  if (dateFrom) return `From ${dateFrom}`;
  if (dateTo) return `Until ${dateTo}`;
  return 'All dates';
}
