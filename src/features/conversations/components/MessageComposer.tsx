import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { InternalNotePreview } from './MessageBubble';

export function MessageComposer({
  canSendCustomer = true,
  isSending,
  onSend,
}: {
  /** False when WhatsApp is not connected — customer messages blocked, internal still OK */
  canSendCustomer?: boolean;
  isSending: boolean;
  onSend: (text: string, visibility: 'CUSTOMER' | 'INTERNAL') => void;
}) {
  const [text, setText] = useState('');
  const [internalMode, setInternalMode] = useState(false);

  const canSendToCustomer = !internalMode && canSendCustomer;
  const canSubmit = Boolean(text.trim()) && !isSending && (internalMode || canSendCustomer);

  const placeholder = internalMode
    ? 'Team message — customer will not see this...'
    : canSendCustomer
      ? 'Message to customer...'
      : 'Turn on Internal chat, or connect WhatsApp for customer messages';

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-1">
        <label className="flex cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={internalMode}
            onChange={(e) => setInternalMode(e.target.checked)}
            className="rounded border-border"
          />
          <span>
            <strong>Internal chat</strong> — team only (no WhatsApp needed)
          </span>
        </label>
        {!canSendCustomer && !internalMode && (
          <p className="text-[11px] text-muted-foreground pl-5">
            Customer messages need WhatsApp connected. Internal chat works without it.
          </p>
        )}
      </div>
      {internalMode && <InternalNotePreview />}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        rows={3}
        disabled={!internalMode && !canSendCustomer}
        className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
      />
      <div className="flex justify-end">
        <Button
          disabled={!canSubmit}
          onClick={() => {
            onSend(text.trim(), internalMode ? 'INTERNAL' : 'CUSTOMER');
            setText('');
          }}
        >
          {isSending
            ? 'Sending...'
            : internalMode
              ? 'Send internal'
              : canSendToCustomer
                ? 'Send to customer'
                : 'Connect WhatsApp first'}
        </Button>
      </div>
    </div>
  );
}
