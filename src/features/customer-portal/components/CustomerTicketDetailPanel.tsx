import type { ReactNode } from 'react';
import {
  FileText,
  Headphones,
  PanelRightClose,
  UserCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, PanelLoading } from '@/components/feedback/states';
import { cn } from '@/lib/utils/cn';
import type { CustomerPortalTicket } from '../api';
import { PortalTimelineCard } from './PortalTimelineCard';
import {
  formatPortalStatus,
  portalPriorityClass,
  portalStatusClass,
} from '../portal-theme';

export function CustomerTicketDetailPanel({
  ticket,
  isLoading,
  ticketId,
  company,
  collapsed,
  onToggleCollapse,
}: {
  ticket: CustomerPortalTicket | null;
  isLoading?: boolean;
  ticketId: string | null;
  company?: string | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  if (collapsed) {
    return (
      <div className="flex w-10 shrink-0 flex-col items-center border-l border-border bg-card py-2">
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} title="Show ticket details">
          <FileText className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  if (!ticketId) {
    return (
      <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card/95">
        <PanelHeader onToggleCollapse={onToggleCollapse} />
        <div className="flex flex-1 items-center justify-center p-4">
          <EmptyState
            icon={FileText}
            title="Ticket details"
            description="Select a ticket to see status, priority, and assignment info."
          />
        </div>
      </aside>
    );
  }

  if (isLoading || !ticket) {
    return (
      <aside className="w-80 shrink-0 border-l border-border bg-card/95">
        <PanelLoading label="Loading details…" />
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card/95">
      <PanelHeader onToggleCollapse={onToggleCollapse} />

      <ScrollArea className="flex-1">
        <div className="space-y-4 p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Ticket
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-amber-700 dark:text-amber-400">
              #{ticket.ticketNumber}
            </p>
            <h3 className="mt-2 text-base font-bold text-foreground leading-snug">{ticket.title}</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={cn(
                'rounded-md border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
                portalStatusClass(ticket.status),
              )}
            >
              {formatPortalStatus(ticket.status)}
            </span>
            <span
              className={cn(
                'rounded-md border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide',
                portalPriorityClass(ticket.priority),
              )}
            >
              {ticket.priority}
            </span>
          </div>

          {ticket.description && (
            <DetailBlock icon={FileText} label="Description">
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </DetailBlock>
          )}

          {ticket.assignee && (
            <DetailBlock icon={Headphones} label="Assigned agent">
              <p className="text-sm font-semibold text-foreground">{ticket.assignee.name}</p>
              {ticket.assignee.email && (
                <p className="text-xs text-muted-foreground">{ticket.assignee.email}</p>
              )}
            </DetailBlock>
          )}

          {ticket.createdBy && (
            <DetailBlock icon={UserCircle} label="Opened by">
              <p className="text-sm font-semibold text-foreground">{ticket.createdBy.name}</p>
            </DetailBlock>
          )}

          <PortalTimelineCard
            company={company}
            createdAt={ticket.createdAt}
            updatedAt={ticket.updatedAt}
            align="left"
          />
        </div>
      </ScrollArea>
    </aside>
  );
}

function PanelHeader({ onToggleCollapse }: { onToggleCollapse?: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
      <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
        Ticket details
      </span>
      {onToggleCollapse && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={onToggleCollapse}
          title="Hide panel"
        >
          <PanelRightClose className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function DetailBlock({
  icon: Icon,
  label,
  children,
  centered,
}: {
  icon: typeof FileText;
  label: string;
  children: ReactNode;
  centered?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-background/50 p-3">
      <div
        className={cn(
          'flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2',
          centered && 'justify-center',
        )}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      {children}
    </div>
  );
}
