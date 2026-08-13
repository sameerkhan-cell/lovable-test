import { useState } from 'react';
import { ChevronDown, ChevronRight, Loader2, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/feedback/states';
import { useAgentActivityReport } from '../hooks';
import type { AgentActivityClient, AgentActivityRow } from '../types';
import { channelLabel, formatDateTime, formatDuration } from '@/lib/utils/format';

function ClientRow({ client }: { client: AgentActivityClient }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b last:border-0">
      <button
        type="button"
        className="flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-muted/40"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? (
          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{client.customerName}</span>
            <Badge variant="secondary">{client.ticketCount} tickets</Badge>
            <Badge variant="secondary">{formatDuration(client.totalDurationMs)}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {client.phone ?? client.email ?? 'No contact'} · Started {formatDateTime(client.workStartedAt)}
            {client.workEndedAt ? ` · Last activity ${formatDateTime(client.workEndedAt)}` : ' · Ongoing'}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{client.discussionSummary}</p>
        </div>
      </button>

      {open && (
        <div className="space-y-4 bg-muted/20 px-4 pb-4 pl-10">
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Tickets</h4>
            <div className="space-y-2">
              {client.tickets.map((ticket) => (
                <div key={ticket.ticketId} className="rounded-lg border bg-card p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">#{ticket.ticketNumber}</span>
                    <span>{ticket.title}</span>
                    <Badge variant="secondary">{ticket.status}</Badge>
                    <Badge variant="secondary">{channelLabel(ticket.channel)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(ticket.startedAt)}
                    {ticket.endedAt ? ` → ${formatDateTime(ticket.endedAt)}` : ' → ongoing'} ·{' '}
                    {formatDuration(ticket.durationMs)} · {ticket.messageCount} messages
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Conversation (kya baat hui)
            </h4>
            <div className="max-h-64 space-y-2 overflow-auto rounded-lg border bg-card p-3">
              {client.recentDiscussion.length === 0 && (
                <p className="text-sm text-muted-foreground">No messages yet.</p>
              )}
              {client.recentDiscussion.map((msg, idx) => (
                <div key={`${msg.at}-${idx}`} className="text-sm">
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(msg.at)} · {channelLabel(msg.channel)} ·{' '}
                    {msg.direction === 'INBOUND' ? 'Customer' : 'Agent'}
                  </span>
                  <p className="mt-0.5">{msg.preview}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AgentSection({ agent }: { agent: AgentActivityRow }) {
  const [open, setOpen] = useState(true);

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 border-b bg-muted/30 px-5 py-4 text-left hover:bg-muted/50"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center gap-3">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <div>
            <p className="font-semibold">{agent.name}</p>
            <p className="text-xs text-muted-foreground">{agent.email}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{agent.totalClients} clients</Badge>
          <Badge variant="secondary">{agent.totalTickets} tickets</Badge>
        </div>
      </button>

      {open && (
        <div>
          {agent.clients.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              Is employee ne abhi koi assigned client handle nahi kiya.
            </p>
          ) : (
            agent.clients.map((client) => <ClientRow key={client.customerId} client={client} />)
          )}
        </div>
      )}
    </Card>
  );
}

export function ReportsPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const { data, isLoading, isError, refetch } = useAgentActivityReport({
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Har employee ne kitne clients handle kiye, kitna time laga, aur kya discussion hui — sab yahan.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="max-w-[180px]"
            title="From date"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="max-w-[180px]"
            title="To date"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Active agents</p>
            <p className="mt-1 text-3xl font-bold">{data.summary.totalAgents}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Clients handled</p>
            <p className="mt-1 text-3xl font-bold">{data.summary.totalClients}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase text-muted-foreground">Total tickets</p>
            <p className="mt-1 text-3xl font-bold">{data.summary.totalTickets}</p>
          </Card>
        </div>

        {data.agents.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 p-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">Abhi koi activity data nahi</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Pehle employees add karein, customers add karein, tickets assign karein aur WhatsApp
              conversations karein — phir yahan report dikhegi.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {data.agents.map((agent) => (
              <AgentSection key={agent.agentId} agent={agent} />
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Report generated: {formatDateTime(data.generatedAt)}
        </p>
      </div>
    </div>
  );
}
