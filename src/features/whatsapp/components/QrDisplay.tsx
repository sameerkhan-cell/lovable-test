import QRCode from 'react-qr-code';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QrDisplayProps {
  qrCode: string | null;
  qrToken: string | null;
  pairingCode: string | null;
  onRefresh: () => void;
  refreshing?: boolean;
}

export function QrDisplay({
  qrCode,
  qrToken,
  pairingCode,
  onRefresh,
  refreshing,
}: QrDisplayProps) {
  if (!qrCode && !qrToken) return null;

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border bg-muted/30 p-6">
      <p className="text-center text-sm text-muted-foreground">
        Open WhatsApp on your phone → <strong>Settings</strong> →{' '}
        <strong>Linked Devices</strong> → <strong>Link a Device</strong> → scan this QR
      </p>

      <div className="rounded-lg border bg-white p-4">
        {qrCode ? (
          <img src={qrCode} alt="WhatsApp QR code" className="h-56 w-56" />
        ) : qrToken ? (
          <QRCode value={qrToken} size={224} />
        ) : null}
      </div>

      {pairingCode && (
        <p className="text-sm">
          Pairing code: <span className="font-mono font-semibold">{pairingCode}</span>
        </p>
      )}

      <p className="text-xs text-muted-foreground">QR expires in ~60 seconds</p>

      <Button variant="outline" size="sm" onClick={onRefresh} disabled={refreshing}>
        {refreshing && <Loader2 className="h-4 w-4 animate-spin" />}
        Refresh QR
      </Button>
    </div>
  );
}
