import { useEffect, useRef, useState } from 'react';
import { Loader2, Phone, Unplug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { useConfirm } from '@/components/feedback/ConfirmDialogProvider';
import {
  SettingsCard,
  SettingsHeader,
  SettingsPage,
} from '@/features/settings/components/settings-ui';
import { QrDisplay } from '../components/QrDisplay';
import {
  useConnectWhatsApp,
  useDisconnectWhatsApp,
  useMyWhatsAppInstance,
  useRefreshWhatsAppQr,
} from '../hooks';

function statusBadgeClass(status: string) {
  const value = status.toLowerCase();
  if (value === 'connected' || value === 'open') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (value === 'connecting' || value === 'qr_required') return 'bg-amber-100 text-amber-900 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export function WhatsAppSettingsPage() {
  const toast = useToast();
  const confirm = useConfirm();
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
    const ok = await confirm({
      title: 'Disconnect WhatsApp?',
      description: 'Your WhatsApp will be unlinked from this account. You can connect again later.',
      confirmLabel: 'Disconnect',
      icon: 'warning',
      destructive: true,
    });
    if (!ok) return;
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
    <SettingsPage>
      <SettingsHeader
        icon={Phone}
        title="WhatsApp"
        description="Connect your own WhatsApp number. Scan QR code to link your device."
      />

      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && (
        <SettingsCard title="Your connection">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 border border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30">
              <Phone className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-foreground">Your WhatsApp connection</p>
              {instance ? (
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge className={statusBadgeClass(instance.status)}>{instance.status}</Badge>
                  {instance.phoneNumber && (
                    <span className="text-sm font-semibold text-slate-700 dark:text-muted-foreground">
                      {instance.phoneNumber}
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-sm font-medium text-slate-600 dark:text-muted-foreground">Not connected yet</p>
              )}
            </div>
          </div>

          {showQr && (
            <div className="mt-6 border-t border-slate-200 pt-6 dark:border-border">
              <QrDisplay
                qrCode={qrCode}
                qrToken={qrToken}
                pairingCode={pairingCode}
                onRefresh={handleRefreshQr}
                refreshing={refreshQr.isPending}
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200 pt-6 dark:border-border">
            {!isConnected && (
              <Button
                onClick={handleConnect}
                disabled={connect.isPending}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
              >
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
                className="text-destructive border-destructive/30"
                onClick={handleDisconnect}
                disabled={disconnect.isPending}
              >
                <Unplug className="h-4 w-4" />
                Disconnect
              </Button>
            )}
          </div>
        </SettingsCard>
      )}
    </SettingsPage>
  );
}
