import type { TicketTimelineItem } from '../types';
import { formatRelativeTime, getDisplayName } from '@/lib/utils/cn';
import { MarkdownContent } from '@/components/markdown/MarkdownContent';

export function TicketTimeline({ items }: { items: TicketTimelineItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No timeline events yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const content = item.metadata?.content;
        const isNote =
          item.eventType === 'INTERNAL_NOTE_ADDED' || item.eventType === 'COMMENT_ADDED';

        return (
          <div key={item.id} className="rounded-lg border border-border bg-card p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="font-medium">{item.eventType.replaceAll('_', ' ')}</div>
              <div className="text-[10px] text-muted-foreground">
                {formatRelativeTime(item.createdAt)}
              </div>
            </div>
            {item.actor && (
              <div className="mt-1 text-xs text-muted-foreground">
                {getDisplayName(item.actor.firstName, item.actor.lastName, item.actor.email)}
              </div>
            )}
            {isNote && typeof content === 'string' ? (
              <div className="mt-2">
                <MarkdownContent content={content} />
              </div>
            ) : item.metadata && Object.keys(item.metadata).length > 0 && !isNote ? (
              <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 text-[10px] text-muted-foreground">
                {JSON.stringify(item.metadata, null, 2)}
              </pre>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
