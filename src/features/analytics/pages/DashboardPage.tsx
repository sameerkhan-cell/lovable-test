import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Loader2,
  RotateCcw,
  Ticket,
  Timer,
  TrendingUp,
  Users,
  UserCog,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { cn } from '@/lib/utils/cn';
import { formatDuration } from '@/lib/utils/format';
import { useAnalyticsDashboard } from '../hooks';
import type { DashboardAgent, DashboardTeam } from '../types';
import {
  dashboardCardClass,
  dashboardHeaderClass,
  dashboardMuted,
  dashboardPageBg,
  dashboardSectionTitle,
  dashboardStatLabel,
  dashboardStatValue,
} from '../utils/styles';

const TICKET_STAT_CONFIG: Array<{
  key: keyof import('../types').DashboardTicketStats;
  label: string;
  icon: typeof Ticket;
  accent: string;
}> = [
  {
    key: 'created',
    label: 'Total tickets',
    icon: Ticket,
    accent: 'border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10',
  },
  {
    key: 'resolved',
    label: 'Resolved',
    icon: CheckCircle2,
    accent: 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10',
  },
  {
    key: 'closed',
    label: 'Closed',
    icon: CheckCircle2,
    accent: 'border-slate-200 bg-slate-50 dark:border-border dark:bg-muted/30',
  },
  {
    key: 'reopened',
    label: 'Reopened',
    icon: RotateCcw,
    accent: 'border-orange-200 bg-orange-50 dark:border-orange-500/30 dark:bg-orange-500/10',
  },
  {
    key: 'slaBreaches',
    label: 'SLA breaches',
    icon: AlertTriangle,
    accent: 'border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10',
  },
];

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  sub,
}: {
  label: string;
  value: string | number;
  icon: typeof Ticket;
  accent: string;
  sub?: string;
}) {
  return (
    <div className={cn(dashboardCardClass, 'p-4', accent)}>
      <div className="flex items-start justify-between gap-2">
        <p className={dashboardStatLabel}>{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-slate-500 dark:text-muted-foreground" />
      </div>
      <p className={cn(dashboardStatValue, 'mt-2')}>{value}</p>
      {sub && <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-muted-foreground">{sub}</p>}
    </div>
  );
}

function TicketBreakdownBar({
  stats,
}: {
  stats: import('../types').DashboardTicketStats;
}) {
  const total = Math.max(stats.created, 1);
  const segments = [
    { label: 'Resolved', value: stats.resolved, color: 'bg-emerald-500' },
    { label: 'Closed', value: stats.closed, color: 'bg-slate-400' },
    { label: 'Reopened', value: stats.reopened, color: 'bg-orange-400' },
  ];

  return (
    <div className={cn(dashboardCardClass, 'p-5')}>
      <h2 className={dashboardSectionTitle}>Ticket breakdown</h2>
      <p className="mt-1 text-xs font-medium text-slate-600 dark:text-muted-foreground">
        Share of {stats.created} total tickets
      </p>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-muted">
        {segments.map((seg) => {
          const width = (seg.value / total) * 100;
          if (width <= 0) return null;
          return (
            <div
              key={seg.label}
              className={cn(seg.color, 'transition-all')}
              style={{ width: `${width}%` }}
              title={`${seg.label}: ${seg.value}`}
            />
          );
        })}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-sm">
            <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', seg.color)} />
            <span className="font-semibold text-slate-800 dark:text-foreground">{seg.label}</span>
            <span className="font-bold tabular-nums text-slate-900 dark:text-foreground">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamCard({ team }: { team: DashboardTeam }) {
  return (
    <div className={cn(dashboardCardClass, 'p-4 transition-colors hover:border-amber-400/60 hover:shadow-md')}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold text-slate-900 dark:text-foreground">{team.name}</h3>
        <Badge variant={team.queueSize > 0 ? 'warning' : 'success'}>
          {team.queueSize} in queue
        </Badge>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-border dark:bg-muted/20">
          <p className="text-[10px] font-bold uppercase text-slate-500">Agents</p>
          <p className="text-lg font-bold text-slate-900 dark:text-foreground">{team.agentCount}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-border dark:bg-muted/20">
          <p className="text-[10px] font-bold uppercase text-slate-500">Waiting</p>
          <p className="text-lg font-bold text-amber-700 dark:text-amber-400">{team.waitingTickets}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-border dark:bg-muted/20">
          <p className="text-[10px] font-bold uppercase text-slate-500">Avg wait</p>
          <p className="text-sm font-bold text-slate-900 dark:text-foreground">
            {formatDuration(team.avgWaitTimeMs)}
          </p>
        </div>
      </div>
    </div>
  );
}

function AgentRow({ agent, maxHandled }: { agent: DashboardAgent; maxHandled: number }) {
  const pct = maxHandled > 0 ? Math.round((agent.ticketsHandled / maxHandled) * 100) : 0;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-border dark:bg-muted/20">
      <Avatar name={agent.name} className="h-10 w-10 shrink-0 border-2 border-amber-300/70 !bg-amber-100 !text-amber-900 font-bold dark:!bg-amber-950/50 dark:!text-amber-200 dark:border-amber-500/40" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-slate-900 dark:text-foreground">{agent.name}</p>
          {agent.ticketsOpen > 0 && (
            <Badge variant="warning">{agent.ticketsOpen} open</Badge>
          )}
        </div>
        <p className="text-xs font-medium text-slate-600 dark:text-muted-foreground">{agent.email}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-muted">
          <div
            className="h-full rounded-full bg-amber-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-slate-600 dark:text-muted-foreground">
          <span>{agent.ticketsHandled} handled</span>
          <span>{agent.ticketsResolved} resolved</span>
          <span>Response {formatDuration(agent.avgFirstResponseTimeMs)}</span>
          <span>Resolution {formatDuration(agent.avgResolutionTimeMs)}</span>
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } = useAnalyticsDashboard();

  if (isLoading) {
    return (
      <div className={cn('flex h-full items-center justify-center', dashboardPageBg)}>
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const ticketStats = data.tickets.tickets;
  const averages = data.tickets.averages;
  const agents = data.agents;
  const teams = data.teams;

  const activeTickets = agents.reduce((sum, a) => sum + a.ticketsOpen, 0);
  const maxHandled = Math.max(...agents.map((a) => a.ticketsHandled), 1);
  const sortedAgents = [...agents].sort((a, b) => b.ticketsHandled - a.ticketsHandled);

  return (
    <div className={cn('flex h-full min-h-0 flex-col', dashboardPageBg)}>
      <div className={dashboardHeaderClass}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
              <LayoutDashboard className="h-5 w-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground">Dashboard</h1>
              <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
                {agents.length} agents · {teams.length} teams · {ticketStats.created} tickets
                {isFetching && ' · updating…'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/inbox"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 shadow-sm hover:border-amber-400 hover:text-amber-900 dark:border-border dark:bg-card dark:text-foreground"
            >
              <Ticket className="h-4 w-4" />
              Inbox
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-sm font-bold text-white shadow-sm hover:bg-amber-700"
            >
              <TrendingUp className="h-4 w-4" />
              Reports
            </Link>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
          {/* Summary strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active tickets"
              value={activeTickets}
              icon={Ticket}
              accent="border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
              sub="Open across agents"
            />
            <StatCard
              label="Avg first response"
              value={formatDuration(averages.firstResponseTimeMs)}
              icon={Timer}
              accent="border-sky-200 bg-sky-50 dark:border-sky-500/30 dark:bg-sky-500/10"
            />
            <StatCard
              label="Avg resolution"
              value={formatDuration(averages.resolutionTimeMs)}
              icon={Clock}
              accent="border-violet-200 bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/10"
            />
            <StatCard
              label="SLA breaches"
              value={ticketStats.slaBreaches}
              icon={AlertTriangle}
              accent={
                ticketStats.slaBreaches > 0
                  ? 'border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10'
                  : 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              }
              sub={ticketStats.slaBreaches > 0 ? 'Needs attention' : 'All good'}
            />
          </div>

          {/* Ticket stat cards */}
          <div>
            <h2 className={cn(dashboardSectionTitle, 'mb-3')}>Ticket overview</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TICKET_STAT_CONFIG.map((cfg) => (
                <StatCard
                  key={cfg.key}
                  label={cfg.label}
                  value={ticketStats[cfg.key]}
                  icon={cfg.icon}
                  accent={cfg.accent}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <TicketBreakdownBar stats={ticketStats} />

            <div className={cn(dashboardCardClass, 'p-5')}>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <h2 className={dashboardSectionTitle}>Teams</h2>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-muted-foreground">
                Queue size and wait times by team
              </p>
              {teams.length === 0 ? (
                <p className={cn(dashboardMuted, 'mt-6 text-center py-8')}>No teams configured yet</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {teams.map((team) => <TeamCard key={team.teamId} team={team} />)}
                </div>
              )}
            </div>
          </div>

          {/* Agent performance */}
          <div className={cn(dashboardCardClass, 'p-5')}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserCog className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                <h2 className={dashboardSectionTitle}>Agent performance</h2>
              </div>
              <Link
                to="/users"
                className="text-xs font-bold text-amber-800 hover:underline dark:text-amber-400"
              >
                Manage employees →
              </Link>
            </div>
            <p className={cn(dashboardMuted, 'mt-1 text-xs')}>
              Ranked by tickets handled — response and resolution averages per agent
            </p>

            {sortedAgents.length === 0 ? (
              <p className={cn(dashboardMuted, 'mt-6 text-center py-10')}>No agent activity yet</p>
            ) : (
              <div className="mt-4 space-y-3">
                {sortedAgents.map((agent) => (
                  <AgentRow key={agent.agentId} agent={agent} maxHandled={maxHandled} />
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
