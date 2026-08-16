import { HelpCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

export function HelpCenterPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 dark:bg-background">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60">
            <HelpCircle className="h-5 w-5 text-amber-800" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-foreground">Help Center</h1>
            <p className="text-sm font-medium text-slate-600 dark:text-muted-foreground">
              Support & getting started
            </p>
          </div>
        </div>

        <Card className="border-slate-200 bg-white p-6 shadow-sm dark:border-border dark:bg-card">
          <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">Need help?</h2>
          <p className="mt-2 text-sm font-medium text-slate-600 dark:text-muted-foreground">
            Contact your organization admin or support team for assistance with tickets, WhatsApp, and account access.
          </p>
          <p className="mt-4 text-sm font-medium text-slate-600 dark:text-muted-foreground">
            Employees can sign in at the login page. Customers use the portal link provided by your company.
          </p>
        </Card>
      </div>
    </div>
  );
}
