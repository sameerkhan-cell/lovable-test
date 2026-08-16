import { useEffect, useMemo, useRef, useState } from 'react';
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
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils/cn';
import { filterMentionUsers, type MentionUser } from '@/lib/mentions';
import {
  buildEditorContent,
  execEditorCommand,
  getMentionTriggerFromSelection,
  insertMentionChip,
  insertTextAtCursor,
  serializeEditor,
} from './editorContent';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  mentionSlot?: React.ReactNode;
  extraToolbarSlot?: React.ReactNode;
  onPaste?: (event: React.ClipboardEvent<HTMLDivElement>) => void;
  disabled?: boolean;
  mentionUsers?: MentionUser[];
};

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  minHeight = '120px',
  mentionSlot,
  extraToolbarSlot,
  onPaste,
  disabled = false,
  mentionUsers = [],
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastSerializedRef = useRef(value);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');
  const [editorTrigger, setEditorTrigger] = useState<{
    textNode: Text;
    start: number;
    query: string;
  } | null>(null);

  const mentionSuggestions = useMemo(() => {
    if (!editorTrigger || !mentionUsers.length) return [];
    return filterMentionUsers(mentionUsers, activeQuery);
  }, [editorTrigger, activeQuery, mentionUsers]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastSerializedRef.current) {
      buildEditorContent(el, value);
      lastSerializedRef.current = value;
    }
  }, [value]);

  const commitEditor = () => {
    const el = editorRef.current;
    if (!el) return;
    const next = serializeEditor(el);
    lastSerializedRef.current = next;
    onChange(next);
    return next;
  };

  const syncMentionState = () => {
    const el = editorRef.current;
    if (!el || !mentionUsers.length) {
      setEditorTrigger(null);
      setActiveQuery('');
      setMentionOpen(false);
      return;
    }

    const trigger = getMentionTriggerFromSelection(el);
    if (!trigger) {
      setEditorTrigger(null);
      setActiveQuery('');
      setMentionOpen(false);
      return;
    }

    const suggestions = filterMentionUsers(mentionUsers, trigger.query);
    setEditorTrigger(trigger);
    setActiveQuery(trigger.query);
    setMentionOpen(suggestions.length > 0);
    setMentionIndex(0);
  };

  const handleInput = () => {
    commitEditor();
    syncMentionState();
  };

  const selectMention = (user: MentionUser) => {
    const el = editorRef.current;
    if (!el || !editorTrigger) return;

    const next = insertMentionChip(el, editorTrigger, user);
    lastSerializedRef.current = next;
    onChange(next);
    setMentionOpen(false);
    setEditorTrigger(null);
    setActiveQuery('');
  };

  const runTool = (action: () => void) => {
    const el = editorRef.current;
    if (!el || disabled) return;
    el.focus();
    action();
    handleInput();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey) {
      const key = event.key.toLowerCase();
      if (key === 'b') {
        event.preventDefault();
        runTool(() => execEditorCommand('bold'));
        return;
      }
      if (key === 'i') {
        event.preventDefault();
        runTool(() => execEditorCommand('italic'));
        return;
      }
    }

    if (!mentionOpen || !mentionSuggestions.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setMentionIndex((i) => (i + 1) % mentionSuggestions.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setMentionIndex((i) => (i - 1 + mentionSuggestions.length) % mentionSuggestions.length);
      return;
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      selectMention(mentionSuggestions[mentionIndex]);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setMentionOpen(false);
    }
  };

  const tools = [
    {
      icon: Heading1,
      title: 'Heading',
      action: () => runTool(() => insertTextAtCursor(editorRef.current!, '# ')),
    },
    {
      icon: Heading2,
      title: 'Subheading',
      action: () => runTool(() => insertTextAtCursor(editorRef.current!, '## ')),
    },
    {
      icon: Bold,
      title: 'Bold (Ctrl+B)',
      action: () => runTool(() => execEditorCommand('bold')),
    },
    {
      icon: Italic,
      title: 'Italic (Ctrl+I)',
      action: () => runTool(() => execEditorCommand('italic')),
    },
    {
      icon: List,
      title: 'Bullet list',
      action: () => runTool(() => insertTextAtCursor(editorRef.current!, '- ')),
    },
    {
      icon: ListOrdered,
      title: 'Numbered list',
      action: () => runTool(() => insertTextAtCursor(editorRef.current!, '1. ')),
    },
    {
      icon: Code,
      title: 'Code block',
      action: () => runTool(() => insertTextAtCursor(editorRef.current!, '```\ncode\n```')),
    },
    {
      icon: Image,
      title: 'Image',
      action: () =>
        runTool(() =>
          insertTextAtCursor(editorRef.current!, '![alt](https://example.com/image.png)'),
        ),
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
              disabled={disabled}
              onMouseDown={(e) => {
                e.preventDefault();
                tool.action();
              }}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
        {extraToolbarSlot}
        {mentionSlot}
      </div>

      <div className="relative">
        {mentionOpen && mentionSuggestions.length > 0 && (
          <div
            className="absolute bottom-full left-0 z-50 mb-1 w-full max-h-52 overflow-y-auto rounded-lg border border-border bg-card shadow-lg"
          >
            {mentionSuggestions.map((user, index) => (
              <button
                key={user.id}
                type="button"
                className={cn(
                  'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors',
                  index === mentionIndex
                    ? 'bg-amber-50 text-foreground dark:bg-amber-950/40'
                    : 'hover:bg-muted/60',
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectMention(user);
                }}
                onMouseEnter={() => setMentionIndex(index)}
              >
                <Avatar
                  name={user.name}
                  src={user.avatarUrl}
                  className="h-7 w-7 text-[10px]"
                />
                <span className="truncate font-medium">{user.name}</span>
              </button>
            ))}
          </div>
        )}

        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          contentEditable={!disabled}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onKeyUp={syncMentionState}
          onClick={syncMentionState}
          onPaste={onPaste}
          className={cn(
            'w-full resize-y overflow-auto rounded-b-lg bg-transparent px-3 py-2 text-sm outline-none',
            'empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]',
            disabled && 'pointer-events-none opacity-60',
          )}
          style={{ minHeight }}
        />
      </div>
    </div>
  );
}
