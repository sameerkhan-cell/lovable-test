import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Headphones } from 'lucide-react';
import { useCustomerLogin } from '../hooks';
import { getFriendlyApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone required'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters')
    .max(128),
  organizationSlug: z.string().min(1, 'Organization slug required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function CustomerLoginForm() {
  const login = useCustomerLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', organizationSlug: 'demo-company' },
  });

  return (
    <Card className="w-full max-w-md border border-border shadow-xl bg-card">
      <CardHeader className="space-y-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-600 text-white lg:hidden">
          <Headphones className="h-5 w-5" />
        </div>
        <CardTitle className="text-xl">Customer portal sign in</CardTitle>
        <p className="text-sm text-muted-foreground">
          Access your support tickets with email or phone and your password or PIN.
        </p>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => login.mutate(values))}
        >
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-800" htmlFor="cp-identifier">
              Email or mobile
            </label>
            <Input id="cp-identifier" autoComplete="username" {...register('identifier')} />
            {errors.identifier && (
              <p className="text-xs text-destructive">{errors.identifier.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-800" htmlFor="cp-password">
              Password or PIN
            </label>
            <Input
              id="cp-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-800" htmlFor="cp-org">
              Organization
            </label>
            <Input id="cp-org" {...register('organizationSlug')} />
            {errors.organizationSlug && (
              <p className="text-xs text-destructive">{errors.organizationSlug.message}</p>
            )}
          </div>
          {login.isError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 border border-red-200">
              {getFriendlyApiError(login.error).description}
            </p>
          )}
          <Button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700"
            disabled={login.isPending}
          >
            {login.isPending ? 'Signing in…' : 'Sign in to portal'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Employee?{' '}
            <a href="/login" className="font-semibold text-amber-700 hover:underline">
              Staff login
            </a>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
