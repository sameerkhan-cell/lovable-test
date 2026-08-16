import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { useOrganization } from '@/features/organizations/hooks';
import { cn } from '@/lib/utils/cn';
import { formatDateTime, formatDuration } from '@/lib/utils/format';
import {
  ReportDetailSheet,
  ReportKpiCard,
  ReportMetaItem,
  ReportStatusBadge,
  reportDocumentClass,
  reportTableCellClass,
  reportTableHeadClass,
} from '../components/ReportDocument';
import { useAgentActivityReport, useReportFilters } from '../hooks';
import {
  buildReportsSearchParams,
  filterReportRows,
  flattenReports,
  formatReportPeriod,
  readReportsFilters,
  reportSummaryStats,
  REPORTS_PAGE_SIZE,
  statusLabel,
  type ReportListItem,
} from '../reports-shared';
import { appPageBg } from '../utils/styles';

function ReportDetailModal({
  item,
  orgName,
  onClose,
}: {
  item: ReportListItem;
  orgName: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
      <button type="button" className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Close" />
      <div className="relative z-10">
        <button
          type="button"
          onClick={onClose}
          className="absolute -right-2 -top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-slate-300 shadow-md hover:bg-slate-50"
        >
          <X className="h-4 w-4" />
        </button>
        <ReportDetailSheet item={item} orgName={orgName} />
      </div>
    </div>
  );
}

