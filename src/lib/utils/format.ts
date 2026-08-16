export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatSlaRemaining(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Breached';
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) return `${hours}:${String(mins).padStart(2, '0')} remaining`;
  return `${mins}m remaining`;
}

export function channelLabel(channel: string): string {
  if (!channel) return 'Direct Ticket';
  const map: Record<string, string> = {
    WHATSAPP: 'WhatsApp',
    EMAIL: 'Email',
    WEB: 'Web Chat',
    WEBCHAT: 'Web Chat',
    PHONE: 'Phone',
    API: 'Direct Ticket',
    DIRECT: 'Direct Ticket',
  };
  return map[channel.toUpperCase()] ?? channel;
}

export function formatDuration(ms: number | null | undefined): string {
  if (ms == null || ms < 0) return '—';
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m`;
  return '< 1m';
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = formatDisplayDate(iso);
  const time = formatDisplayTime(iso);
  if (date === '—' || time === '—') return '—';
  return `${date} ${time}`;
}

/** e.g. 17-August-2026 */
export function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';

  const day = d.getDate();
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const month = months[d.getMonth()];
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
}

/** e.g. 1:51 AM */
export function formatDisplayTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';

  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  return `${hours}:${minutes} ${ampm}`;
}

/** Readable client IP (strips ::ffff: prefix from IPv4-mapped IPv6). */
export function formatClientIp(ip: string | null | undefined): string {
  if (!ip?.trim()) return '—';

  let value = ip.trim();
  if (value.startsWith('::ffff:')) {
    value = value.slice('::ffff:'.length);
  }
  if (value === '::1') return '127.0.0.1';

  const zoneIndex = value.indexOf('%');
  if (zoneIndex > -1) {
    value = value.slice(0, zoneIndex);
  }

  return value;
}

/** Short device label from browser user-agent string. */
export function formatDeviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent?.trim()) return 'Unknown device';

  const ua = userAgent;
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux';
  if (/CrOS/i.test(ua)) return 'Chromebook';
  return 'Web browser';
}

export function attachmentIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '📎';
  if (mimeType.startsWith('audio/')) return '🎵';
  if (mimeType.startsWith('video/')) return '🎬';
  if (mimeType.includes('pdf')) return '📄';
  return '📎';
}
