import { Headphones, Shield } from 'lucide-react';
import { CustomerLoginForm } from '../components/CustomerLoginForm';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export function CustomerLoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <div className="flex items-center justify-end gap-2 px-4 py-3 border-b border-border bg-card">
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center p-4 md:p-8 bg-gradient-to-br from-background via-background to-amber-500/5 dark:to-amber-500/10">
        <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-2 lg:items-center">
          <div className="hidden lg:block space-y-6 pr-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-600 text-white shadow-lg">
              <Headphones className="h-7 w-7" />
            </div>
            <h1 className="text-3xl font-bold leading-tight text-foreground">
              Your support hub — track requests and chat with our team.
            </h1>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                Secure access to your tickets only
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                Real-time updates when agents reply
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                View status and assigned agent
              </li>
            </ul>
          </div>
          <CustomerLoginForm />
        </div>
      </div>
    </div>
  );
}
