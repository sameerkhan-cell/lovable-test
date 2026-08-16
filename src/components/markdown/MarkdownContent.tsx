import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils/cn';
import { blockMarkdownComponents, markdownProseClass } from './markdownComponents';

export function MarkdownContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn(markdownProseClass, className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={blockMarkdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
