import { LoginForm, LoginHero } from '@/features/auth/components/LoginForm';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <div className="flex items-center justify-end border-b border-border bg-card/80 px-4 py-3 md:px-8">
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center p-4 md:p-8">
        <div className="grid w-full max-w-5xl gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <LoginHero />
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/5 md:p-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
