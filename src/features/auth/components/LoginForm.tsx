import { z } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Headphones, Lock, Mail, Ticket } from 'lucide-react';
import { useLogin } from '../hooks';
import { getFriendlyApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone required'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters')
    .max(128),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 space-y-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600 text-white shadow-lg shadow-amber-600/25 lg:hidden">
          <Ticket className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
      </div>

      <form
        className="space-y-5"
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground" htmlFor="identifier">
            Email or mobile
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="identifier"
              autoComplete="username"
              placeholder="you@company.com or 03xx…"
              className="h-11 pl-10 rounded-xl border-border bg-background/80"
              {...register('identifier')}
            />
          </div>
          {errors.identifier && (
            <p className="text-xs text-destructive">{errors.identifier.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password or PIN"
              className="h-11 pl-10 pr-10 rounded-xl border-border bg-background/80"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        {login.isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            {getFriendlyApiError(login.error).description}
          </div>
        )}

        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-amber-600 text-base font-semibold hover:bg-amber-700 shadow-sm shadow-amber-600/20"
          disabled={login.isPending}
        >
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}

export function LoginHero() {
  return (
    <div className="hidden lg:flex flex-col justify-center space-y-8 pr-10">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-600 text-white shadow-xl shadow-amber-600/30">
        <Ticket className="h-7 w-7" />
      </div>
      <div className="space-y-3">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground">
          Ticket System
        </h1>
        <p className="max-w-md text-base text-muted-foreground leading-relaxed">
          One place for support teams and customers — track tickets, chat in real time, and stay
          on top of every request.
        </p>
      </div>
      <ul className="space-y-3 text-sm text-muted-foreground">
        {[
          { icon: Ticket, text: 'Unified inbox for your whole team' },
          { icon: Headphones, text: 'Customer portal for ticket updates' },
          { icon: Lock, text: 'Secure sign-in for staff and clients' },
        ].map((item) => (
          <li key={item.text} className="flex items-center gap-3">
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                'bg-amber-500/10 text-amber-700 dark:text-amber-400',
              )}
            >
              <item.icon className="h-4 w-4" />
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
