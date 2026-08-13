import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/feedback/ToastProvider';
import { tokenStorage } from '@/lib/auth/storage';
import { invitesApi } from '@/features/invites/api';

export function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const { data: invite, isLoading, isError } = useQuery({
    queryKey: ['invite', token],
    queryFn: () => invitesApi.getByToken(token),
    enabled: Boolean(token),
  });

  const accept = useMutation({
    mutationFn: () => invitesApi.accept({ token, password }),
    onSuccess: (data) => {
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      toast.success('Welcome! Account activated.');
      navigate('/inbox', { replace: true });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="p-6 text-center">Invalid invite link.</Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isError || !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="p-6 text-center">Invite expired or invalid.</Card>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    accept.mutate();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <Card className="w-full max-w-md space-y-4 p-6">
        <div>
          <h1 className="text-xl font-bold">Accept invite</h1>
          <p className="text-sm text-muted-foreground">
            Join <strong>{invite.organizationName}</strong>
            {invite.teamName ? ` · ${invite.teamName}` : ''}
          </p>
        </div>
        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p><strong>Email:</strong> {invite.email}</p>
          <p><strong>Role:</strong> {invite.roleName}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <Input
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
          />
          <Button type="submit" className="w-full" disabled={accept.isPending}>
            {accept.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Accept & login
          </Button>
        </form>
      </Card>
    </div>
  );
}
