import { Trash2, Pause, Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AudioWaveform } from './AudioWaveform';
import { cn } from '@/lib/utils/cn';

function formatRecordTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function VoiceRecordingBar({
  seconds,
  paused,
  waveformBars,
  onCancel,
  onPauseToggle,
  onSend,
  className,
}: {
  seconds: number;
  paused: boolean;
  waveformBars: number[];
  onCancel: () => void;
  onPauseToggle: () => void;
  onSend: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-1 items-center gap-2 rounded-2xl bg-slate-800 px-2 py-2 text-white shadow-sm dark:bg-[#1f2c34]',
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 rounded-full text-white/90 hover:bg-white/10 hover:text-white"
        onClick={onCancel}
        title="Delete recording"
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <span className="inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-400" />

      <span className="shrink-0 text-sm font-medium tabular-nums text-white">
        {formatRecordTime(seconds)}
      </span>

      <div className="min-w-0 flex-1 px-1">
        <AudioWaveform
          bars={waveformBars}
          progress={paused ? 0 : 1}
          variant="agent"
          className="opacity-90"
        />
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 rounded-full text-rose-300 hover:bg-white/10 hover:text-rose-200"
        onClick={onPauseToggle}
        title={paused ? 'Resume recording' : 'Pause recording'}
      >
        <Pause className={cn('h-4 w-4', paused && 'opacity-60')} />
      </Button>

      <Button
        type="button"
        size="icon"
        className="h-10 w-10 shrink-0 rounded-full bg-white text-slate-900 hover:bg-white/90 shadow-sm"
        onClick={onSend}
        title="Send voice note"
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function VoiceNoteAvatarBadge({
  variant,
  listened = false,
}: {
  variant: 'customer' | 'agent';
  listened?: boolean;
}) {
  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full',
          variant === 'customer' ? 'bg-amber-800/80' : 'bg-slate-600 dark:bg-slate-700',
        )}
      >
        <User
          className={cn(
            'h-5 w-5',
            variant === 'customer' ? 'text-amber-200' : 'text-slate-300',
          )}
        />
      </div>
      <span
        className={cn(
          'absolute -bottom-0.5 -left-0.5 flex h-4 w-4 items-center justify-center rounded-full',
          listened
            ? 'bg-[#25D366] text-white'
            : variant === 'customer'
              ? 'bg-white text-amber-700'
              : 'bg-slate-400 text-white dark:bg-slate-500',
        )}
      >
        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor" aria-hidden>
          <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V19H8a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-3v-1.08A7 7 0 0 0 17 11z" />
        </svg>
      </span>
    </div>
  );
}
