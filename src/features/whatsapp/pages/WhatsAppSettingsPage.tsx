import { useEffect, useRef, useState } from 'react';
import { Loader2, Phone, Unplug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { QrDisplay } from '../components/QrDisplay';
import {
  useConnectWhatsApp,
  useDisconnectWhatsApp,
  useMyWhatsAppInstance,
  useRefreshWhatsAppQr,
} from '../hooks';

function statusBadgeClass(status: string) {
  const value = status.toLowerCase();
  if (value === 'connected' || value === 'open') return 'bg-emerald-100 text-emerald-800';
  if (value === 'connecting' || value === 'qr_required') return 'bg-amber-100 text-amber-800';
  return 'bg-muted text-muted-foreground';
}

export function WhatsAppSettingsPage() {
  const toast = useToast();
  const { data: instance, isLoading, isError, refetch } = useMyWhatsAppInstance();
  const connect = useConnectWhatsApp();
  const refreshQr = useRefreshWhatsAppQr();
  const disconnect = useDisconnectWhatsApp();
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState<string | null>(null);

  const isConnected =
    instance?.status?.toLowerCase() === 'connected' ||
    instance?.status?.toLowerCase() === 'open';

  const showQr = Boolean((qrCode || qrToken) && !isConnected);

  const wasConnected = useRef(false);

  useEffect(() => {
    if (isConnected && !wasConnected.current) {
      wasConnected.current = true;
      setQrCode(null);
      setQrToken(null);
      setPairingCode(null);
      toast.success('WhatsApp connected successfully!');
    }
    if (!isConnected) {
      wasConnected.current = false;
    }
  }, [isConnected, toast]);

  // Auto-refresh QR every 25s while waiting for scan
  useEffect(() => {
    if (!showQr) return;
    const timer = window.setInterval(() => {
      refreshQr.mutate(undefined, {
        onSuccess: (result) => {
          setQrCode(result.qrCode);
          setQrToken(result.qrToken);
          setPairingCode(result.pairingCode);
        },
      });
    }, 25000);
    return () => window.clearInterval(timer);
  }, [showQr, refreshQr]);

  const applyQrResult = (result: {
    qrCode: string | null;
    qrToken: string | null;
    pairingCode: string | null;
  }) => {
    setQrCode(result.qrCode);
    setQrToken(result.qrToken);
    setPairingCode(result.pairingCode);
  };

  const handleConnect = async () => {
    try {
      const result = await connect.mutateAsync();
      applyQrResult(result);
      toast.success('Scan the QR code with WhatsApp on your phone');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to start connection');
    }
  };

  const handleRefreshQr = async () => {
    try {
      const result = await refreshQr.mutateAsync();
      applyQrResult(result);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to refresh QR code');
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your WhatsApp from this account?')) return;
    try {
      await disconnect.mutateAsync();
      setQrCode(null);
      setQrToken(null);
      setPairingCode(null);
      toast.success('WhatsApp disconnected');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to disconnect');
    }
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">WhatsApp</h1>
          <p className="text-sm text-muted-foreground">
            Connect your own WhatsApp number. Scan QR code to link your device.
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {isError && <ErrorState onRetry={() => refetch()} />}

        {!isLoading && !isError && (
          <Card className="space-y-5 p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-emerald-50 p-3">
                <Phone className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <div className="font-medium">Your WhatsApp connection</div>
                {instance ? (
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <Badge className={statusBadgeClass(instance.status)}>{instance.status}</Badge>
                    {instance.phoneNumber && <span>{instance.phoneNumber}</span>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not connected yet</p>
                )}
              </div>
            </div>

            {showQr && (
              <QrDisplay
                qrCode={qrCode}
                qrToken={qrToken}
                pairingCode={pairingCode}
                onRefresh={handleRefreshQr}
                refreshing={refreshQr.isPending}
              />
            )}

            <div className="flex flex-wrap gap-2">
              {!isConnected && (
                <Button onClick={handleConnect} disabled={connect.isPending}>
                  {connect.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {instance ? 'Reconnect WhatsApp' : 'Connect WhatsApp'}
                </Button>
              )}
              {instance && !isConnected && !showQr && (
                <Button variant="outline" onClick={handleRefreshQr} disabled={refreshQr.isPending}>
                  Show QR Code
                </Button>
              )}
              {instance && (
                <Button
                  variant="outline"
                  className="text-destructive"
                  onClick={handleDisconnect}
                  disabled={disconnect.isPending}
                >
                  <Unplug className="h-4 w-4" />
                  Disconnect
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
