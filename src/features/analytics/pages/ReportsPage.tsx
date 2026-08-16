import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ErrorState } from '@/components/feedback/states';
import { cn } from '@/lib/utils/cn';
import { DateRangeCalendar } from '../components/DateRangeCalendar';
import { useReportFilters } from '../hooks';
import {
  buildReportsSearchParams,
  TICKET_STATUS_OPTIONS,
  type ScopeMode,
} from '../reports-shared';
import { appCardClass, appHeaderClass, appPageBg } from '../utils/styles';

export function ReportsPage() {
  const navigate = useNavigate();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState('all');
  const [status, setStatus] = useState('all');

  const { data: filtersData, isLoading, isError, refetch } = useReportFilters();

  const employees = filtersData?.employees ?? [];
  const customers = filtersData?.customers ?? [];

  const handleShow = () => {
    const employeeMode: ScopeMode = selectedEmployeeId === 'all' ? 'all' : 'pick';
    const customerMode: ScopeMode = selectedCustomerId === 'all' ? 'all' : 'pick';
    const qs = buildReportsSearchParams({
      dateFrom,
      dateTo,
      employeeMode,
      employeeIds: selectedEmployeeId === 'all' ? [] : [selectedEmployeeId],
      customerMode,
      customerIds: selectedCustomerId === 'all' ? [] : [selectedCustomerId],
      status,
    });
    navigate(`/reports/results?${qs}`);
  };

  if (isError) {
    return (
      <div className={cn('flex h-full min-h-0 flex-col p-6', appPageBg)}>
        <ErrorState
          title="Could not load report filters"
          description="Employees and customers could not be loaded. Check your connection and try again."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className={cn('flex h-full min-h-0 flex-col', appPageBg)}>
      <div className={appHeaderClass}>
        <div className="mx-auto max-w-6xl flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
            <TrendingUp className="h-5 w-5 text-amber-800 dark:text-amber-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-foreground">Reports</h1>
            <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
              Set filters and open report results to view or print
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 md:p-6">
        <div className={cn(appCardClass, 'mx-auto max-w-6xl p-4 md:p-5')}>
          <div className="flex flex-wrap items-start gap-4">
            <DateRangeCalendar
              from={dateFrom}
              to={dateTo}
              onChange={(f, t) => { setDateFrom(f); setDateTo(t); }}
              className="w-full min-w-[260px] max-w-[300px] shrink-0"
            />

            <div className="grid flex-1 min-w-[240px] gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-slate-600">Employee</label>
                <Select
                  variant="settings"
                  value={selectedEmployeeId}
                  onValueChange={setSelectedEmployeeId}
                  loading={isLoading}
                  searchable
                  searchPlaceholder="Search employees…"
                  options={[
                    { value: 'all', label: 'All employees' },
                    ...employees.map((emp) => ({ value: emp.id, label: emp.name })),
                  ]}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-slate-600">Customer</label>
                <Select
                  variant="settings"
                  value={selectedCustomerId}
                  onValueChange={setSelectedCustomerId}
                  loading={isLoading}
                  searchable
                  searchPlaceholder="Search customers…"
                  options={[
                    { value: 'all', label: 'All customers' },
                    ...customers.map((cust) => ({ value: cust.id, label: cust.name })),
                  ]}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-slate-600">Status</label>
                <Select
                  variant="settings"
                  value={status}
                  onValueChange={setStatus}
                  options={TICKET_STATUS_OPTIONS.map((s) => ({
                    value: s.value,
                    label: s.label,
                  }))}
                />
              </div>
            </div>

            <Button
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold shrink-0 self-end"
              onClick={handleShow}
              disabled={isLoading}
            >
              Show reports
            </Button>
          </div>

          {isLoading && (
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading employees & customers…
            </div>
          )}

          {!isLoading && employees.length === 0 && (
            <p className="mt-4 text-sm font-medium text-slate-600 dark:text-muted-foreground">
              No active employees found. Add employees first to filter by agent.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
