import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLogin } from '../hooks';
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
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <p className="text-sm text-muted-foreground">
          Admin, employee, ya customer — sab ek hi login se. Email/phone + password use karein.
        </p>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => login.mutate(values))}
        >
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="identifier">
              Email or mobile
            </label>
            <Input id="identifier" autoComplete="username" {...register('identifier')} />
            {errors.identifier && (
              <p className="text-xs text-destructive">{errors.identifier.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
            />
            <p className="text-xs text-muted-foreground">
              Customers: 4-digit PIN. Employees/Admin: apna account password.
            </p>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="organizationSlug">
              Organization
            </label>
            <Input id="organizationSlug" {...register('organizationSlug')} />
            {errors.organizationSlug && (
              <p className="text-xs text-destructive">{errors.organizationSlug.message}</p>
            )}
          </div>
          {login.isError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {getFriendlyApiError(login.error).description}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={login.isPending}>
            {login.isPending ? 'Signing in...' : 'Sign in'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New company?{' '}
            <a href="/register" className="text-primary hover:underline">
              Register admin account
            </a>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
