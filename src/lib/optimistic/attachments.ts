import type { CommentMediaAttachment } from '@/lib/api/comment-media';
import { createOptimisticId } from './ids';

export function buildOptimisticAttachments(files: File[]): CommentMediaAttachment[] {
  return files.map((file) => ({
    id: createOptimisticId('optimistic-file'),
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
  }));
}
