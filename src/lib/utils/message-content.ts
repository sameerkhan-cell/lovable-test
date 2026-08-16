import type { CommentMediaAttachment } from '@/lib/api/comment-media';

/** Hide stray composer text when the message is essentially a voice note. */
export function shouldShowCommentText(
  content: string | null | undefined,
  attachments: CommentMediaAttachment[] = [],
): boolean {
  const trimmed = (content ?? '').trim();
  if (!trimmed) return false;

  const onlyAudio =
    attachments.length > 0 &&
    attachments.every((file) => file.mimeType.startsWith('audio/'));

  if (!onlyAudio) return true;

  const lettersOnly = trimmed.replace(/[^a-zA-Z]/g, '');
  if (lettersOnly.length < 6) return false;

  return true;
}