export function ReportsResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const filters = readReportsFilters(searchParams);
  const [viewItem, setViewItem] = useState<ReportListItem | null>(null);

  const { data: org } = useOrganization();
  const { data: filterOptions } = useReportFilters();

  const orgName = org?.name ?? 'Organization';

  const apiAgentId =
    filters.employeeMode === 'pick' && filters.employeeIds.length === 1
      ? filters.employeeIds[0]
      : undefined;

  const { data, isLoading, isError, refetch, isFetching } = useAgentActivityReport({
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    agentId: apiAgentId,
  });

  const allRows = useMemo(() => (data ? flattenReports(data) : []), [data]);

  const filteredRows = useMemo(
    () =>
      filterReportRows(allRows, {
        employeeMode: filters.employeeMode,
        employeeIds: filters.employeeIds,
        customerMode: filters.customerMode,
        customerIds: filters.customerIds,
        status: filters.status,
      }),
    [allRows, filters],
  );

  const stats = useMemo(() => reportSummaryStats(filteredRows), [filteredRows]);

  const total = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(total / REPORTS_PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageRows = filteredRows.slice((page - 1) * REPORTS_PAGE_SIZE, page * REPORTS_PAGE_SIZE);
  const rowOffset = (page - 1) * REPORTS_PAGE_SIZE;

  const employeeLabel =
    filters.employeeMode === 'pick' && filters.employeeIds.length > 0
      ? filterOptions?.employees
          .filter((e) => filters.employeeIds.includes(e.id))
          .map((e) => e.name)
          .join(', ') || `${filters.employeeIds.length} selected`
      : 'All employees';

  const customerLabel =
    filters.customerMode === 'pick' && filters.customerIds.length > 0
      ? filterOptions?.customers
          .filter((c) => filters.customerIds.includes(c.id))
          .map((c) => c.name)
          .join(', ') || `${filters.customerIds.length} selected`
      : 'All customers';

  const periodLabel = formatReportPeriod(filters.dateFrom, filters.dateTo);
  const statusFilterLabel = filters.status === 'all' ? 'All statuses' : statusLabel(filters.status);
  const generatedAt = data?.generatedAt ?? new Date().toISOString();

  const goToPage = (nextPage: number) => {
    const qs = buildReportsSearchParams({
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      employeeMode: filters.employeeMode,
      employeeIds: filters.employeeIds,
      customerMode: filters.customerMode,
      customerIds: filters.customerIds,
      status: filters.status,
      page: nextPage,
    });
    navigate(`/reports/results?${qs}`);
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col print:block print:h-auto', appPageBg)}>
      {/* Screen toolbar */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 md:px-6 print:hidden dark:border-border dark:bg-card/95">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/reports"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 hover:bg-slate-50 dark:border-border dark:hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900 truncate dark:text-foreground">Report preview</h1>
              <p className="text-xs font-semibold text-slate-600 truncate dark:text-foreground/60">
                {periodLabel} · {employeeLabel}
              </p>
            </div>
          </div>
          <Button
            className="gap-1.5 shrink-0 bg-amber-600 font-bold hover:bg-amber-700 text-white"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Print report
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
          </div>
        ) : isError || !data ? (
          <div className="p-6">
            <ErrorState onRetry={() => refetch()} />
          </div>
        ) : total === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No reports found"
              description="Try different filters or a wider date range."
            />
            <div className="mt-4 text-center print:hidden">
              <Link
                to="/reports"
                className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50"
              >
                Edit filters
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 print:hidden">
              <div id="agent-activity-report" className="mx-auto max-w-4xl p-4 md:p-8">
                <ReportDocumentBody
                  orgName={orgName}
                  generatedAt={generatedAt}
                  periodLabel={periodLabel}
                  employeeLabel={employeeLabel}
                  customerLabel={customerLabel}
                  statusFilterLabel={statusFilterLabel}
                  stats={stats}
                  pageRows={pageRows}
                  rowOffset={rowOffset}
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  onView={setViewItem}
                />
              </div>
            </ScrollArea>

            {/* Print-only duplicate — ScrollArea clips overflow when printing */}
            <div className="hidden print:block" id="agent-activity-report-print">
              <div className="p-4">
                <ReportDocumentBody
                  orgName={orgName}
                  generatedAt={generatedAt}
                  periodLabel={periodLabel}
                  employeeLabel={employeeLabel}
                  customerLabel={customerLabel}
                  statusFilterLabel={statusFilterLabel}
                  stats={stats}
                  pageRows={filteredRows}
                  rowOffset={0}
                  page={1}
                  totalPages={1}
                  total={total}
                  onView={() => {}}
                  printMode
                />
              </div>
            </div>

            {total > REPORTS_PAGE_SIZE && (
              <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 md:px-6 print:hidden dark:border-border dark:bg-card/95">
                <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 border-slate-300 text-xs font-semibold"
                    disabled={page <= 1 || isFetching}
                    onClick={() => goToPage(page - 1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </Button>
                  <span className="text-xs font-bold tabular-nums text-slate-800">
                    Page {page} of {totalPages}
                    <span className="font-semibold text-slate-500"> · {total} entries</span>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 border-slate-300 text-xs font-semibold"
                    disabled={page >= totalPages || isFetching}
                    onClick={() => goToPage(page + 1)}
                  >
                    Next page
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {viewItem && (
        <ReportDetailModal item={viewItem} orgName={orgName} onClose={() => setViewItem(null)} />
      )}
    </div>
  );
}

function ReportDocumentBody({
  orgName,
  generatedAt,
  periodLabel,
  employeeLabel,
  customerLabel,
  statusFilterLabel,
  stats,
  pageRows,
  rowOffset,
  page,
  totalPages,
  total,
  onView,
  printMode = false,
}: {
  orgName: string;
  generatedAt: string;
  periodLabel: string;
  employeeLabel: string;
  customerLabel: string;
  statusFilterLabel: string;
  stats: ReturnType<typeof reportSummaryStats>;
  pageRows: ReportListItem[];
  rowOffset: number;
  page: number;
  totalPages: number;
  total: number;
  onView: (item: ReportListItem) => void;
  printMode?: boolean;
}) {
  return (
    <div className={reportDocumentClass}>
      {/* Letterhead */}
      <div className="border-b-4 border-amber-600 bg-gradient-to-r from-slate-50 to-white px-8 py-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-100">
              <FileText className="h-6 w-6 text-amber-800" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{orgName}</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Agent Activity Report
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Customer handling, ticket activity & conversation summary
              </p>
            </div>
          </div>
          <div className="text-right text-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Report generated</p>
            <p className="mt-0.5 font-bold text-slate-900">{formatDateTime(generatedAt)}</p>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Report ID</p>
            <p className="font-mono text-xs text-slate-700">
              RPT-{generatedAt.slice(0, 10).replace(/-/g, '')}
            </p>
          </div>
        </div>
      </div>

      {/* Applied filters */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-8 py-5">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Report parameters
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ReportMetaItem label="Date range" value={periodLabel} />
          <ReportMetaItem label="Employee" value={employeeLabel} />
          <ReportMetaItem label="Customer" value={customerLabel} />
          <ReportMetaItem label="Ticket status" value={statusFilterLabel} />
        </div>
      </div>

      {/* Executive summary */}
      <div className="border-b border-slate-200 px-8 py-5">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Executive summary
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <ReportKpiCard label="Clients" value={stats.clients} />
          <ReportKpiCard label="Employees" value={stats.agents} />
          <ReportKpiCard label="Tickets" value={stats.totalTickets} />
          <ReportKpiCard label="Open cases" value={stats.openCases} />
          <ReportKpiCard label="Resolved" value={stats.resolvedCases} />
          <ReportKpiCard
            label="Total time"
            value={formatDuration(stats.totalDurationMs)}
            sub="handling duration"
          />
        </div>
      </div>

      {/* Main table */}
      <div className="px-8 py-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Detailed report entries
          </h2>
          <p className="text-xs font-semibold text-slate-500">
            {total} record{total === 1 ? '' : 's'}
            {!printMode && totalPages > 1 ? ` · showing page ${page}` : ''}
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className={reportTableHeadClass}>
                <th className="px-3 py-2.5 w-10">#</th>
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Contact</th>
                <th className="px-3 py-2.5">Employee</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-center">Tickets</th>
                <th className="px-3 py-2.5">Duration</th>
                <th className="px-3 py-2.5 min-w-[160px]">Period</th>
                <th className="px-3 py-2.5 min-w-[200px]">Discussion summary</th>
                {!printMode && <th className="px-3 py-2.5 w-16 print:hidden"> </th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, idx) => {
                const snippet =
                  row.discussionSummary?.trim() ||
                  (row.recentDiscussion[0]
                    ? `${row.recentDiscussion[0].direction === 'INBOUND' ? 'Customer' : 'Agent'}: ${row.recentDiscussion[0].preview}`
                    : 'No conversation recorded yet.');

                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 even:bg-slate-50/40">
                    <td className={cn(reportTableCellClass, 'text-center font-bold text-slate-500 tabular-nums')}>
                      {rowOffset + idx + 1}
                    </td>
                    <td className={cn(reportTableCellClass, 'font-bold')}>{row.customerName}</td>
                    <td className={cn(reportTableCellClass, 'text-xs')}>
                      {row.customerPhone ?? row.customerEmail ?? '—'}
                    </td>
                    <td className={reportTableCellClass}>
                      <span className="font-semibold">{row.agentName}</span>
                    </td>
                    <td className={reportTableCellClass}>
                      <ReportStatusBadge status={row.primaryStatus} />
                    </td>
                    <td className={cn(reportTableCellClass, 'text-center font-bold tabular-nums')}>
                      {row.ticketCount}
                    </td>
                    <td className={cn(reportTableCellClass, 'font-semibold tabular-nums')}>
                      {formatDuration(row.totalDurationMs)}
                    </td>
                    <td className={cn(reportTableCellClass, 'text-xs leading-snug')}>
                      {formatDateTime(row.workStartedAt)}
                      <br />
                      <span className="text-slate-500">→ </span>
                      {row.workEndedAt ? formatDateTime(row.workEndedAt) : 'Ongoing'}
                    </td>
                    <td className={cn(reportTableCellClass, 'text-xs leading-relaxed max-w-[280px]')}>
                      {snippet}
                    </td>
                    {!printMode && (
                      <td className={cn(reportTableCellClass, 'print:hidden')}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => onView(row)}
                          title="View full case report"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-8 py-4 text-[11px] font-medium text-slate-500">
        <span>Confidential — for internal use only</span>
        <span className="tabular-nums">
          Page {page} of {totalPages} · {total} entries · {orgName}
        </span>
      </div>
    </div>
  );
}
