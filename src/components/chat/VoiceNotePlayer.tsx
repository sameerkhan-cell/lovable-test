import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { AudioWaveform, generateWaveformPattern } from './AudioWaveform';
import { VoiceNoteAvatarBadge } from './VoiceRecordingBar';
import { MessageReadStatus } from './MessageReadStatus';
import { cn } from '@/lib/utils/cn';

function formatSecs(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function VoiceNotePlayer({
  src,
  variant,
  className,
  loading,
  timestamp,
  showAvatar = true,
  readAt,
  showReadStatus,
  listened = false,
  showListenStatus = false,
  markListenedOnPlay = false,
  onMarkListened,
}: {
  src: string | null;
  variant: 'customer' | 'agent';
  className?: string;
  loading?: boolean;
  timestamp?: string;
  showAvatar?: boolean;
  readAt?: string | null;
  showReadStatus?: boolean;
  listened?: boolean;
  showListenStatus?: boolean;
  markListenedOnPlay?: boolean;
  onMarkListened?: () => void | Promise<void>;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const markedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [localListened, setLocalListened] = useState(listened);
  const waveformPattern = useMemo(() => generateWaveformPattern(7), []);

  useEffect(() => {
    setLocalListened(listened);
    if (listened) markedRef.current = true;
  }, [listened]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    setPlaying(false);
    setCurrent(0);
    setDuration(0);

    const onTime = () => setCurrent(audio.currentTime);
    const onMeta = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnd);

    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnd);
    };
  }, [src]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
      if (markListenedOnPlay && !markedRef.current) {
        markedRef.current = true;
        setLocalListened(true);
        await onMarkListened?.();
      }
    } catch {
      // Playback blocked or failed
    }
  };

  const onSeek = (ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = ratio * duration;
  };

  if (loading || !src) {
    return (
      <div
        className={cn(
          'flex min-w-[220px] items-center gap-2 py-1 text-xs opacity-80',
          variant === 'customer' ? 'text-amber-50' : 'text-muted-foreground',
          className,
        )}
      >
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        <span>Loading…</span>
      </div>
    );
  }

  const progress = duration > 0 ? current / duration : 0;
  const displayTime = playing || current > 0 ? formatSecs(current) : formatSecs(duration);
  const micListened = showListenStatus && localListened;

  return (
    <div className={cn('min-w-[220px] max-w-[280px]', className)}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center transition-colors',
            variant === 'customer' ? 'text-white' : 'text-slate-200',
          )}
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        >
          {playing ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <AudioWaveform
            bars={waveformPattern}
            progress={progress}
            onSeek={duration > 0 ? onSeek : undefined}
            variant={variant}
            listened={micListened}
          />
          <p
            className={cn(
              'mt-0.5 text-[11px] font-medium tabular-nums leading-none',
              variant === 'customer' ? 'text-white/75' : 'text-slate-400',
            )}
          >
            {displayTime}
          </p>
        </div>

        {showAvatar && (
          <VoiceNoteAvatarBadge variant={variant} listened={micListened} />
        )}
      </div>

      {timestamp && (
        <div
          className={cn(
            'mt-0.5 flex items-center justify-end gap-0.5 text-[10px] font-medium tabular-nums leading-none',
            variant === 'customer' ? 'text-amber-100/90' : 'text-slate-500 dark:text-slate-400',
          )}
        >
          <span>{timestamp}</span>
          {showReadStatus && (
            <MessageReadStatus read={Boolean(readAt)} variant={variant} />
          )}
        </div>
      )}

      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />
    </div>
  );
}
