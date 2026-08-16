import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useTicketTimeline,
  useAddComment,
  useAddInternalNote,
  useAssignTicket,
  useTicket,
  ticketKeys,
} from '@/features/tickets/hooks';
import { markVoiceNoteListened } from '@/lib/api/voice-listen';
import { useUsers } from '@/features/users/hooks';
import { MarkdownEditor } from '@/components/markdown/MarkdownEditor';
import { MentionContent } from '@/components/markdown/MentionContent';
import { CommentMediaAttachments } from '@/components/chat/CommentMediaAttachments';
import { ChatBubbleTextWithTime, ChatBubbleTimeOnly } from '@/components/chat/ChatBubbleTextWithTime';
import {
  ComposerMediaToolbar,
  PendingComposerFiles,
  useComposerMedia,
} from '@/components/chat/useComposerMedia';
import { VoiceRecordingBar } from '@/components/chat/VoiceRecordingBar';
import type { CommentMediaAttachment } from '@/lib/api/comment-media';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, getDisplayName } from '@/lib/utils/cn';
import { extractMentionedUserIds } from '@/lib/mentions';
import { shouldShowCommentText } from '@/lib/utils/message-content';
import { isOptimisticId } from '@/lib/optimistic/ids';
import { UserAvatar } from '@/components/ui/avatar';
import { AssignedAgentsBadge } from '@/features/tickets/components/AssignedAgentsBadge';
import { buildAssignedPeople } from '@/features/tickets/utils/assigned-people';
import type { TicketTimelineItem } from '@/features/tickets/types';
import { Lock, ChevronDown, MessageSquare, X } from 'lucide-react';

