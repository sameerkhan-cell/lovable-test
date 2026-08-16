import { useEffect, useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { fetchCommentMediaBlob } from '@/lib/api/comment-media';
import type { CommentMediaAttachment } from '@/lib/api/comment-media';
import { isOptimisticId } from '@/lib/optimistic/ids';
import { cn } from '@/lib/utils/cn';
import { AudioWaveform } from './AudioWaveform';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { MessageReadStatus } from './MessageReadStatus';
import { VoiceNoteAvatarBadge } from './VoiceRecordingBar';

function AuthenticatedImage({
  ticketId,
  media,
  isCustomer,
  className,
}: {
  ticketId: string;
  media: CommentMediaAttachment;
  isCustomer: boolean;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    async function load() {
      try {
        const blob = await fetchCommentMediaBlob(ticketId, media.id, isCustomer);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ticketId, media.id, isCustomer]);

  if (loading) {
    return (
      <div className={cn('flex items-center justify-center rounded-lg p-4', className)}>
        <Loader2 className="h-5 w-5 animate-spin opacity-70" />
      </div>
    );
  }

  if (!src) return null;

  return (
    <a href={src} target="_blank" rel="noreferrer" className="block">
      <img
        src={src}
        alt={media.fileName}
        className={cn('max-h-52 rounded-lg object-cover', className)}
      />
    </a>
  );
}

function VoiceMessagePlayer({
  ticketId,
  media,
  isCustomer,
  variant,
  messageTime,
  readAt,
  showReadStatus,
  listened,
  showListenStatus,
  markListenedOnPlay,
  onMarkListened,
}: {
  ticketId: string;
  media: CommentMediaAttachment;
  isCustomer: boolean;
  variant: 'customer' | 'agent';
  messageTime?: string;
  readAt?: string | null;
  showReadStatus?: boolean;
  listened?: boolean;
  showListenStatus?: boolean;
  markListenedOnPlay?: boolean;
  onMarkListened?: () => void | Promise<void>;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    async function load() {
      const blob = await fetchCommentMediaBlob(ticketId, media.id, isCustomer);
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setSrc(objectUrl);
    }

    load();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ticketId, media.id, isCustomer]);

  if (!src) {
    return (
      <VoiceNotePlayer
        src={null}
        variant={variant}
        loading
        timestamp={messageTime}
        readAt={readAt}
        showReadStatus={showReadStatus}
        listened={listened}
        showListenStatus={showListenStatus}
        markListenedOnPlay={markListenedOnPlay}
        onMarkListened={onMarkListened}
      />
    );
  }

  return (
    <VoiceNotePlayer
      src={src}
      variant={variant}
      timestamp={messageTime}
      readAt={readAt}
      showReadStatus={showReadStatus}
      listened={listened}
      showListenStatus={showListenStatus}
      markListenedOnPlay={markListenedOnPlay}
      onMarkListened={onMarkListened}
    />
  );
}

async function downloadMedia(
  ticketId: string,
  media: CommentMediaAttachment,
  isCustomer: boolean,
) {
  const blob = await fetchCommentMediaBlob(ticketId, media.id, isCustomer);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = media.fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function CommentMediaAttachments({
  ticketId,
  attachments,
  isCustomerPortal,
  variant,
  messageTime,
  readAt,
  showReadStatus,
  listened,
  showListenStatus,
  markListenedOnPlay,
  onMarkListened,
}: {
  ticketId: string;
  attachments: CommentMediaAttachment[];
  isCustomerPortal: boolean;
  variant: 'customer' | 'agent';
  messageTime?: string;
  readAt?: string | null;
  showReadStatus?: boolean;
  listened?: boolean;
  showListenStatus?: boolean;
  markListenedOnPlay?: boolean;
  onMarkListened?: () => void | Promise<void>;
}) {
  if (!attachments.length) return null;

  return (
    <div className="space-y-1.5">
      {attachments.map((media) => {
        if (isOptimisticId(media.id)) {
          const isAudio = media.mimeType.startsWith('audio/');
          if (isAudio) {
            return (
              <div key={media.id} className="min-w-[220px] opacity-80">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center',
                      variant === 'customer' ? 'text-white' : 'text-slate-300',
                    )}
                  >
                    ▶
                  </span>
                  <div className="min-w-0 flex-1">
                    <AudioWaveform variant={variant} progress={0} />
                    <p
                      className={cn(
                        'mt-0.5 text-[11px] tabular-nums',
                        variant === 'customer' ? 'text-white/75' : 'text-slate-400',
                      )}
                    >
                      0:00
                    </p>
                  </div>
                  <VoiceNoteAvatarBadge variant={variant} />
                </div>
                {messageTime && (
                  <div
                    className={cn(
                      'mt-0.5 flex justify-end items-center gap-0.5 text-[10px] font-medium tabular-nums leading-none',
                      variant === 'customer' ? 'text-amber-100/90' : 'text-slate-500',
                    )}
                  >
                    <span>{messageTime}</span>
                    {showReadStatus && (
                      <MessageReadStatus read={Boolean(readAt)} variant={variant} />
                    )}
                  </div>
                )}
              </div>
            );
          }
          return (
            <div
              key={media.id}
              className={cn(
                'flex items-center gap-2 text-xs opacity-80',
                variant === 'customer' ? 'text-amber-50' : 'text-muted-foreground',
              )}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{media.fileName}</span>
            </div>
          );
        }

        const isImage = media.mimeType.startsWith('image/');
        const isAudio = media.mimeType.startsWith('audio/');

        if (isImage) {
          return (
            <AuthenticatedImage
              key={media.id}
              ticketId={ticketId}
              media={media}
              isCustomer={isCustomerPortal}
            />
          );
        }

        if (isAudio) {
          return (
            <VoiceMessagePlayer
              key={media.id}
              ticketId={ticketId}
              media={media}
              isCustomer={isCustomerPortal}
              variant={variant}
              messageTime={messageTime}
              readAt={readAt}
              showReadStatus={showReadStatus}
              listened={listened}
              showListenStatus={showListenStatus}
              markListenedOnPlay={markListenedOnPlay}
              onMarkListened={onMarkListened}
            />
          );
        }

        return (
          <button
            key={media.id}
            type="button"
            onClick={() => downloadMedia(ticketId, media, isCustomerPortal)}
            className={cn(
              'flex max-w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors',
              variant === 'customer'
                ? 'text-amber-50 hover:bg-white/10'
                : 'text-slate-200 hover:bg-white/10',
            )}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="min-w-0 truncate font-medium">{media.fileName}</span>
            <Download className="ml-auto h-3.5 w-3.5 shrink-0 opacity-70" />
          </button>
        );
      })}
    </div>
  );
}
