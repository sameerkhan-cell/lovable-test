import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLogin } from '../hooks';
import { getFriendlyApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, Shield, KeyRound, Building2 } from 'lucide-react';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone required'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters')
    .max(128),
  organizationSlug: z.string().min(1, 'Organization slug required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', organizationSlug: 'demo-company' },
  });

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-2xl backdrop-blur-md transition-colors text-foreground">
      {/* Brand Header */}
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-950/20">
          <Sparkles className="h-6 w-6 fill-current" />
        </div>
        <h1 className="text-xl font-extrabold tracking-tight text-foreground">Ticket System Console</h1>
        <p className="text-xs text-muted-foreground">
          Enter credentials to access agent inbox & workspace.
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground flex items-center gap-1.5" htmlFor="identifier">
            <Shield className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Email or Mobile
          </label>
          <Input id="identifier" placeholder="e.g. ali@demo.local" autoComplete="username" {...register('identifier')} />
          {errors.identifier && (
            <p className="text-xs text-rose-500 font-medium">{errors.identifier.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground flex items-center gap-1.5" htmlFor="password">
            <KeyRound className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Password / PIN
          </label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            {...register('password')}
          />
          <p className="text-[11px] text-muted-foreground">
            Customers: 4-digit PIN. Staff: account password.
          </p>
          {errors.password && (
            <p className="text-xs text-rose-500 font-medium">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground flex items-center gap-1.5" htmlFor="organizationSlug">
            <Building2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Organization
          </label>
          <Input id="organizationSlug" placeholder="demo-company" {...register('organizationSlug')} />
          {errors.organizationSlug && (
            <p className="text-xs text-rose-500 font-medium">{errors.organizationSlug.message}</p>
          )}
        </div>

        {login.isError && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
            {getFriendlyApiError(login.error).description}
          </div>
        )}

        <Button type="submit" className="w-full h-10 text-sm font-bold shadow-md" disabled={login.isPending}>
          {login.isPending ? 'Signing in...' : 'Sign in to Console'}
        </Button>

        <p className="text-center text-xs text-muted-foreground pt-2">
          New organization?{' '}
          <a href="/register" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
            Register admin account
          </a>
        </p>
      </form>
    </div>
  );
}
