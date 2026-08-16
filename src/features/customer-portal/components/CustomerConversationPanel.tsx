import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Mic, Paperclip, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState, PanelLoading } from '@/components/feedback/states';
import { MentionContent } from '@/components/markdown/MentionContent';
import { CommentMediaAttachments } from '@/components/chat/CommentMediaAttachments';
import { ChatBubbleTextWithTime, ChatBubbleTimeOnly } from '@/components/chat/ChatBubbleTextWithTime';
import { useComposerMedia } from '@/components/chat/useComposerMedia';
import { VoiceRecordingBar } from '@/components/chat/VoiceRecordingBar';
import { formatDisplayDate, formatDisplayTime } from '@/lib/utils/format';
import { shouldShowCommentText } from '@/lib/utils/message-content';
import { cn } from '@/lib/utils/cn';
import { isOptimisticId } from '@/lib/optimistic/ids';
import type { CustomerPortalComment, CustomerPortalTicket } from '../api';
import { customerPortalKeys, useSendCustomerComment } from '../hooks';
import { markVoiceNoteListened } from '@/lib/api/voice-listen';

function groupByDate(comments: CustomerPortalComment[]) {
  const groups: Array<{ date: string; items: CustomerPortalComment[] }> = [];
  for (const item of comments) {
    const date = formatDisplayDate(item.createdAt);
    const last = groups[groups.length - 1];
    if (!last || last.date !== date) {
      groups.push({ date, items: [item] });
    } else {
      last.items.push(item);
    }
  }
  return groups;
}

function PortalMessageBubble({
  item,
  ticketId,
  onVoiceListened,
}: {
  item: CustomerPortalComment;
  ticketId: string;
  onVoiceListened?: (eventId: string) => Promise<void>;
}) {
  const isCustomer = item.type === 'CUSTOMER';
  const attachments = item.attachments ?? [];
  const isPending = isOptimisticId(item.id);
  const hasText = shouldShowCommentText(item.content, attachments);
  const hasAttachments = attachments.length > 0;
  const hasAudio = attachments.some((file) => file.mimeType.startsWith('audio/'));
  const audioOnlyAttachments =
    hasAttachments &&
    attachments.every((file) => file.mimeType.startsWith('audio/')) &&
    !hasText;
  const messageTime = formatDisplayTime(item.createdAt);

  return (
    <div className={cn('flex', isCustomer ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[min(85%,320px)] w-fit min-w-[3rem] rounded-2xl px-3 py-1.5 shadow-sm transition-opacity overflow-hidden',
          isCustomer
            ? 'rounded-br-sm bg-amber-600 text-white'
            : 'rounded-bl-sm bg-slate-800 text-white border border-slate-700 dark:bg-slate-900',
          isPending && 'opacity-80',
        )}
      >
        {!isCustomer && (
          <p className="mb-0.5 text-[10px] font-medium leading-tight text-slate-400">
            {item.author.name}
          </p>
        )}

        {hasText && (
          <ChatBubbleTextWithTime
            time={messageTime}
            timeClassName={isCustomer ? 'text-amber-100/90' : 'text-slate-400'}
            showReadStatus={isCustomer}
            read={Boolean(item.readAt)}
            readVariant="customer"
            textClassName={cn(
              'text-[15px] leading-snug',
              isCustomer && '[&_a]:text-amber-100 [&_code]:bg-white/20 [&_p]:text-white [&_*]:text-white',
              !isCustomer && '[&_a]:text-slate-200 [&_p]:text-white [&_*]:text-white',
              hasAttachments && 'mb-1',
            )}
          >
            <MentionContent
              content={item.content}
              inline
              mentionVariant={isCustomer ? 'on-amber' : 'on-dark'}
              className={cn(
                isCustomer && '[&_a]:text-amber-100 [&_p]:text-white',
                !isCustomer && '[&_a]:text-slate-200 [&_p]:text-white',
              )}
            />
          </ChatBubbleTextWithTime>
        )}

        {hasAttachments && (
          <CommentMediaAttachments
            ticketId={ticketId}
            attachments={attachments}
            isCustomerPortal
            variant={isCustomer ? 'customer' : 'agent'}
            messageTime={audioOnlyAttachments ? messageTime : undefined}
            readAt={audioOnlyAttachments && isCustomer ? item.readAt : undefined}
            showReadStatus={audioOnlyAttachments && isCustomer}
            listened={isCustomer ? Boolean(item.listenedAt) : undefined}
            showListenStatus={isCustomer && hasAudio}
            markListenedOnPlay={!isCustomer && hasAudio && !isPending}
            onMarkListened={
              !isCustomer && hasAudio && !isPending
                ? () => onVoiceListened?.(item.id)
                : undefined
            }
          />
        )}

        {!hasText && !audioOnlyAttachments && (
          <ChatBubbleTimeOnly
            time={messageTime}
            className={isCustomer ? 'text-amber-100/90' : 'text-slate-400'}
            showReadStatus={isCustomer}
            read={Boolean(item.readAt)}
            readVariant="customer"
          />
        )}
      </div>
    </div>
  );
}

