import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRegister } from '../hooks';
import { getFriendlyApiError } from '@/lib/api/errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const schema = z.object({
  organizationName: z.string().min(2, 'Organization name required'),
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const registerMutation = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <CardTitle>Create your organization</CardTitle>
        <p className="text-sm text-muted-foreground">Admin account + company setup in one step.</p>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit((v) => registerMutation.mutate(v))}>
          <Input placeholder="Company name *" {...register('organizationName')} />
          {errors.organizationName && <p className="text-xs text-destructive">{errors.organizationName.message}</p>}
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="First name" {...register('firstName')} />
            <Input placeholder="Last name" {...register('lastName')} />
          </div>
          <Input type="email" placeholder="Admin email *" {...register('email')} />
          <Input type="password" placeholder="Password (min 8) *" {...register('password')} />
          {registerMutation.isError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {getFriendlyApiError(registerMutation.error).description}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? 'Creating...' : 'Create organization'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
