export interface MentionUser {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export function extractMentionedUserIds(text: string): string[] {
  const matches = [...text.matchAll(/@\[([^\]]+)\]\(([^)]+)\)/g)];
  return [...new Set(matches.map((m) => m[2]))];
}

export function insertMention(displayName: string, userId: string): string {
  return `@[${displayName}](${userId}) `;
}

/** Active @-typing trigger before cursor (WhatsApp-style), not inside completed mentions. */
export function getMentionTrigger(
  text: string,
  cursor: number,
): { start: number; query: string } | null {
  const before = text.slice(0, cursor);
  const atIndex = before.lastIndexOf('@');
  if (atIndex === -1) return null;

  if (atIndex > 0 && !/[\s\n([{]/.test(before[atIndex - 1])) return null;

  const afterAt = before.slice(atIndex + 1);
  if (afterAt.startsWith('[') || afterAt.includes('\n')) return null;

  return { start: atIndex, query: afterAt };
}

export function applyMention(
  text: string,
  start: number,
  cursor: number,
  displayName: string,
  userId: string,
): { value: string; cursor: number } {
  const mention = insertMention(displayName, userId);
  const value = text.slice(0, start) + mention + text.slice(cursor);
  return { value, cursor: start + mention.length };
}

export function filterMentionUsers(users: MentionUser[], query: string): MentionUser[] {
  const q = query.trim().toLowerCase();
  if (!q) return users.slice(0, 12);
  return users
    .filter((user) => user.name.toLowerCase().includes(q))
    .slice(0, 12);
}

export type MentionPart =
  | { type: 'text'; value: string }
  | { type: 'mention'; name: string; id: string };

const MENTION_PATTERN = /@\[([^\]]+)\]\(([^)]+)\)/g;

export function parseMentionParts(content: string): MentionPart[] {
  const parts: MentionPart[] = [];
  let lastIndex = 0;

  for (const match of content.matchAll(MENTION_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push({ type: 'text', value: content.slice(lastIndex, index) });
    }
    parts.push({ type: 'mention', name: match[1], id: match[2] });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', value: content.slice(lastIndex) });
  }

  if (parts.length === 0 && content) {
    parts.push({ type: 'text', value: content });
  }

  return parts;
}