function formatTimeOnly(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function formatDateHeader(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';

  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
  const monthName = d.toLocaleDateString('en-US', { month: 'long' });
  const dayNum = d.getDate();
  const year = d.getFullYear();
  return `${dayNum}-${monthName}-${year} (${dayName})`;
}

function internalNotes(items: TicketTimelineItem[]) {
  return items.filter((item) => item.eventType === 'INTERNAL_NOTE_ADDED');
}

function clientComments(items: TicketTimelineItem[]) {
  return items.filter((item) =>
    ['COMMENT_ADDED', 'CUSTOMER_COMMENT_ADDED'].includes(item.eventType),
  );
}

function resolveActorAvatar(
  actor: TicketTimelineItem['actor'],
  agents: Array<{ id: string; avatarUrl?: string | null }>,
) {
  if (!actor) return null;
  return actor.avatarUrl ?? agents.find((agent) => agent.id === actor.id)?.avatarUrl ?? null;
}

function NoteBubble({
  item,
  variant,
  agents,
  ticketId,
  onVoiceListened,
}: {
  item: TicketTimelineItem;
  variant: 'internal' | 'client';
  agents: Array<{ id: string; avatarUrl?: string | null }>;
  ticketId: string;
  onVoiceListened?: (eventId: string) => Promise<void>;
}) {
  const text = String(item.metadata?.content ?? '');
  const attachments = (item.metadata?.attachments as CommentMediaAttachment[] | undefined) ?? [];
  const showText = shouldShowCommentText(text, attachments);
  const isCustomer = item.eventType === 'CUSTOMER_COMMENT_ADDED';
  const audioOnlyAttachments =
    attachments.length > 0 &&
    attachments.every((file) => file.mimeType.startsWith('audio/')) &&
    !showText;
  const authorName = isCustomer
    ? String(item.metadata?.customerName ?? 'Customer')
    : item.actor
      ? getDisplayName(item.actor.firstName, item.actor.lastName, item.actor.email)
      : 'Support';
  const timeOnly = formatTimeOnly(item.createdAt);
  const readByCustomer = item.metadata?.readByCustomerAt as string | undefined;
  const listenedByAgent = item.metadata?.listenedByAgentAt as string | undefined;
  const listenedByCustomer = item.metadata?.listenedByCustomerAt as string | undefined;
  const hasAudio = attachments.some((file) => file.mimeType.startsWith('audio/'));
  const actorAvatarUrl = resolveActorAvatar(item.actor, agents);
  const isPending = isOptimisticId(item.id);

  // Internal Notes: Same background as Agent comment bubble (Slate Card)
  if (variant === 'internal') {
    return (
      <div className={cn('rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-3.5 shadow-2xs space-y-1.5', isPending && 'opacity-80')}>
        <div className="flex items-center justify-between gap-2 text-xs border-b border-slate-200 dark:border-slate-700 pb-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
            <UserAvatar
              firstName={item.actor?.firstName}
              lastName={item.actor?.lastName}
              email={item.actor?.email}
              avatarUrl={actorAvatarUrl}
              className="h-5 w-5 text-[10px]"
            />
            <span>{authorName}</span>
          </div>
          <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
            {timeOnly}
          </span>
        </div>
        <div className="text-xs font-normal text-slate-900 dark:text-slate-100 leading-relaxed pt-0.5">
          {showText && <MentionContent content={text} mentionVariant="default" />}
          {attachments.length > 0 && (
            <CommentMediaAttachments
              ticketId={ticketId}
              attachments={attachments}
              isCustomerPortal={false}
              variant={isCustomer ? 'customer' : 'agent'}
            />
          )}
        </div>
      </div>
    );
  }

  // Client Comments: WhatsApp Web Style Chat Bubbles!
  // Right side = Customer Message (Rich Accent Bubble)
  // Left side = Agent Response (Slate Card Bubble)
  return (
    <div className={`flex w-full ${isCustomer ? 'justify-end' : 'justify-start'}`}>
      <div
        className={cn(
          'max-w-[78%] w-fit min-w-[3rem] rounded-2xl px-3.5 py-2 shadow-2xs border transition-opacity overflow-hidden',
          isCustomer
            ? 'rounded-tr-xs bg-amber-600 text-white border-amber-700'
            : 'rounded-tl-xs bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700',
          isPending && 'opacity-80',
        )}
      >
        {!isCustomer && (
          <p className="mb-0.5 text-[10px] font-medium leading-tight text-slate-500 dark:text-slate-400">
            {authorName}
          </p>
        )}

        {showText && (
          <ChatBubbleTextWithTime
            time={timeOnly}
            timeClassName={
              isCustomer ? 'text-amber-100/90' : 'text-slate-500 dark:text-slate-400'
            }
            showReadStatus={!isCustomer}
            read={Boolean(readByCustomer)}
            readVariant="agent"
            textClassName={cn(
              'text-[15px] leading-snug',
              isCustomer ? 'text-white' : 'text-slate-900 dark:text-slate-100',
              attachments.length > 0 && 'mb-1',
            )}
          >
            <MentionContent
              content={text}
              inline
              mentionVariant={isCustomer ? 'on-amber' : 'default'}
            />
          </ChatBubbleTextWithTime>
        )}

        {attachments.length > 0 && (
          <CommentMediaAttachments
            ticketId={ticketId}
            attachments={attachments}
            isCustomerPortal={false}
            variant={isCustomer ? 'customer' : 'agent'}
            messageTime={audioOnlyAttachments ? timeOnly : undefined}
            readAt={audioOnlyAttachments && !isCustomer ? readByCustomer : undefined}
            showReadStatus={audioOnlyAttachments && !isCustomer}
            listened={
              isCustomer ? Boolean(listenedByAgent) : Boolean(listenedByCustomer)
            }
            showListenStatus={hasAudio}
            markListenedOnPlay={isCustomer && hasAudio && !isPending}
            onMarkListened={
              isCustomer && hasAudio && !isPending
                ? () => onVoiceListened?.(item.id)
                : undefined
            }
          />
        )}

        {!showText && !audioOnlyAttachments && (
          <ChatBubbleTimeOnly
            time={timeOnly}
            className={isCustomer ? 'text-amber-100/90' : 'text-slate-500 dark:text-slate-400'}
            showReadStatus={!isCustomer}
            read={Boolean(readByCustomer)}
            readVariant="agent"
          />
        )}
      </div>
    </div>
  );
}

export function TicketNotesPanel({ ticketId }: { ticketId: string }) {
  const queryClient = useQueryClient();
  const { data: timeline = [] } = useTicketTimeline(ticketId);
  const { data: ticket } = useTicket(ticketId);
  const { data: usersData } = useUsers();
  const addComment = useAddComment(ticketId);
  const addNote = useAddInternalNote(ticketId);
  const assignTicket = useAssignTicket(ticketId);

  const handleVoiceListened = async (eventId: string) => {
    if (isOptimisticId(eventId)) return;
    await markVoiceNoteListened(ticketId, eventId, false);
    await queryClient.invalidateQueries({ queryKey: ticketKeys.timeline(ticketId) });
  };

  const [internalContent, setInternalContent] = useState('');
  const [clientContent, setClientContent] = useState('');

  const internalMedia = useComposerMedia();
  const clientMedia = useComposerMedia();

  // Collapsible Editors State
  const [showInternalEditor, setShowInternalEditor] = useState(false);
  const [showClientEditor, setShowClientEditor] = useState(false);

  const agents = usersData?.data.filter((u) => u.status === 'ACTIVE') ?? [];
  const mentionUsers = useMemo(
    () =>
      agents.map((u) => ({
        id: u.id,
        name: getDisplayName(u.firstName, u.lastName, u.email),
        avatarUrl: u.avatarUrl,
      })),
    [agents],
  );
  const internalItems = internalNotes(timeline);
  const clientItems = clientComments(timeline);

  const submitInternal = () => {
    const text = internalContent.trim();
    if (!text && internalMedia.files.length === 0) return;

    const mentionedIds = extractMentionedUserIds(text);
    const files = internalMedia.files;
    setInternalContent('');
    internalMedia.clearFiles();
    setShowInternalEditor(false);

    addNote.mutate(
      { content: text, files },
      {
        onSuccess: () => {
          for (const userId of mentionedIds) {
            assignTicket.mutate({ userId });
          }
        },
      },
    );
  };

  const submitClient = () => {
    const text = clientContent.trim();
    if (!text && clientMedia.files.length === 0) return;

    const files = clientMedia.files;
    setClientContent('');
    clientMedia.clearFiles();
    setShowClientEditor(false);
    addComment.mutate({ content: text, files });
  };

  const submitClientVoice = async () => {
    const file = await clientMedia.finishRecording();
    if (!file) return;
    setClientContent('');
    clientMedia.clearFiles();
    setShowClientEditor(false);
    addComment.mutate({ content: '', files: [file] });
  };

  const canSubmitInternal =
    Boolean(internalContent.trim() || internalMedia.files.length) && !internalMedia.recording;
  const canSubmitClient =
    Boolean(clientContent.trim() || clientMedia.files.length) && !clientMedia.recording;

  const [sectionHovered, setSectionHovered] = useState(false);

  const openInternalEditor = useCallback(() => {
    setShowInternalEditor(true);
    setShowClientEditor(false);
  }, []);

  const openClientEditor = useCallback(() => {
    setShowClientEditor(true);
    setShowInternalEditor(false);
  }, []);

  const toggleInternalEditor = useCallback(() => {
    setShowInternalEditor((prev) => {
      const next = !prev;
      if (next) setShowClientEditor(false);
      return next;
    });
  }, []);

  const toggleClientEditor = useCallback(() => {
    setShowClientEditor((prev) => {
      const next = !prev;
      if (next) setShowInternalEditor(false);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!sectionHovered) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;

      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        openInternalEditor();
      } else if (key === 'c') {
        e.preventDefault();
        openClientEditor();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionHovered, openInternalEditor, openClientEditor]);

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onMouseEnter={() => setSectionHovered(true)}
      onMouseLeave={() => setSectionHovered(false)}
    >
      {/* Sticky action bar — stays visible while notes scroll */}
      <div className="shrink-0 z-10 border-b border-border bg-card/95 backdrop-blur-sm p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`h-9 px-3.5 text-xs font-semibold gap-2 rounded-xl transition-all cursor-pointer ${
              showInternalEditor
                ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600 shadow-xs'
                : 'bg-background hover:bg-muted text-foreground border-border'
            }`}
            onClick={toggleInternalEditor}
          >
            <span className={showInternalEditor ? 'text-white font-semibold' : ''}>
              {showInternalEditor ? 'Close Internal Note' : '+ Add Internal Note'}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showInternalEditor ? 'rotate-180 text-white' : ''}`}
            />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`h-9 px-3.5 text-xs font-semibold gap-2 rounded-xl transition-all cursor-pointer ${
              showClientEditor
                ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600 shadow-xs'
                : 'bg-background hover:bg-muted text-foreground border-border'
            }`}
            onClick={toggleClientEditor}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span className={showClientEditor ? 'text-white font-semibold' : ''}>
              {showClientEditor ? 'Close Client Reply' : '+ Message for Client'}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showClientEditor ? 'rotate-180 text-white' : ''}`}
            />
          </Button>

          <div className="ml-auto" onClick={(e) => e.stopPropagation()}>
            <AssignedAgentsBadge
              people={buildAssignedPeople(ticket?.assignee, ticket?.participants, ticket?.createdBy)}
              size="sm"
              showName
            />
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="space-y-5 p-4">
          {showInternalEditor && (
            <div className="rounded-xl border border-amber-500/50 bg-card p-4 space-y-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <p className="text-xs font-bold text-foreground">
                  <span>Add Internal Note (Team Only)</span>
                </p>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                  onClick={() => setShowInternalEditor(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <PendingComposerFiles media={internalMedia} />

              <MarkdownEditor
                value={internalContent}
                onChange={setInternalContent}
                placeholder="Internal note (markdown) — type @ to mention employee"
                onPaste={internalMedia.handlePaste}
                disabled={internalMedia.recording}
                mentionUsers={mentionUsers}
                extraToolbarSlot={
                  <ComposerMediaToolbar
                    media={internalMedia}
                  />
                }
              />

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 px-3.5 text-xs font-medium"
                  onClick={() => setShowInternalEditor(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={submitInternal}
                  disabled={!canSubmitInternal}
                  className="h-9 px-4 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
                >
                  Send Internal Note
                </Button>
              </div>
            </div>
          )}

          {/* Collapsible Client Message Editor Box */}
          {showClientEditor && (
            <div className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <p className="text-xs font-bold text-foreground flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Message for Client (Visible in Portal)</span>
                </p>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                  onClick={() => setShowClientEditor(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <PendingComposerFiles media={clientMedia} />

              {clientMedia.recording ? (
                <VoiceRecordingBar
                  seconds={clientMedia.recordSeconds}
                  paused={clientMedia.recordingPaused}
                  waveformBars={clientMedia.waveformBars}
                  onCancel={clientMedia.cancelRecording}
                  onPauseToggle={clientMedia.toggleRecordingPause}
                  onSend={submitClientVoice}
                />
              ) : (
                <MarkdownEditor
                  value={clientContent}
                  onChange={setClientContent}
                  placeholder="Reply to customer — type @ to mention a teammate..."
                  onPaste={clientMedia.handlePaste}
                  mentionUsers={mentionUsers}
                  extraToolbarSlot={<ComposerMediaToolbar media={clientMedia} />}
                />
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 px-3.5 text-xs font-medium"
                  onClick={() => setShowClientEditor(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={submitClient}
                  disabled={!canSubmitClient}
                  className="h-9 px-4 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
                >
                  Send to client
                </Button>
              </div>
            </div>
          )}

          {/* Internal Notes Display */}
          <section>
            <h3 className="mb-1 text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Internal notes
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">Team only — customer cannot see these.</p>
            <div className="space-y-3">
              {internalItems.length === 0 && (
                <p className="text-xs text-muted-foreground italic">No internal notes yet.</p>
              )}
              {internalItems.length > 0 &&
                (() => {
                  let lastDateHeader = '';
                  return internalItems.map((item) => {
                    const dateHeader = formatDateHeader(item.createdAt);
                    const showHeader = dateHeader !== lastDateHeader;
                    if (showHeader) lastDateHeader = dateHeader;

                    return (
                      <div key={item.id} className="space-y-3">
                        {showHeader && (
                          <div className="flex justify-center my-3">
                            <span className="rounded-lg bg-muted/90 border border-border px-3.5 py-1 text-[11px] font-semibold text-foreground shadow-2xs">
                              {dateHeader}
                            </span>
                          </div>
                        )}
                        <NoteBubble item={item} variant="internal" agents={agents} ticketId={ticketId} />
                      </div>
                    );
                  });
                })()}
            </div>
          </section>

          {/* Client Comments Display with Centered WhatsApp Date Dividers */}
          <section className="border-t border-border pt-4">
            <h3 className="mb-1 text-sm font-semibold text-foreground">Client comments</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              Visible to customer in their portal. Customer replies appear here too.
            </p>
            <div className="space-y-3">
              {clientItems.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No client messages yet.</p>
              ) : (
                (() => {
                  let lastDateHeader = '';
                  return clientItems.map((item) => {
                    const dateHeader = formatDateHeader(item.createdAt);
                    const showHeader = dateHeader !== lastDateHeader;
                    if (showHeader) lastDateHeader = dateHeader;

                    return (
                      <div key={item.id} className="space-y-3">
                        {showHeader && (
                          <div className="flex justify-center my-3">
                            <span className="rounded-lg bg-muted/90 border border-border px-3.5 py-1 text-[11px] font-semibold text-foreground shadow-2xs">
                              {dateHeader}
                            </span>
                          </div>
                        )}
                        <NoteBubble
                          item={item}
                          variant="client"
                          agents={agents}
                          ticketId={ticketId}
                          onVoiceListened={handleVoiceListened}
                        />
                      </div>
                    );
                  });
                })()
              )}
            </div>
          </section>
        </div>
      </ScrollArea>
    </div>
  );
}
