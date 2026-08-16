import {
  reportDocumentClass,
  reportTableCellClass,
  reportTableHeadClass,
  ReportMetaItem,
  ReportStatusBadge,
} from '@/features/analytics/components/ReportDocument';
import { cn } from '@/lib/utils/cn';
import { formatDateTime } from '@/lib/utils/format';
import type { Customer360 } from '../types';

interface CustomerReportDocumentProps {
  orgName: string;
  profile: Customer360['profile'];
  tickets: Customer360['tickets'];
  activity: Customer360['activity'];
  stats: Customer360['stats'];
  generatedAt: string;
}

export function CustomerReportDocument({
  orgName,
  profile,
  tickets,
  activity,
  stats,
  generatedAt,
}: CustomerReportDocumentProps) {
  return (
    <div className={cn(reportDocumentClass, 'w-full')}>
      <div className="border-b-4 border-amber-600 bg-gradient-to-r from-slate-50 to-white px-8 py-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{orgName}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Customer report</h1>
            <p className="mt-1 text-sm font-semibold text-slate-700">{profile.displayName}</p>
          </div>
          <div className="text-right text-xs font-semibold text-slate-600">
            <p>Generated {formatDateTime(generatedAt)}</p>
            <p className="mt-1">Status: {profile.status}</p>
          </div>
        </div>
      </div>

      <div className="px-8 py-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg p-4 bg-slate-50/60">
          <ReportMetaItem label="Email" value={profile.email ?? '—'} />
          <ReportMetaItem label="Phone" value={profile.phone ?? '—'} />
          <ReportMetaItem label="Company" value={profile.company ?? '—'} />
          <ReportMetaItem label="Tickets" value={`${stats.ticketCount} (${stats.openTicketCount} open)`} />
        </div>

        <section>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-2 mb-3">
            Tickets
          </h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-slate-600">No tickets recorded for this customer.</p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>#</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Title</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Status</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Priority</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Created</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket, index) => (
                  <tr key={ticket.id}>
                    <td className={cn(reportTableCellClass, 'font-mono font-bold')}>
                      {index + 1}. #{ticket.ticketNumber}
                    </td>
                    <td className={reportTableCellClass}>{ticket.title}</td>
                    <td className={reportTableCellClass}>
                      <ReportStatusBadge status={ticket.status} />
                    </td>
                    <td className={reportTableCellClass}>{ticket.priority}</td>
                    <td className={cn(reportTableCellClass, 'text-xs')}>
                      {formatDateTime(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-2 mb-3">
            Activity history
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-600">No activity recorded.</p>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2 w-36')}>Date</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Event</th>
                  <th className={cn(reportTableHeadClass, 'px-3 py-2')}>Details</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((item) => (
                  <tr key={item.id}>
                    <td className={cn(reportTableCellClass, 'text-xs whitespace-nowrap')}>
                      {formatDateTime(item.occurredAt)}
                    </td>
                    <td className={cn(reportTableCellClass, 'font-semibold')}>{item.title}</td>
                    <td className={cn(reportTableCellClass, 'text-slate-700')}>
                      {item.description ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="border-t border-slate-300 px-8 py-3 text-center text-[10px] font-semibold text-slate-500">
        End of report — {profile.displayName}
      </div>
    </div>
  );
}
