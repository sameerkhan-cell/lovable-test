import type { MentionUser } from '@/lib/mentions';
import { parseMentionParts } from '@/lib/mentions';

export function createMentionChip(name: string, id: string): HTMLSpanElement {
  const chip = document.createElement('span');
  chip.contentEditable = 'false';
  chip.dataset.mentionId = id;
  chip.dataset.mentionName = name;
  chip.className =
    'mx-0.5 inline-flex items-center rounded-md bg-sky-100 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-sky-800 align-middle select-none';
  chip.textContent = `@${name}`;
  return chip;
}

function appendInlineMarkdown(parent: HTMLElement, text: string) {
  if (!text) return;

  const pattern =
    /(\*\*[^*]+\*\*|\*[^*]+\*|```[\s\S]*?```|^#{1,2}\s.+$|^\d+\.\s.+$|^-\s.+$)/gm;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const re = new RegExp(pattern.source, pattern.flags);
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      const strong = document.createElement('strong');
      strong.textContent = token.slice(2, -2);
      parent.appendChild(strong);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const em = document.createElement('em');
      em.textContent = token.slice(1, -1);
      parent.appendChild(em);
    } else if (token.startsWith('```')) {
      const pre = document.createElement('pre');
      pre.className = 'my-1 overflow-x-auto rounded bg-muted p-2 text-xs';
      pre.textContent = token.slice(3, -3).trim();
      parent.appendChild(pre);
    } else if (token.startsWith('#')) {
      const heading = document.createElement('div');
      heading.className = token.startsWith('##') ? 'text-sm font-bold' : 'text-base font-bold';
      heading.textContent = token.replace(/^#{1,2}\s+/, '');
      parent.appendChild(heading);
    } else if (token.startsWith('- ') || /^\d+\.\s/.test(token)) {
      const line = document.createElement('div');
      line.className = 'pl-4';
      line.textContent = token;
      parent.appendChild(line);
    } else {
      parent.appendChild(document.createTextNode(token));
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

export function buildEditorContent(container: HTMLElement, value: string) {
  container.innerHTML = '';
  const parts = parseMentionParts(value);

  for (const part of parts) {
    if (part.type === 'mention') {
      container.appendChild(createMentionChip(part.name, part.id));
      container.appendChild(document.createTextNode(' '));
    } else {
      const lines = part.value.split('\n');
      lines.forEach((line, index) => {
        if (index > 0) container.appendChild(document.createElement('br'));
        if (line) appendInlineMarkdown(container, line);
      });
    }
  }
}

export function serializeEditor(container: HTMLElement): string {
  let result = '';

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      result += node.textContent ?? '';
      return;
    }

    if (!(node instanceof HTMLElement)) return;

    if (node.dataset.mentionId && node.dataset.mentionName) {
      result += `@[${node.dataset.mentionName}](${node.dataset.mentionId})`;
      return;
    }

    const tag = node.tagName;
    if (tag === 'STRONG' || tag === 'B') {
      result += '**';
      node.childNodes.forEach(walk);
      result += '**';
      return;
    }
    if (tag === 'EM' || tag === 'I') {
      result += '*';
      node.childNodes.forEach(walk);
      result += '*';
      return;
    }
    if (tag === 'BR') {
      result += '\n';
      return;
    }
    if (tag === 'PRE') {
      result += `\n\`\`\`\n${node.textContent ?? ''}\n\`\`\``;
      return;
    }
    if (tag === 'DIV' && node.className.includes('font-bold')) {
      const isH1 = node.className.includes('text-base');
      result += `${isH1 ? '# ' : '## '}${node.textContent ?? ''}\n`;
      return;
    }

    node.childNodes.forEach(walk);
  };

  container.childNodes.forEach(walk);
  return result;
}

export function getMentionTriggerFromSelection(
  container: HTMLElement,
): { textNode: Text; start: number; query: string } | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  const range = selection.getRangeAt(0);
  if (!container.contains(range.startContainer)) return null;

  let textNode: Text | null = null;
  let offset = 0;

  if (range.startContainer.nodeType === Node.TEXT_NODE) {
    textNode = range.startContainer as Text;
    offset = range.startOffset;
  } else {
    return null;
  }

  const textBefore = (textNode.textContent ?? '').slice(0, offset);
  const atIndex = textBefore.lastIndexOf('@');
  if (atIndex === -1) return null;
  if (atIndex > 0 && !/[\s\n([{]/.test(textBefore[atIndex - 1])) return null;

  const query = textBefore.slice(atIndex + 1);
  if (query.includes('\n')) return null;

  return { textNode, start: atIndex, query };
}

export function insertMentionChip(
  container: HTMLElement,
  trigger: { textNode: Text; start: number; query: string },
  user: MentionUser,
): string {
  const text = trigger.textNode.textContent ?? '';
  const selection = window.getSelection();
  const cursorOffset =
    selection?.rangeCount ? selection.getRangeAt(0).startOffset : text.length;

  const before = text.slice(0, trigger.start);
  const after = text.slice(cursorOffset);
  const parent = trigger.textNode.parentNode;
  if (!parent) return serializeEditor(container);

  const chip = createMentionChip(user.name, user.id);
  const space = document.createTextNode(' ');

  if (before) parent.insertBefore(document.createTextNode(before), trigger.textNode);
  parent.insertBefore(chip, trigger.textNode);
  parent.insertBefore(space, trigger.textNode);
  if (after) parent.insertBefore(document.createTextNode(after), trigger.textNode);
  parent.removeChild(trigger.textNode);

  const newRange = document.createRange();
  newRange.setStartAfter(space);
  newRange.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(newRange);

  return serializeEditor(container);
}

export function execEditorCommand(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function insertTextAtCursor(container: HTMLElement, text: string) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    container.appendChild(document.createTextNode(text));
    return;
  }

  const range = selection.getRangeAt(0);
  range.deleteContents();
  range.insertNode(document.createTextNode(text));
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}
