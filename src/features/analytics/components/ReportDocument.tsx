import { cn } from '@/lib/utils/cn';
import { formatDateTime, formatDuration } from '@/lib/utils/format';
import { pillBase, ticketStatusPill } from '@/features/customers/utils/styles';
import { channelLabel } from '@/lib/utils/format';
import type { ReportListItem } from '../reports-shared';
import { statusLabel } from '../reports-shared';

export const reportDocumentClass =
  'report-document bg-white border border-slate-300 shadow-md print:shadow-none print:border-slate-400';

export const reportTableHeadClass =
  'bg-slate-100 text-left text-[10px] font-bold uppercase tracking-wider text-slate-700 border-b-2 border-slate-800';

export const reportTableCellClass =
  'px-3 py-2.5 align-top text-sm text-slate-800 border-b border-slate-200';

export function ReportMetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export function ReportKpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-center">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] font-medium text-slate-500">{sub}</p>}
    </div>
  );
}

export function ReportStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(pillBase(ticketStatusPill(status)), 'normal-case tracking-normal')}>
      {statusLabel(status)}
    </span>
  );
}

export function ReportDetailSheet({
  item,
  orgName,
}: {
  item: ReportListItem;
  orgName: string;
}) {
  return (
    <div className={cn(reportDocumentClass, 'max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col')}>
      <div className="border-b-4 border-amber-600 bg-slate-50 px-6 py-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{orgName}</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">Case detail report</h2>
        <p className="mt-1 text-sm font-semibold text-slate-600">{item.customerName}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 border border-slate-200 rounded-lg p-4 bg-slate-50/50">
          <ReportMetaItem label="Employee" value={item.agentName} />
          <ReportMetaItem label="Status" value={statusLabel(item.primaryStatus)} />
          <ReportMetaItem label="Tickets" value={String(item.ticketCount)} />
          <ReportMetaItem label="Total duration" value={formatDuration(item.totalDurationMs)} />
          <ReportMetaItem
            label="Period"
            value={`${formatDateTime(item.workStartedAt)}${item.workEndedAt ? ` → ${formatDateTime(item.workEndedAt)}` : ' → ongoing'}`}
          />
          <ReportMetaItem
            label="Contact"
            value={item.customerPhone ?? item.customerEmail ?? '—'}
          />
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Tickets</h3>
          <table className="w-full border-collapse border border-slate-200 text-sm">
            <thead>
              <tr className={reportTableHeadClass}>
                <th className="px-3 py-2">Ticket</th>
                <th className="px-3 py-2">Subject</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Channel</th>
                <th className="px-3 py-2">Duration</th>
              </tr>
            </thead>
            <tbody>
              {item.tickets.map((ticket) => (
                <tr key={ticket.ticketId}>
                  <td className={reportTableCellClass}>#{ticket.ticketNumber}</td>
                  <td className={reportTableCellClass}>{ticket.title}</td>
                  <td className={reportTableCellClass}>
                    <ReportStatusBadge status={ticket.status} />
                  </td>
                  <td className={reportTableCellClass}>{channelLabel(ticket.channel)}</td>
                  <td className={reportTableCellClass}>{formatDuration(ticket.durationMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
            Conversation transcript
          </h3>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            {item.recentDiscussion.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-600">No conversation recorded yet.</p>
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className={reportTableHeadClass}>
                    <th className="px-3 py-2 w-[140px]">Time</th>
                    <th className="px-3 py-2 w-[100px]">Speaker</th>
                    <th className="px-3 py-2">Message</th>
                  </tr>
                </thead>
                <tbody>
                  {item.recentDiscussion.map((msg, idx) => (
                    <tr key={`${msg.at}-${idx}`}>
                      <td className={cn(reportTableCellClass, 'text-xs text-slate-500')}>
                        {formatDateTime(msg.at)}
                      </td>
                      <td className={reportTableCellClass}>
                        {msg.direction === 'INBOUND' ? 'Customer' : 'Agent'}
                      </td>
                      <td className={reportTableCellClass}>{msg.preview}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-amber-50/50 px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Summary</p>
          <p className="text-sm text-slate-800 leading-relaxed">{item.discussionSummary}</p>
        </div>
      </div>
    </div>
  );
}
