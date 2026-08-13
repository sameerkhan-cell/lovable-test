export function extractMentionedUserIds(text: string): string[] {
  const matches = [...text.matchAll(/@\[([^\]]+)\]\(([^)]+)\)/g)];
  return [...new Set(matches.map((m) => m[2]))];
}

export function insertMention(displayName: string, userId: string): string {
  return `@[${displayName}](${userId}) `;
}