export function CustomerConversationPanel({
  ticket,
  comments,
  isLoading,
  ticketId,
}: {
  ticket: CustomerPortalTicket | null;
  comments: CustomerPortalComment[];
  isLoading?: boolean;
  ticketId: string | null;
}) {
  const sendComment = useSendCustomerComment(ticketId ?? '');
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const media = useComposerMedia();

  const handleVoiceListened = async (eventId: string) => {
    if (!ticketId || isOptimisticId(eventId)) return;
    await markVoiceNoteListened(ticketId, eventId, true);
    await queryClient.invalidateQueries({ queryKey: customerPortalKeys.ticket(ticketId) });
  };

  const grouped = useMemo(() => groupByDate(comments), [comments]);

  const canSend = Boolean(comment.trim() || media.files.length) && !media.recording;

  if (!ticketId) {
    return (
      <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-center bg-background p-8">
        <EmptyState
          icon={MessageSquare}
          title="Select a ticket"
          description="Choose a ticket from the list to view the conversation with support."
        />
      </div>
    );
  }

  if (isLoading || !ticket) {
    return (
      <div className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <PanelLoading label="Loading conversation…" />
      </div>
    );
  }

  const submitComment = () => {
    if (!ticketId || !canSend) return;
    const text = comment.trim();
    const files = media.files;
    setComment('');
    media.clearFiles();
    sendComment.mutate({ content: text, files });
  };

  const submitVoiceNote = async () => {
    if (!ticketId) return;
    const file = await media.finishRecording();
    if (!file) return;
    setComment('');
    media.clearFiles();
    sendComment.mutate({ content: '', files: [file] });
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-background overflow-hidden">
      <div className="shrink-0 border-b border-border bg-card/50 px-4 py-3">
        <p className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">
          #{ticket.ticketNumber}
        </p>
        <h2 className="mt-0.5 line-clamp-1 text-sm font-bold text-foreground">{ticket.title}</h2>
      </div>

      <ScrollArea className="flex-1 min-h-0 bg-muted/20 dark:bg-muted/10">
        <div className="space-y-2 p-4">
          {comments.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No messages yet. Send a message below and our team will reply here.
            </p>
          )}
          {grouped.map((group) => (
            <div key={group.date} className="space-y-2">
              <div className="sticky top-0 z-10 flex justify-center py-2">
                <span
                  className="rounded-lg bg-card/95 border border-border px-3 py-1 text-[11px] font-semibold text-muted-foreground shadow-sm backdrop-blur-sm"
                >
                  {group.date}
                </span>
              </div>
              {group.items.map((item) => (
                <PortalMessageBubble
                  key={item.id}
                  item={item}
                  ticketId={ticketId}
                  onVoiceListened={handleVoiceListened}
                />
              ))}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t border-border bg-card p-3">
        <input
          ref={media.fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            media.addFiles(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />

        {media.recording ? (
          <VoiceRecordingBar
            seconds={media.recordSeconds}
            paused={media.recordingPaused}
            waveformBars={media.waveformBars}
            onCancel={media.cancelRecording}
            onPauseToggle={media.toggleRecordingPause}
            onSend={submitVoiceNote}
          />
        ) : (
          <div
            className={cn(
              'flex items-center gap-1 rounded-2xl border border-border bg-background px-2 py-1.5 shadow-sm',
              'focus-within:ring-2 focus-within:ring-amber-500/30 focus-within:border-amber-500/40',
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
              title="Attach file"
              onClick={media.openFilePicker}
            >
              <Paperclip className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
              title="Record voice note"
              onClick={media.startRecording}
            >
              <Mic className="h-4 w-4" />
            </Button>

            <div className="min-w-0 flex-1 flex flex-col justify-center pl-1.5">
              {media.files.length > 0 && (
                <div className="mb-1 flex flex-wrap gap-1">
                  {media.files.map((file, index) => (
                    <span
                      key={`${file.name}-${index}`}
                      className="inline-flex max-w-[140px] items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <span className="truncate">
                        {file.type.startsWith('audio/') ? 'Voice note' : file.name}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 hover:text-foreground"
                        onClick={() => media.removeFile(index)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex min-h-[36px] items-center">
                <textarea
                  className="w-full resize-none bg-transparent py-0 text-sm leading-5 text-foreground placeholder:text-muted-foreground outline-none"
                  placeholder="Message"
                  rows={1}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`;
                  }}
                  onPaste={media.handlePaste}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      submitComment();
                    }
                  }}
                />
              </div>
            </div>

            <Button
              type="button"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full bg-amber-600 hover:bg-amber-700 text-white shadow-sm disabled:opacity-40"
              onClick={submitComment}
              disabled={!canSend}
              title="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
