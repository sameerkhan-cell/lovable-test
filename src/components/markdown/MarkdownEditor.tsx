import { useRef } from 'react';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Image,
  Italic,
  List,
  ListOrdered,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  mentionSlot?: React.ReactNode;
};

function wrapSelection(
  textarea: HTMLTextAreaElement,
  before: string,
  after = '',
  placeholder = 'text',
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.slice(start, end) || placeholder;
  const next = textarea.value.slice(0, start) + before + selected + after + textarea.value.slice(end);
  return { next, cursor: start + before.length + selected.length + after.length };
}

function insertLinePrefix(textarea: HTMLTextAreaElement, prefix: string) {
  const start = textarea.selectionStart;
  const lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
  const next =
    textarea.value.slice(0, lineStart) + prefix + textarea.value.slice(lineStart);
  return { next, cursor: start + prefix.length };
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  minHeight = '120px',
  mentionSlot,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const apply = (fn: (el: HTMLTextAreaElement) => { next: string; cursor: number }) => {
    const el = ref.current;
    if (!el) return;
    const { next, cursor } = fn(el);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  const tools = [
    {
      icon: Heading1,
      title: 'Heading',
      action: () => apply((el) => insertLinePrefix(el, '# ')),
    },
    {
      icon: Heading2,
      title: 'Subheading',
      action: () => apply((el) => insertLinePrefix(el, '## ')),
    },
    {
      icon: Bold,
      title: 'Bold',
      action: () => apply((el) => wrapSelection(el, '**', '**', 'bold')),
    },
    {
      icon: Italic,
      title: 'Italic',
      action: () => apply((el) => wrapSelection(el, '_', '_', 'italic')),
    },
    {
      icon: List,
      title: 'Bullet list',
      action: () => apply((el) => insertLinePrefix(el, '- ')),
    },
    {
      icon: ListOrdered,
      title: 'Numbered list',
      action: () => apply((el) => insertLinePrefix(el, '1. ')),
    },
    {
      icon: Code,
      title: 'Code block',
      action: () => apply((el) => wrapSelection(el, '```\n', '\n```', 'code')),
    },
    {
      icon: Image,
      title: 'Image',
      action: () =>
        apply((el) => wrapSelection(el, '![alt](', ')', 'https://example.com/image.png')),
    },
  ];

  return (
    <div className="space-y-2 rounded-lg border border-border bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Button
              key={tool.title}
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              title={tool.title}
              onClick={tool.action}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
        {mentionSlot}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full resize-y rounded-b-lg bg-transparent px-3 py-2 text-sm outline-none',
        )}
        style={{ minHeight }}
      />
    </div>
  );
}
