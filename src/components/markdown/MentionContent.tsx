import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils/cn';
import { parseMentionParts } from '@/lib/mentions';
import {
  blockMarkdownComponents,
  inlineMarkdownComponents,
  markdownProseClass,
} from './markdownComponents';

function MentionChip({
  name,
  variant,
}: {
  name: string;
  variant: 'default' | 'on-dark' | 'on-amber';
}) {
  return (
    <span
      className={cn(
        'mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-none',
        variant === 'on-amber' && 'bg-white/25 text-white',
        variant === 'on-dark' && 'bg-sky-400/25 text-sky-100',
        variant === 'default' && 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
      )}
    >
      @{name}
    </span>
  );
}

function InlineMarkdown({ content }: { content: string }) {
  if (!content.trim()) return null;

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={inlineMarkdownComponents}>
      {content}
    </ReactMarkdown>
  );
}

export function MentionContent({
  content,
  className,
  mentionVariant = 'default',
  inline = false,
}: {
  content: string;
  className?: string;
  mentionVariant?: 'default' | 'on-dark' | 'on-amber';
  inline?: boolean;
}) {
  const parts = parseMentionParts(content);
  const inlineClass = inline
    ? 'inline break-words leading-snug [&_p]:inline [&_p]:my-0 [&_ul]:inline [&_ol]:inline [&_li]:inline'
    : '';

  if (parts.length === 1 && parts[0].type === 'text') {
    const Tag = inline ? 'span' : 'div';
    return (
      <Tag className={cn(inlineClass, markdownProseClass, inline && 'prose-p:my-0', className)}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={inline ? inlineMarkdownComponents : blockMarkdownComponents}
        >
          {content}
        </ReactMarkdown>
      </Tag>
    );
  }

  const Tag = inline ? 'span' : 'div';
  return (
    <Tag
      className={cn(
        inline ? inlineClass : 'text-sm leading-relaxed break-words',
        markdownProseClass,
        className,
      )}
    >
      {parts.map((part, index) => {
        if (part.type === 'mention') {
          return (
            <MentionChip key={`mention-${index}`} name={part.name} variant={mentionVariant} />
          );
        }
        return <InlineMarkdown key={`text-${index}`} content={part.value} />;
      })}
    </Tag>
  );
}
